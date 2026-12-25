<?php
/**
 * Search landing pages: services, trades, the price calculator, the website check and the
 * list of concept projects.
 *
 * Each page has its own address in English and Ukrainian (see zenterra_pages()). The long
 * texts live in inc/pages/en.php and inc/pages/uk.php, one entry per page, because they are
 * written for each language rather than translated line by line. Routing, hreflang, titles
 * and descriptions come from inc/i18n.php; the template is tpl-page.php.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Page key => English slug, Ukrainian slug, group in the menus, prices to show, topic
 * preselected in the contact form.
 */
function zenterra_pages() {
	return array(
		'websites'    => array( 'en' => 'business-website-development', 'uk' => 'rozrobka-saitiv', 'group' => 'service', 'prices' => array( 'landing', 'company', 'advanced' ), 'topic' => 'Company website' ),
		'stores'      => array( 'en' => 'woocommerce-development', 'uk' => 'internet-mahazyn', 'group' => 'service', 'prices' => array( 'advanced', 'support' ), 'topic' => 'Advanced website / online store' ),
		'redesign'    => array( 'en' => 'website-redesign', 'uk' => 'redyzain-saitu', 'group' => 'service', 'prices' => array( 'redesign', 'support' ), 'topic' => 'Redesign / migration' ),
		'chatbot'     => array( 'en' => 'ai-chatbot-development', 'uk' => 'chat-bot-dlia-biznesu', 'group' => 'service', 'prices' => array( 'audit', 'chatbot', 'automation' ), 'topic' => 'AI chatbot / assistant' ),
		'white-label' => array( 'en' => 'white-label-web-development', 'uk' => 'white-label-rozrobka', 'group' => 'service', 'prices' => array(), 'topic' => 'White-label partnership' ),
		'cost'        => array( 'en' => 'website-cost-calculator', 'uk' => 'skilky-koshtuie-sait', 'group' => 'tool', 'prices' => array(), 'topic' => 'Company website' ),
		'check'       => array( 'en' => 'website-check', 'uk' => 'perevirka-saitu', 'group' => 'tool', 'prices' => array(), 'topic' => 'Redesign / migration' ),
		'work'        => array( 'en' => 'concept-projects', 'uk' => 'kontsept-proiekty', 'group' => 'tool', 'prices' => array(), 'topic' => 'Company website' ),
		'car-service' => array( 'en' => 'car-service-website', 'uk' => 'sait-dlia-sto', 'group' => 'trade', 'prices' => array( 'landing', 'company', 'advanced' ), 'topic' => 'Company website' ),
		'salon'       => array( 'en' => 'beauty-salon-website', 'uk' => 'sait-dlia-salonu-krasy', 'group' => 'trade', 'prices' => array( 'landing', 'company', 'advanced' ), 'topic' => 'Company website' ),
		'clinic'      => array( 'en' => 'clinic-website', 'uk' => 'sait-dlia-kliniky', 'group' => 'trade', 'prices' => array( 'company', 'advanced', 'chatbot' ), 'topic' => 'Company website' ),
		'guesthouse'  => array( 'en' => 'hotel-guesthouse-website', 'uk' => 'sait-dlia-hoteliu', 'group' => 'trade', 'prices' => array( 'landing', 'company', 'advanced' ), 'topic' => 'Company website' ),
		'gym'         => array( 'en' => 'gym-website', 'uk' => 'sait-dlia-fitnes-klubu', 'group' => 'trade', 'prices' => array( 'landing', 'company', 'advanced' ), 'topic' => 'Company website' ),
		'estate-agent' => array( 'en' => 'estate-agent-website', 'uk' => 'sait-dlia-ahentsii-nerukhomosti', 'group' => 'trade', 'prices' => array( 'company', 'advanced', 'support' ), 'topic' => 'Company website' ),
		'accounting'  => array( 'en' => 'accountant-website', 'uk' => 'sait-dlia-bukhhaltera', 'group' => 'trade', 'prices' => array( 'landing', 'company', 'support' ), 'topic' => 'Company website' ),
	);
}

/**
 * Texts of a page in the current language, with prices filled in ({company} → "$1,300–2,100").
 */
function zenterra_page_data( $key ) {
	static $all = null;
	if ( null === $all ) {
		$all    = require get_template_directory() . '/inc/pages/' . ( 'uk' === zenterra_lang() ? 'uk' : 'en' ) . '.php';
		$prices = array();
		foreach ( array_keys( zenterra_prices() ) as $name ) {
			$prices[ '{' . $name . '}' ] = zenterra_price( $name );
		}
		array_walk_recursive( $all, function ( &$text ) use ( $prices ) {
			if ( is_string( $text ) ) {
				$text = strtr( $text, $prices );
			}
		} );
	}
	return isset( $all[ $key ] ) ? $all[ $key ] : array();
}

/**
 * Links to the pages of a group in the current language: key => array( url, short name ).
 */
function zenterra_page_links( $group, $except = '' ) {
	$links = array();
	foreach ( zenterra_pages() as $key => $page ) {
		if ( $group === $page['group'] && $key !== $except ) {
			$data          = zenterra_page_data( $key );
			$links[ $key ] = array( zenterra_url( zenterra_lang(), $key ), $data['name'] );
		}
	}
	return $links;
}

/**
 * Lowest and highest number in a price ("$1,300–2,100" → 1300, 2100; "від 21 000 грн" → 21000, null).
 */
function zenterra_price_range( $key ) {
	preg_match_all( '/\d[\d, \x{00a0}]*/u', zenterra_price( $key ), $m );
	$n = array_map( function ( $s ) {
		return (int) preg_replace( '/\D/', '', $s );
	}, $m[0] );
	return array( $n[0], isset( $n[1] ) ? $n[1] : null );
}

/**
 * Name, timeline and "what's included" of each price, shared by the pages and the calculator.
 */
function zenterra_price_info() {
	return array(
		'landing'    => array( __( 'Landing page', 'zenterra' ), __( '3–5 days', 'zenterra' ), __( 'One page, responsive, forms and basic SEO.', 'zenterra' ) ),
		'company'    => array( __( 'Company website', 'zenterra' ), __( '1–2 weeks', 'zenterra' ), __( '5–8 pages, CMS or blog, forms and basic SEO.', 'zenterra' ) ),
		'advanced'   => array( __( 'Advanced website', 'zenterra' ), __( '2–4 weeks', 'zenterra' ), __( 'Animations, integrations, multiple languages, online store.', 'zenterra' ) ),
		'redesign'   => array( __( 'Redesign / migration', 'zenterra' ), __( '1–2 weeks', 'zenterra' ), __( 'Move from WordPress, Squarespace and others, with a fresh design.', 'zenterra' ) ),
		'support'    => array( __( 'Website support', 'zenterra' ), __( 'Monthly', 'zenterra' ), __( 'Edits, updates and uptime checks.', 'zenterra' ) ),
		'audit'      => array( __( 'AI audit', 'zenterra' ), __( '1 week', 'zenterra' ), __( 'Where AI will make a difference in your business, plus a working prototype.', 'zenterra' ) ),
		'chatbot'    => array( __( 'AI chatbot / assistant', 'zenterra' ), __( '1–3 weeks', 'zenterra' ), __( 'A bot that answers from your own knowledge base, embedded in your site.', 'zenterra' ) ),
		'automation' => array( __( 'AI automation', 'zenterra' ), __( '2–4 weeks', 'zenterra' ), __( 'Processing leads and documents, CRM integrations, built on leading AI models.', 'zenterra' ) ),
	);
}

/**
 * Structured data for a landing page: breadcrumb, the service with its price, visible FAQ.
 */
function zenterra_page_schema( $key ) {
	$pages = zenterra_pages();
	$data  = zenterra_page_data( $key );
	$lang  = zenterra_lang();
	$url   = zenterra_url( $lang, $key );
	$org   = home_url( '/' ) . '#organization';
	$graph = array(
		array(
			'@type'           => 'BreadcrumbList',
			'itemListElement' => array(
				array( '@type' => 'ListItem', 'position' => 1, 'name' => 'Zenterra IT', 'item' => zenterra_url( $lang ) ),
				array( '@type' => 'ListItem', 'position' => 2, 'name' => $data['name'], 'item' => $url ),
			),
		),
		zenterra_org_schema(),
	);
	if ( $pages[ $key ]['prices'] || 'white-label' === $key ) {
		$service = array(
			'@type'       => 'Service',
			'name'        => $data['name'],
			'description' => $data['desc'],
			'url'         => $url,
			'provider'    => array( '@id' => $org ),
		);
		if ( $pages[ $key ]['prices'] ) {
			$service['offers'] = array_map( function ( $price ) {
				list( $low, $high ) = zenterra_price_range( $price );
				$info               = zenterra_price_info();
				$spec               = array( '@type' => 'PriceSpecification', 'priceCurrency' => 'uk' === zenterra_lang() ? 'UAH' : 'USD', 'minPrice' => $low );
				if ( $high ) {
					$spec['maxPrice'] = $high;
				}
				return array( '@type' => 'Offer', 'name' => $info[ $price ][0], 'priceSpecification' => $spec );
			}, $pages[ $key ]['prices'] );
		}
		$graph[] = $service;
	}
	if ( ! empty( $data['faq'] ) ) {
		$graph[] = array(
			'@type'      => 'FAQPage',
			'mainEntity' => array_map( function ( $qa ) {
				return array( '@type' => 'Question', 'name' => $qa[0], 'acceptedAnswer' => array( '@type' => 'Answer', 'text' => $qa[1] ) );
			}, $data['faq'] ),
		);
	}
	return $graph;
}

/**
 * The studio itself, for search engines.
 */
function zenterra_org_schema() {
	return array(
		'@type'      => 'Organization',
		'@id'        => home_url( '/' ) . '#organization',
		'name'       => 'Zenterra IT',
		'legalName'  => 'LLC ZENTERRA',
		'url'        => home_url( '/' ),
		'logo'       => get_template_directory_uri() . '/assets/zenterra-mark-1024.png',
		'email'      => zenterra_contact_email(),
		'address'    => array( '@type' => 'PostalAddress', 'addressLocality' => 'Lviv', 'addressCountry' => 'UA' ),
		'knowsAbout' => array( 'WordPress', 'WooCommerce', 'Next.js', 'React Native', 'AI chatbots', 'Web development' ),
		'sameAs'     => array( ZENTERRA_LINKEDIN, 'https://t.me/' . ZENTERRA_TELEGRAM ),
	);
}

add_action( 'wp_enqueue_scripts', function () {
	if ( 'cost' === zenterra_page() ) {
		wp_enqueue_script( 'zenterra-calculator', get_template_directory_uri() . '/assets/calculator.js', array( 'zenterra' ), ZENTERRA_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
	}
} );

/* ---------- Sitemap ---------- */

/**
 * Every page the theme serves, '' being the homepage. Articles that aren't out yet are left
 * out unless $scheduled is true.
 */
function zenterra_url_keys( $scheduled = false ) {
	$posts = array_map( function ( $key ) {
		return 'post-' . $key;
	}, array_keys( $scheduled ? zenterra_posts() : zenterra_live_posts( false ) ) );
	return array_merge( array( '' ), array_keys( zenterra_pages() ), array( 'blog' ), $posts, array( 'privacy' ) );
}

/**
 * Every address the theme serves, both languages.
 */
function zenterra_all_urls() {
	$urls = array();
	foreach ( zenterra_url_keys() as $page ) {
		foreach ( array( 'en', 'uk' ) as $lang ) {
			$urls[] = zenterra_url( $lang, $page );
		}
	}
	return $urls;
}

// Rank Math replaces WordPress's own sitemap and only knows about pages stored in the
// database, so the theme's pages go in through a sitemap of their own (zenterra-sitemap.xml).
add_filter( 'rank_math/sitemap/providers', function ( $providers ) {
	require_once get_template_directory() . '/inc/rank-math-sitemap.php';
	$providers['zenterra'] = new Zenterra_Rank_Math_Sitemap();
	return $providers;
} );

// A handful of addresses: build the sitemap on request, so it is right after every deploy.
add_filter( 'rank_math/sitemap/enable_caching', '__return_false' );

// WordPress's placeholder page is not part of the site: out of the sitemap, and to the homepage.
add_filter( 'rank_math/sitemap/entry', function ( $url, $type, $post ) {
	return 'post' === $type && isset( $post->post_name ) && 'sample-page' === $post->post_name ? false : $url;
}, 10, 3 );
add_action( 'template_redirect', function () {
	if ( is_page( 'sample-page' ) && ! is_preview() ) {
		wp_safe_redirect( home_url( '/' ), 301 );
		exit;
	}
} );

/* ---------- Search Console / Bing verification ---------- */

add_action( 'customize_register', function ( $wp_customize ) {
	$wp_customize->add_section( 'zenterra_search', array(
		'title'    => __( 'Search engines', 'zenterra' ),
		'priority' => 161,
	) );
	$fields = array(
		'zenterra_google_verify' => __( 'Google Search Console code', 'zenterra' ),
		'zenterra_bing_verify'   => __( 'Bing Webmaster Tools code', 'zenterra' ),
	);
	foreach ( $fields as $id => $label ) {
		$wp_customize->add_setting( $id, array( 'default' => '', 'sanitize_callback' => 'zenterra_clean_verify_code' ) );
		$wp_customize->add_control( $id, array(
			'label'       => $label,
			'description' => __( 'Paste the whole meta tag or just the code from it.', 'zenterra' ),
			'section'     => 'zenterra_search',
			'type'        => 'text',
		) );
	}
} );

function zenterra_clean_verify_code( $value ) {
	if ( preg_match( '/content\s*=\s*["\']([^"\']+)["\']/', (string) $value, $m ) ) {
		$value = $m[1];
	}
	return preg_replace( '/[^A-Za-z0-9_\-]/', '', (string) $value );
}

add_action( 'wp_head', function () {
	foreach ( array( 'zenterra_google_verify' => 'google-site-verification', 'zenterra_bing_verify' => 'msvalidate.01' ) as $mod => $name ) {
		$code = get_theme_mod( $mod, '' );
		if ( '' !== $code ) {
			printf( '<meta name="%s" content="%s">' . "\n", esc_attr( $name ), esc_attr( $code ) );
		}
	}
}, 2 );
