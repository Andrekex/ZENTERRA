<?php
/**
 * Visit counting without cookies: how many people come, from where, and what they do.
 *
 * assets/main.js reports a page view and clicks on contact links; the server adds sent
 * enquiries and finished website checks. Only daily totals are stored ("26 Dec, visits from
 * google to the calculator: 4"). No cookies, no IP addresses, no visitor identifiers.
 * A visit is a page view that didn't come from another page of this site.
 *
 * Report: wp-admin → Dashboard → Visits. Logged-in users are not counted. To leave out your
 * own phone, open the site once with ?zt_count=off (and ?zt_count=on to undo it).
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

const ZENTERRA_STATS_KEEP_MONTHS = 25;
const ZENTERRA_STATS_ROWS_A_DAY  = 500;

function zenterra_stats_table() {
	global $wpdb;
	return $wpdb->prefix . 'zenterra_stats';
}

function zenterra_stats_day( $days_ago = 0 ) {
	return wp_date( 'Y-m-d', time() - $days_ago * DAY_IN_SECONDS, zenterra_timezone() );
}

// The table is created on the first request after the theme is installed.
add_action( 'init', function () {
	if ( '1' === get_option( 'zenterra_stats_db' ) ) {
		return;
	}
	global $wpdb;
	$made = $wpdb->query( 'CREATE TABLE IF NOT EXISTS ' . zenterra_stats_table() . ' (
		day date NOT NULL,
		kind varchar(8) NOT NULL,
		item varchar(120) NOT NULL,
		n int unsigned NOT NULL DEFAULT 0,
		PRIMARY KEY (day, kind, item)
	) ' . $wpdb->get_charset_collate() ); // phpcs:ignore WordPress.DB
	if ( false !== $made ) {
		update_option( 'zenterra_stats_db', '1' );
	}
} );

/**
 * Adds one to a daily total. Kinds: 'view' (page), 'visit' (source|page), 'act' (action|page).
 */
function zenterra_stats_add( $kind, $item ) {
	global $wpdb;
	$table = zenterra_stats_table();
	$day   = zenterra_stats_day();
	$item  = substr( $item, 0, 120 );
	// phpcs:disable WordPress.DB
	if ( $wpdb->query( $wpdb->prepare( "UPDATE $table SET n = n + 1 WHERE day = %s AND kind = %s AND item = %s", $day, $kind, $item ) ) ) {
		return;
	}
	// A new line. Invented sources can't fill the table: past the limit they share one line.
	$rows = (int) $wpdb->get_var( $wpdb->prepare( "SELECT COUNT(*) FROM $table WHERE day = %s", $day ) );
	if ( $rows >= ZENTERRA_STATS_ROWS_A_DAY ) {
		$item = 'other|other';
	}
	$wpdb->query( $wpdb->prepare( "INSERT INTO $table (day, kind, item, n) VALUES (%s, %s, %s, 1) ON DUPLICATE KEY UPDATE n = n + 1", $day, $kind, $item ) );
	if ( 0 === $rows ) {
		$wpdb->query( $wpdb->prepare( "DELETE FROM $table WHERE day < %s", zenterra_stats_day( 31 * ZENTERRA_STATS_KEEP_MONTHS ) ) );
	}
	// phpcs:enable
}

/**
 * "uk:check" for /uk/perevirka-saitu/; the homepage is "en:home"; anything unknown is "other".
 */
function zenterra_stats_page( $url ) {
	static $known = null;
	if ( null === $known ) {
		$known = array();
		foreach ( zenterra_url_keys() as $page ) {
			foreach ( array( 'en', 'uk' ) as $lang ) {
				$known[ untrailingslashit( (string) wp_parse_url( zenterra_url( $lang, $page ), PHP_URL_PATH ) ) ] = $lang . ':' . ( '' === $page ? 'home' : $page );
			}
		}
	}
	$path = untrailingslashit( (string) wp_parse_url( $url, PHP_URL_PATH ) );
	return isset( $known[ $path ] ) ? $known[ $path ] : 'other';
}

/**
 * Where a visit came from: a campaign label, a known name ("google"), a site address, or "direct".
 */
function zenterra_stats_source( $referrer, $source = '', $campaign = '', $ad = false ) {
	$clean = function ( $text ) {
		return substr( preg_replace( '/[^a-z0-9._\-]/', '', strtolower( (string) $text ) ), 0, 30 );
	};
	$source   = $clean( $source );
	$campaign = $clean( $campaign );
	if ( $ad && '' === $source ) {
		$source = 'google-ads';
	}
	if ( '' !== $source ) {
		return $source . ( '' !== $campaign ? '/' . $campaign : '' );
	}
	$host = strtolower( (string) wp_parse_url( (string) $referrer, PHP_URL_HOST ) );
	$host = preg_replace( '/[^a-z0-9.\-]/', '', preg_replace( '/^(?:www|m|l|lm)\./', '', $host ) );
	if ( '' === $host ) {
		return 'direct';
	}
	$names = array(
		'google'     => '/(?:^|\.)google\.[a-z.]+$|^com\.google\./',
		'bing'       => '/(?:^|\.)bing\.com$/',
		'duckduckgo' => '/(?:^|\.)duckduckgo\.com$/',
		'linkedin'   => '/(?:^|\.)linkedin\.com$|^lnkd\.in$|^com\.linkedin\./',
		'facebook'   => '/(?:^|\.)facebook\.com$/',
		'instagram'  => '/(?:^|\.)instagram\.com$/',
		'telegram'   => '/^(?:t\.me|web\.telegram\.org|org\.telegram\..*)$/',
		'chatgpt'    => '/(?:^|\.)(?:chatgpt|openai)\.com$/',
	);
	// Webmail opens links from our letters.
	if ( preg_match( '/^(?:mail|outlook)\.|^com\.google\.android\.gm$/', $host ) ) {
		return 'email';
	}
	foreach ( $names as $name => $pattern ) {
		if ( preg_match( $pattern, $host ) ) {
			return $name;
		}
	}
	return substr( $host, 0, 60 );
}

/**
 * Actions the page may report. 'sent', 'failed' and 'checked' are added by the server.
 */
function zenterra_stats_actions() {
	return array(
		'sent'       => __( 'Sent the contact form', 'zenterra' ),
		'failed'     => __( 'Form failed to send', 'zenterra' ),
		'call'       => __( 'Opened the call calendar', 'zenterra' ),
		'telegram'   => __( 'Opened Telegram', 'zenterra' ),
		'email'      => __( 'Clicked the email address', 'zenterra' ),
		'linkedin'   => __( 'Opened LinkedIn', 'zenterra' ),
		'checked'    => __( 'Checked a website', 'zenterra' ),
		'calculator' => __( 'Used the price calculator', 'zenterra' ),
		'commission' => __( 'Used the commission calculator', 'zenterra' ),
		'demo'       => __( 'Opened a demo', 'zenterra' ),
	);
}

add_action( 'rest_api_init', function () {
	register_rest_route( 'zenterra/v1', '/seen', array(
		'methods'             => 'POST',
		'permission_callback' => '__return_true',
		'callback'            => 'zenterra_stats_request',
	) );
} );

function zenterra_stats_request( $request ) {
	$done = new WP_REST_Response( null, 204 );
	$done->header( 'Cache-Control', 'no-store' );

	$agent = (string) $request->get_header( 'user_agent' );
	$from  = (string) $request->get_header( 'sec_fetch_site' );
	if ( '' === $agent || preg_match( '/bot|crawl|spider|slurp|lighthouse|headless|preview|monitor|curl|python/i', $agent ) || ( '' !== $from && 'same-origin' !== $from ) ) {
		return $done;
	}
	$text = function ( $name ) use ( $request ) {
		$value = $request->get_param( $name );
		return is_string( $value ) ? substr( $value, 0, 500 ) : '';
	};

	if ( 0 !== strpos( $text( 'p' ), '/' ) ) {
		return $done;
	}
	$page   = zenterra_stats_page( $text( 'p' ) );
	$action = $text( 'a' );
	if ( '' !== $action ) {
		$parts = explode( ':', $action );
		if ( 'demo' === $parts[0] ) {
			$known = isset( $parts[1] ) && array_key_exists( $parts[1], zenterra_demos() );
		} else {
			$known = 1 === count( $parts ) && array_key_exists( $action, zenterra_stats_actions() ) && ! in_array( $action, array( 'sent', 'failed', 'checked' ), true );
		}
		if ( $known ) {
			zenterra_stats_add( 'act', $action . '|' . $page );
		}
		return $done;
	}

	zenterra_stats_add( 'view', $page );
	$own  = preg_replace( '/^www\./', '', (string) wp_parse_url( home_url(), PHP_URL_HOST ) );
	$host = preg_replace( '/^www\./', '', strtolower( (string) wp_parse_url( $text( 'r' ), PHP_URL_HOST ) ) );
	if ( $host !== $own ) {
		zenterra_stats_add( 'visit', zenterra_stats_source( $text( 'r' ), $text( 's' ), $text( 'c' ), '1' === $text( 'g' ) ) . '|' . $page );
	}
	return $done;
}

// The page counts only when it is given an address to report to.
add_action( 'wp_enqueue_scripts', function () {
	if ( ! is_user_logged_in() && ! is_404() ) {
		wp_add_inline_script( 'zenterra', 'window.ZT_COUNT = ' . wp_json_encode( rest_url( 'zenterra/v1/seen' ) ) . ';', 'before' );
	}
}, 20 );

/* ---------- Report in wp-admin ---------- */

add_action( 'admin_menu', function () {
	add_dashboard_page( __( 'Visits', 'zenterra' ), __( 'Visits', 'zenterra' ), 'manage_options', 'zenterra-visits', 'zenterra_stats_report' );
} );

/**
 * Totals between two days: 'views', 'visits', 'days', 'sources', 'entries', 'pages', 'actions'.
 */
function zenterra_stats_totals( $from, $to ) {
	global $wpdb;
	$out  = array( 'views' => 0, 'visits' => 0, 'days' => array(), 'sources' => array(), 'entries' => array(), 'pages' => array(), 'actions' => array() );
	$rows = $wpdb->get_results( $wpdb->prepare( 'SELECT day, kind, item, n FROM ' . zenterra_stats_table() . ' WHERE day BETWEEN %s AND %s', $from, $to ) ); // phpcs:ignore WordPress.DB
	$add  = function ( &$list, $key, $n ) {
		$list[ $key ] = ( isset( $list[ $key ] ) ? $list[ $key ] : 0 ) + $n;
	};
	foreach ( $rows as $row ) {
		$n     = (int) $row->n;
		$parts = explode( '|', $row->item );
		if ( 'view' === $row->kind ) {
			$out['views'] += $n;
			$add( $out['pages'], $row->item, $n );
		} elseif ( 'visit' === $row->kind ) {
			$out['visits'] += $n;
			$add( $out['days'], $row->day, $n );
			$add( $out['sources'], $parts[0], $n );
			$add( $out['entries'], isset( $parts[1] ) ? $parts[1] : 'other', $n );
		} else {
			$add( $out['actions'], $parts[0], $n );
		}
	}
	foreach ( array( 'sources', 'entries', 'pages', 'actions' ) as $list ) {
		arsort( $out[ $list ] );
	}
	return $out;
}

/**
 * "Website check (UA)" for "uk:check".
 */
function zenterra_stats_page_name( $item ) {
	$parts = explode( ':', $item );
	if ( 2 !== count( $parts ) ) {
		return __( 'Other pages', 'zenterra' );
	}
	$slug = zenterra_page_slug( $parts[0], $parts[1] );
	return ( 'uk' === $parts[0] ? '/uk/' : '/' ) . ( '' !== $slug ? $slug . '/' : '' );
}

function zenterra_stats_report() {
	$periods = array( 7, 28, 90 );
	$days    = isset( $_GET['days'] ) && in_array( (int) $_GET['days'], $periods, true ) ? (int) $_GET['days'] : 28; // phpcs:ignore WordPress.Security.NonceVerification
	$now     = zenterra_stats_totals( zenterra_stats_day( $days - 1 ), zenterra_stats_day() );
	$before  = zenterra_stats_totals( zenterra_stats_day( 2 * $days - 1 ), zenterra_stats_day( $days ) );
	$act     = function ( $totals, $names ) {
		return array_sum( array_intersect_key( $totals['actions'], array_flip( $names ) ) );
	};
	$tiles   = array(
		array( __( 'Visits', 'zenterra' ), $now['visits'], $before['visits'] ),
		array( __( 'Page views', 'zenterra' ), $now['views'], $before['views'] ),
		array( __( 'Enquiries sent', 'zenterra' ), $act( $now, array( 'sent' ) ), $act( $before, array( 'sent' ) ) ),
		array( __( 'Clicks on contacts', 'zenterra' ), $act( $now, array( 'call', 'telegram', 'email' ) ), $act( $before, array( 'call', 'telegram', 'email' ) ) ),
	);
	$series  = array();
	for ( $i = $days - 1; $i >= 0; $i-- ) {
		$day            = zenterra_stats_day( $i );
		$series[ $day ] = isset( $now['days'][ $day ] ) ? $now['days'][ $day ] : 0;
	}
	$max    = max( 1, max( $series ) );
	$failed = $act( $now, array( 'failed' ) );
	$short  = function ( $day ) {
		return wp_date( 'j M', strtotime( $day . ' 12:00' ) );
	};
	$table  = function ( $title, $list, $name ) {
		echo '<section class="ztv-card"><h2>' . esc_html( $title ) . '</h2>';
		if ( ! $list ) {
			echo '<p class="ztv-muted">' . esc_html__( 'Nothing yet.', 'zenterra' ) . '</p></section>';
			return;
		}
		$top = max( $list );
		echo '<table><tbody>';
		foreach ( array_slice( $list, 0, 12, true ) as $item => $n ) {
			printf( '<tr><th scope="row">%s<i style="width:%s%%"></i></th><td>%s</td></tr>', esc_html( $name( (string) $item ) ), esc_attr( round( 100 * $n / $top, 1 ) ), esc_html( number_format_i18n( $n ) ) );
		}
		echo '</tbody></table></section>';
	};
	?>
	<style>
		.ztv { max-width: 1100px; }
		.ztv-row { display: grid; gap: 16px; margin: 16px 0; grid-template-columns: repeat(4, minmax(0, 1fr)); }
		.ztv-two { grid-template-columns: repeat(2, minmax(0, 1fr)); }
		.ztv-card { padding: 16px 20px; border: 1px solid #dcdcde; border-radius: 8px; background: #fff; }
		.ztv-card h2 { margin: 0 0 10px; font-size: 14px; }
		.ztv-n { display: block; margin: 4px 0; font-size: 30px; font-weight: 600; line-height: 1.2; color: #1d2327; }
		.ztv-muted { margin: 0; color: #50575e; }
		.ztv-card table { width: 100%; border-collapse: collapse; }
		.ztv-card th { position: relative; padding: 7px 0; font-weight: 400; text-align: left; overflow-wrap: anywhere; }
		.ztv-card th i { position: absolute; left: 0; bottom: 2px; height: 3px; border-radius: 2px; background: #5c16ff; }
		.ztv-card td { padding: 7px 0 7px 16px; width: 1%; text-align: right; font-variant-numeric: tabular-nums; }
		.ztv-chart { position: relative; display: flex; align-items: flex-end; gap: 2px; height: 160px; border-bottom: 1px solid #c3c4c7; }
		.ztv-chart span { position: relative; flex: 1; height: 100%; display: flex; align-items: flex-end; outline-offset: 1px; }
		.ztv-chart span::before { content: ""; display: block; width: 100%; max-width: 28px; margin: 0 auto; height: var(--h); border-radius: 4px 4px 0 0; background: #5c16ff; }
		.ztv-chart span:hover, .ztv-chart span:focus-visible { background: #f0f0f1; }
		.ztv-chart span:hover::after, .ztv-chart span:focus-visible::after { content: attr(data-tip); position: absolute; bottom: 100%; left: 50%; transform: translateX(-50%); z-index: 1; padding: 4px 8px; border-radius: 4px; background: #1d2327; color: #fff; font-size: 12px; white-space: nowrap; }
		.ztv-chart span:first-child::after { left: 0 !important; transform: none !important; }
		.ztv-chart span:last-child::after { left: auto !important; right: 0; transform: none !important; }
		.ztv-axis { display: flex; justify-content: space-between; margin-top: 6px; color: #50575e; font-size: 12px; }
		@media (max-width: 782px) { .ztv-row { grid-template-columns: repeat(2, minmax(0, 1fr)); } .ztv-two { grid-template-columns: 1fr; } }
	</style>
	<div class="wrap ztv">
		<h1><?php esc_html_e( 'Visits', 'zenterra' ); ?></h1>
		<p>
			<?php
			foreach ( $periods as $period ) {
				/* translators: %d: number of days */
				$label = sprintf( __( '%d days', 'zenterra' ), $period );
				printf( '<a class="button%s" href="%s"%s>%s</a> ', $period === $days ? ' button-primary' : '', esc_url( add_query_arg( array( 'page' => 'zenterra-visits', 'days' => $period ), admin_url( 'index.php' ) ) ), $period === $days ? ' aria-current="true"' : '', esc_html( $label ) );
			}
			?>
		</p>
		<?php if ( $failed ) : ?>
			<div class="notice notice-error inline"><p><?php
				/* translators: %d: number of enquiries */
				echo esc_html( sprintf( __( 'Enquiries that could not be sent by email: %d. Check the mail settings of the hosting.', 'zenterra' ), $failed ) );
			?></p></div>
		<?php endif; ?>

		<div class="ztv-row">
			<?php foreach ( $tiles as $tile ) : ?>
				<div class="ztv-card"><?php echo esc_html( $tile[0] ); ?><strong class="ztv-n"><?php echo esc_html( number_format_i18n( $tile[1] ) ); ?></strong><p class="ztv-muted"><?php
					/* translators: %s: number in the previous period */
					echo esc_html( sprintf( __( 'before that: %s', 'zenterra' ), number_format_i18n( $tile[2] ) ) );
				?></p></div>
			<?php endforeach; ?>
		</div>

		<section class="ztv-card">
			<h2><?php esc_html_e( 'Visits by day', 'zenterra' ); ?></h2>
			<div class="ztv-chart">
				<?php foreach ( $series as $day => $n ) : ?>
					<span tabindex="0" role="img" style="--h:<?php echo esc_attr( round( 100 * $n / $max, 1 ) ); ?>%" data-tip="<?php echo esc_attr( $short( $day ) . ': ' . $n ); ?>" aria-label="<?php echo esc_attr( $short( $day ) . ': ' . $n ); ?>"></span>
				<?php endforeach; ?>
			</div>
			<div class="ztv-axis"><span><?php echo esc_html( $short( array_key_first( $series ) ) ); ?></span><span><?php
				/* translators: %s: number of visits */
				echo esc_html( sprintf( __( 'busiest day: %s', 'zenterra' ), number_format_i18n( max( $series ) ) ) );
			?></span><span><?php echo esc_html( $short( array_key_last( $series ) ) ); ?></span></div>
		</section>

		<div class="ztv-row ztv-two">
			<?php
			$table( __( 'Where visits come from', 'zenterra' ), $now['sources'], function ( $source ) {
				return 'direct' === $source ? __( 'Direct or unknown', 'zenterra' ) : ( 'email' === $source ? __( 'Webmail', 'zenterra' ) : $source );
			} );
			$table( __( 'What people did', 'zenterra' ), $now['actions'], function ( $action ) {
				$parts = explode( ':', $action );
				$names = zenterra_stats_actions();
				return ( isset( $names[ $parts[0] ] ) ? $names[ $parts[0] ] : $parts[0] ) . ( isset( $parts[1] ) ? ': ' . $parts[1] : '' );
			} );
			$table( __( 'First page of a visit', 'zenterra' ), $now['entries'], 'zenterra_stats_page_name' );
			$table( __( 'Most viewed pages', 'zenterra' ), $now['pages'], 'zenterra_stats_page_name' );
			?>
		</div>
		<p class="ztv-muted"><?php esc_html_e( 'Only daily totals are stored: no cookies, no IP addresses. People who asked their browser not to be tracked are not counted, and neither are you while you are logged in. To leave out your phone, open the site on it once with ?zt_count=off at the end of the address.', 'zenterra' ); ?></p>
	</div>
	<?php
}
