<?php
/**
 * Free website check: the visitor types an address, the server opens that page once, as any
 * visitor would, and reports what it sees. Texts of the report: 'check' in inc/pages/*.php.
 * Form: parts/checker.php. Browser side: assets/checker.js.
 *
 * The server fetches an address chosen by a stranger, so every hop has to be a public web
 * address (zenterra_check_public_ip()), the answer never repeats what was found there beyond
 * counts, and the number of checks is limited.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const ZENTERRA_CHECK_PER_VISITOR = 10;  // an hour
const ZENTERRA_CHECK_PER_SITE    = 200; // an hour, everyone together

add_action( 'rest_api_init', function () {
	register_rest_route( 'zenterra/v1', '/check', array(
		'methods'             => 'POST',
		'permission_callback' => '__return_true',
		'callback'            => 'zenterra_check_request',
	) );
} );

add_action( 'wp_enqueue_scripts', function () {
	if ( 'check' === zenterra_page() ) {
		wp_enqueue_script( 'zenterra-checker', get_template_directory_uri() . '/assets/checker.js', array( 'zenterra' ), ZENTERRA_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
	}
} );

/**
 * Answers { host, url, checks: [ { id, status, value } ], thin } or { error: code }.
 */
function zenterra_check_request( $request ) {
	$answer = function ( $data ) {
		$response = new WP_REST_Response( $data );
		$response->header( 'Cache-Control', 'no-store' );
		return $response;
	};

	$target = zenterra_check_parse( (string) $request->get_param( 'site' ) );
	if ( ! $target ) {
		return $answer( array( 'error' => 'invalid' ) );
	}

	$cache_key = 'zt_check_' . md5( $target['host'] . $target['path'] );
	$cached    = get_transient( $cache_key );
	if ( is_array( $cached ) ) {
		return $answer( $cached );
	}

	$ip = isset( $_SERVER['REMOTE_ADDR'] ) ? sanitize_text_field( wp_unslash( $_SERVER['REMOTE_ADDR'] ) ) : '';
	foreach ( array( 'zt_check_v_' . md5( wp_salt() . $ip ) => ZENTERRA_CHECK_PER_VISITOR, 'zt_check_all' => ZENTERRA_CHECK_PER_SITE ) as $key => $limit ) {
		$count = (int) get_transient( $key );
		if ( $count >= $limit ) {
			return $answer( array( 'error' => 'limit' ) );
		}
		set_transient( $key, $count + 1, HOUR_IN_SECONDS );
	}

	$result = zenterra_check_site( $target['host'], $target['path'] );
	if ( ! isset( $result['error'] ) ) {
		zenterra_stats_add( 'act', 'checked|other' );
	}
	set_transient( $cache_key, $result, isset( $result['error'] ) ? MINUTE_IN_SECONDS : 15 * MINUTE_IN_SECONDS );
	return $answer( $result );
}

/**
 * "https://Example.com/page?x=1" or "example.com" → host and path; null if it isn't a site address.
 */
function zenterra_check_parse( $text ) {
	$text = trim( $text );
	if ( '' === $text || strlen( $text ) > 300 ) {
		return null;
	}
	$parts = wp_parse_url( 'https://' . preg_replace( '#^[a-z][a-z0-9+.\-]*://#i', '', $text ) );
	if ( ! is_array( $parts ) || empty( $parts['host'] ) || isset( $parts['user'] ) || isset( $parts['port'] ) ) {
		return null;
	}
	$host = function_exists( 'mb_strtolower' ) ? mb_strtolower( rtrim( $parts['host'], '.' ), 'UTF-8' ) : strtolower( rtrim( $parts['host'], '.' ) );
	if ( preg_match( '/[^\x20-\x7e]/', $host ) ) { // .укр and other international names
		$host = function_exists( 'idn_to_ascii' ) ? (string) idn_to_ascii( $host, IDNA_DEFAULT, INTL_IDNA_VARIANT_UTS46 ) : '';
	}
	// A name with a real ending: no IP addresses, no "localhost", no internal names.
	if ( ! preg_match( '/^(?:[a-z0-9](?:[a-z0-9\-]{0,61}[a-z0-9])?\.)+(?:[a-z]{2,63}|xn--[a-z0-9\-]{2,59})$/', $host )
		|| preg_match( '/\.(?:local|localhost|internal|lan|home|corp|intranet|test|example|invalid|onion|arpa)$/', $host ) ) {
		return null;
	}
	$path = isset( $parts['path'] ) ? $parts['path'] : '/';
	return array( 'host' => $host, 'path' => $path . ( isset( $parts['query'] ) ? '?' . $parts['query'] : '' ) );
}

/**
 * The public IPv4 address of a host, or '' if any of its addresses is private or reserved.
 */
function zenterra_check_public_ip( $host ) {
	$ips = gethostbynamel( $host . '.' );
	if ( ! $ips ) {
		return '';
	}
	foreach ( $ips as $ip ) {
		$long   = ip2long( $ip );
		$shared = ( $long & 0xFFC00000 ) === ip2long( '100.64.0.0' );
		if ( ! filter_var( $ip, FILTER_VALIDATE_IP, FILTER_FLAG_IPV4 | FILTER_FLAG_NO_PRIV_RANGE | FILTER_FLAG_NO_RES_RANGE ) || $shared || $long >= ip2long( '224.0.0.0' ) ) {
			return '';
		}
	}
	return $ips[0];
}

/**
 * One request without following redirects. Null if the address is not public or doesn't answer.
 */
function zenterra_check_get( $url, $timeout, $limit = 2097152 ) {
	$host = (string) wp_parse_url( $url, PHP_URL_HOST );
	$ip   = zenterra_check_public_ip( $host );
	if ( '' === $ip ) {
		return null;
	}
	// Connect to exactly the address that was checked, whatever the name resolves to a moment later.
	$pin = function ( $handle ) use ( $host, $ip ) {
		curl_setopt( $handle, CURLOPT_RESOLVE, array( "$host:443:$ip", "$host:80:$ip" ) ); // phpcs:ignore WordPress.WP.AlternativeFunctions
	};
	add_action( 'http_api_curl', $pin );
	$start    = microtime( true );
	$response = wp_safe_remote_get( $url, array(
		'timeout'             => $timeout,
		'redirection'         => 0,
		'limit_response_size' => $limit,
		'user-agent'          => 'Mozilla/5.0 (compatible; ZenterraSiteCheck/1.0; +' . home_url( '/' ) . ')',
		'headers'             => array( 'Accept' => 'text/html,application/xhtml+xml,*/*;q=0.8' ),
	) );
	$ms = (int) round( ( microtime( true ) - $start ) * 1000 );
	remove_action( 'http_api_curl', $pin );
	if ( is_wp_error( $response ) ) {
		return null;
	}
	$header = function ( $name ) use ( $response ) {
		$value = wp_remote_retrieve_header( $response, $name );
		return is_array( $value ) ? implode( ', ', $value ) : (string) $value;
	};
	return array( 'url' => $url, 'code' => (int) wp_remote_retrieve_response_code( $response ), 'body' => (string) wp_remote_retrieve_body( $response ), 'ms' => $ms, 'header' => $header );
}

/**
 * Follows up to five redirects, checking every address on the way.
 */
function zenterra_check_open( $url ) {
	for ( $hop = 0; $hop < 6; $hop++ ) {
		$page = zenterra_check_get( $url, 10 );
		if ( ! $page || $page['code'] < 300 || $page['code'] > 399 ) {
			return $page;
		}
		$next = WP_Http::make_absolute_url( $page['header']( 'location' ), $url );
		if ( ! preg_match( '#^https?://#i', $next ) || wp_parse_url( $next, PHP_URL_PORT ) || wp_parse_url( $next, PHP_URL_USER ) ) {
			return null;
		}
		$url = $next;
	}
	return null;
}

function zenterra_check_site( $host, $path ) {
	$page = zenterra_check_open( 'https://' . $host . $path );
	if ( ! $page ) {
		$page = zenterra_check_open( 'http://' . $host . $path );
	}
	if ( ! $page ) {
		return array( 'error' => 'unreachable' );
	}
	if ( in_array( $page['code'], array( 401, 403, 406, 429, 503 ), true ) ) {
		return array( 'error' => 'refused' );
	}
	if ( 200 !== $page['code'] ) {
		return array( 'error' => 'status' );
	}
	$type = $page['header']( 'content-type' );
	if ( ( '' !== $type && false === stripos( $type, 'html' ) ) || '' === trim( $page['body'] ) ) {
		return array( 'error' => 'notpage' );
	}

	$final = (string) wp_parse_url( $page['url'], PHP_URL_HOST );
	$https = 0 === stripos( $page['url'], 'https://' );
	$plain = $https ? zenterra_check_get( 'http://' . $final . '/', 4, 1024 ) : null;

	return array(
		'host' => $final,
		'url'  => $page['url'],
	) + zenterra_check_analyse( $page['body'], array(
		'https'    => $https,
		// null: port 80 is closed or didn't answer, so there is nothing to redirect.
		'redirect' => $plain ? $plain['code'] >= 300 && $plain['code'] < 400 && 0 === stripos( $plain['header']( 'location' ), 'https://' ) : null,
		'ms'       => $page['ms'],
		'encoding' => $page['header']( 'content-encoding' ),
		'robots'   => $page['header']( 'x-robots-tag' ),
		'type'     => $type,
		'sitemap'  => zenterra_check_sitemap( ( $https ? 'https://' : 'http://' ) . $final ),
	) );
}

function zenterra_check_sitemap( $base ) {
	$robots = zenterra_check_get( $base . '/robots.txt', 4, 65536 );
	if ( $robots && 200 === $robots['code'] && preg_match( '/^\s*sitemap:\s*\S+/im', $robots['body'] ) ) {
		return true;
	}
	foreach ( array( '/sitemap.xml', '/sitemap_index.xml' ) as $path ) {
		$map = zenterra_check_get( $base . $path, 4, 4096 );
		// Many sites answer /sitemap.xml with a redirect to the real one.
		if ( $map && ( ( 200 === $map['code'] && preg_match( '/<(?:urlset|sitemapindex)\b/i', $map['body'] ) ) || ( $map['code'] >= 300 && $map['code'] < 400 && preg_match( '/sitemap[^\/]*\.xml/i', $map['header']( 'location' ) ) ) ) ) {
			return true;
		}
	}
	return false;
}

/**
 * Reads the page itself. Pure: no requests, so it can be tested on saved pages.
 */
function zenterra_check_analyse( $html, $facts ) {
	$checks = array();
	$add    = function ( $id, $status, $value = null ) use ( &$checks ) {
		$checks[] = array( 'id' => $id, 'status' => $status ) + ( null === $value ? array() : array( 'value' => $value ) );
	};
	$length = function ( $text ) {
		$text = trim( preg_replace( '/\s+/u', ' ', (string) $text ) );
		return function_exists( 'mb_strlen' ) ? mb_strlen( $text, 'UTF-8' ) : strlen( utf8_decode( $text ) );
	};

	// Everything below expects UTF-8.
	if ( preg_match( '/charset\s*=\s*["\']?([a-z0-9_\-]+)/i', $facts['type'] . ' ' . substr( $html, 0, 4096 ), $m ) && ! preg_match( '/^utf-?8$/i', $m[1] ) && function_exists( 'iconv' ) ) {
		$converted = @iconv( $m[1], 'UTF-8//IGNORE', $html ); // phpcs:ignore WordPress.PHP.NoSilencedErrors
		$html      = $converted ? $converted : $html;
	}
	$html = wp_check_invalid_utf8( $html, true );

	$previous = libxml_use_internal_errors( true );
	$doc      = new DOMDocument();
	$doc->loadHTML( '<?xml encoding="UTF-8">' . $html, LIBXML_NONET );
	libxml_clear_errors();
	libxml_use_internal_errors( $previous );
	$xpath = new DOMXPath( $doc );
	$count = function ( $query ) use ( $xpath ) {
		$nodes = $xpath->query( $query );
		return $nodes ? $nodes->length : 0;
	};
	$meta = array();
	foreach ( $xpath->query( '//meta[@name]' ) as $node ) {
		$name          = strtolower( $node->getAttribute( 'name' ) );
		$meta[ $name ] = trim( ( isset( $meta[ $name ] ) ? $meta[ $name ] . ', ' : '' ) . $node->getAttribute( 'content' ) );
	}
	$get = function ( $name ) use ( $meta ) {
		return isset( $meta[ $name ] ) ? $meta[ $name ] : '';
	};

	// Speed
	$add( 'time', $facts['ms'] < 800 ? 'good' : ( $facts['ms'] < 2000 ? 'warn' : 'bad' ), $facts['ms'] < 100 ? max( 0.01, round( $facts['ms'] / 1000, 2 ) ) : round( $facts['ms'] / 1000, 1 ) );
	$add( 'gzip', '' !== $facts['encoding'] ? 'good' : 'warn' );
	$blocking = $count( '//head//script[@src and not(@defer) and not(@async) and not(@type="module")]' )
		+ $count( '//head//link[contains(concat(" ", translate(@rel, "STYLEHE", "stylehe"), " "), " stylesheet ") and not(@media="print") and not(contains(@rel, "alternate"))]' );
	$add( 'files', $blocking <= 6 ? 'good' : ( $blocking <= 15 ? 'warn' : 'bad' ), $blocking );
	$images = $count( '//img' );
	if ( $images > 3 ) {
		$eager = $count( '//img[not(translate(@loading, "LAZY", "lazy")="lazy") and not(@data-src) and not(@data-lazy-src) and not(ancestor::noscript)]' );
		$add( 'images', $eager <= 6 ? 'good' : 'warn', $eager );
	}

	// On a phone
	$viewport = strtolower( str_replace( ' ', '', $get( 'viewport' ) ) );
	$add( 'viewport', false !== strpos( $viewport, 'width=device-width' ) ? 'good' : 'bad' );
	if ( preg_match( '/user-scalable=(?:no|0)|maximum-scale=1(?:\.0*)?(?:,|;|$)/', $viewport ) ) {
		$add( 'zoom', 'warn' );
	}
	$tel = $count( '//a[starts-with(translate(@href, "TEL", "tel"), "tel:")]' );
	$add( 'tel', $tel ? 'good' : 'warn' );

	// In search
	$robots = strtolower( $get( 'robots' ) . ',' . $get( 'googlebot' ) . ',' . $facts['robots'] );
	$add( 'index', preg_match( '/\b(?:noindex|none)\b/', $robots ) ? 'bad' : 'good' );
	$title = $xpath->query( '//head/title | //title[not(ancestor::svg)]' );
	$chars = $title && $title->length ? $length( $title->item( 0 )->textContent ) : 0;
	$add( 'title', 0 === $chars ? 'bad' : ( $chars < 15 || $chars > 70 ? 'warn' : 'good' ), $chars );
	$chars = $length( $get( 'description' ) );
	$add( 'desc', 0 === $chars ? 'bad' : ( $chars < 50 || $chars > 180 ? 'warn' : 'good' ), $chars );
	$h1 = $count( '//h1' );
	$add( 'h1', 1 === $h1 ? 'good' : 'warn', $h1 );
	$add( 'sitemap', $facts['sitemap'] ? 'good' : 'warn' );

	// Enquiries
	$form  = $count( '//form[.//textarea or .//input[@type="email" or @type="tel"]]' );
	$chat  = preg_match( '#(?:https?:)?//(?:t\.me|telegram\.me|wa\.me|api\.whatsapp\.com|m\.me)/|viber://|whatsapp://|tg://#i', $html );
	$mail  = $count( '//a[starts-with(translate(@href, "MAILTO", "mailto"), "mailto:")]' );
	$add( 'contact', $form || $chat ? 'good' : ( $mail || $tel ? 'warn' : 'bad' ) );
	$books = preg_match( '#calendly\.com|cal\.com/|simplybook|fresha\.com|booksy|treatwell|altegio|yclients|alteg\.io|easyweek|bookon|booking\.com|beds24|servio|squareup\.com/appointments|acuityscheduling|setmore|opentable|resy\.com|mindbody#i', $html );
	$words = array();
	foreach ( $xpath->query( '//a | //button | //input[@type="submit"]' ) as $node ) {
		$words[] = $node->textContent . ' ' . $node->getAttribute( 'value' );
	}
	$books = $books || preg_match( '/\b(?:book|booking|reserve|reservation|appointment)\b|записат|онлайн[\s\-]?запис|запис на|забронюват|бронюв/iu', implode( ' | ', $words ) );
	$add( 'booking', $books ? 'good' : 'info' );

	// Trust
	$add( 'https', $facts['https'] ? 'good' : 'bad' );
	if ( $facts['https'] && null !== $facts['redirect'] ) {
		$add( 'redirect', $facts['redirect'] ? 'good' : 'warn' );
	}
	if ( $facts['https'] ) {
		$mixed = $count( '//img[starts-with(@src, "http://")] | //script[starts-with(@src, "http://")] | //iframe[starts-with(@src, "http://")] | //link[contains(@rel, "stylesheet") and starts-with(@href, "http://")]' );
		if ( $mixed ) {
			$add( 'mixed', 'warn', $mixed );
		}
	}

	$scripts = $count( '//script' );
	foreach ( iterator_to_array( $xpath->query( '//script | //style | //noscript | //template' ) ) as $node ) {
		$node->parentNode->removeChild( $node );
	}
	$body = $xpath->query( '//body' );
	$text = $body && $body->length ? preg_replace( '/\s+/u', ' ', $body->item( 0 )->textContent ) : '';
	if ( preg_match_all( '/(?:©|\(c\)|copyright)[^0-9]{0,40}((?:19|20)\d\d)(?:\s*[\-–—]\s*((?:19|20)\d\d))?/iu', $text, $m ) ) {
		$year = max( array_map( 'intval', array_merge( $m[1], array_filter( $m[2] ) ) ) );
		if ( $year <= (int) gmdate( 'Y' ) ) {
			$add( 'year', $year >= (int) gmdate( 'Y' ) - 1 ? 'good' : 'warn', $year );
		}
	}

	return array( 'checks' => $checks, 'thin' => $scripts > 2 && $length( $text ) < 250 );
}
