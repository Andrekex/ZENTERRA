<?php
/**
 * English / Ukrainian versions of the homepage, the landing pages and the privacy policy.
 *
 * English lives at / and /privacy-policy/, Ukrainian at /uk/ and /uk/privacy-policy/
 * (or ?zt_lang=uk / ?zt_page=privacy when pretty permalinks are off). The landing pages
 * and their addresses are listed in inc/pages.php.
 * Strings use the standard "zenterra" text domain; translations are in languages/uk.po.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Current language: 'uk' or 'en'. Read from the URL so it is known before WordPress
 * parses the query, which is when the translation files are chosen.
 */
function zenterra_lang() {
	static $lang = null;
	if ( null !== $lang ) {
		return $lang;
	}
	$lang = 'en';
	if ( isset( $_GET['zt_lang'] ) && 'uk' === $_GET['zt_lang'] ) { // phpcs:ignore WordPress.Security.NonceVerification
		$lang = 'uk';
	} elseif ( isset( $_SERVER['REQUEST_URI'] ) ) {
		$path = (string) wp_parse_url( wp_unslash( $_SERVER['REQUEST_URI'] ), PHP_URL_PATH ); // phpcs:ignore WordPress.Security.ValidatedSanitizedInput
		$home = rtrim( (string) wp_parse_url( home_url( '/' ), PHP_URL_PATH ), '/' );
		if ( preg_match( '#^' . preg_quote( $home, '#' ) . '/uk(/|$)#', $path ) ) {
			$lang = 'uk';
		}
	}
	return $lang;
}

/**
 * URL of a theme page in a language: '' = homepage, 'privacy' = privacy policy, 'blog', an
 * article ('post-' and its key), or a key of zenterra_pages().
 */
function zenterra_url( $lang, $page = '' ) {
	$uk = 'uk' === $lang;
	if ( get_option( 'permalink_structure' ) ) {
		$slug = zenterra_page_slug( $lang, $page );
		return home_url( ( $uk ? '/uk' : '' ) . ( '' !== $slug ? '/' . $slug : '' ) . '/' );
	}
	$args = array();
	if ( $uk ) {
		$args['zt_lang'] = 'uk';
	}
	if ( '' !== $page ) {
		$args['zt_page'] = $page;
	}
	return add_query_arg( $args, home_url( '/' ) );
}

/**
 * Address of a theme page without the language part ('' for the homepage).
 */
function zenterra_page_slug( $lang, $page ) {
	if ( 'privacy' === $page ) {
		return 'privacy-policy';
	}
	if ( 'blog' === $page ) {
		return 'blog';
	}
	$posts = zenterra_posts();
	$post  = zenterra_post_key( $page );
	if ( isset( $posts[ $post ] ) ) {
		return 'blog/' . $posts[ $post ][ 'uk' === $lang ? 'uk' : 'en' ];
	}
	$pages = zenterra_pages();
	return isset( $pages[ $page ] ) ? $pages[ $page ][ 'uk' === $lang ? 'uk' : 'en' ] : '';
}

/**
 * Homepage URL for a language.
 */
function zenterra_lang_url( $lang ) {
	return zenterra_url( $lang );
}

/**
 * Privacy policy URL in the current language.
 */
function zenterra_privacy_url() {
	return zenterra_url( zenterra_lang(), 'privacy' );
}

/**
 * The theme page being shown: 'privacy', 'blog', a published article ('post-…'), a key of
 * zenterra_pages(), or '' (homepage / regular WordPress content).
 */
function zenterra_page() {
	$page = (string) get_query_var( 'zt_page' );
	return in_array( $page, array( 'privacy', 'blog' ), true ) || array_key_exists( $page, zenterra_pages() ) || array_key_exists( zenterra_post_key( $page ), zenterra_live_posts() ) ? $page : '';
}

/**
 * True on either language's homepage.
 */
function zenterra_is_home_view() {
	return '' === zenterra_page() && ! is_404() && ( is_front_page() || 'uk' === get_query_var( 'zt_lang' ) );
}

// Front-end locale follows the URL only, never the site's language setting: / is always
// English and /uk/ always Ukrainian, even when Settings → General is set to Українська
// (as on Hostiq). wp-admin keeps its own language.
add_filter( 'locale', function ( $locale ) {
	if ( is_admin() || wp_doing_ajax() || ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
		return $locale;
	}
	return 'uk' === zenterra_lang() ? 'uk' : 'en_US';
} );

add_action( 'after_setup_theme', function () {
	// WordPress loads its own strings (html lang, dates…) in the site language before the
	// theme runs; reload them in the page's language so / is fully English.
	if ( ! is_admin() && ! wp_doing_ajax() && ! ( defined( 'REST_REQUEST' ) && REST_REQUEST ) ) {
		unload_textdomain( 'default', true );
		load_default_textdomain( 'uk' === zenterra_lang() ? 'uk' : 'en_US' );
		$GLOBALS['wp_locale'] = new WP_Locale();
	}
	load_theme_textdomain( 'zenterra', get_template_directory() . '/languages' );
}, 0 );

// /uk/ → Ukrainian homepage; /privacy-policy/, /uk/privacy-policy/ and the landing pages.
add_filter( 'query_vars', function ( $vars ) {
	$vars[] = 'zt_lang';
	$vars[] = 'zt_page';
	return $vars;
} );

add_action( 'init', function () {
	$own = array( '^uk/?$' => 'index.php?zt_lang=uk' );
	foreach ( array_diff( zenterra_url_keys( true ), array( '' ) ) as $page ) {
		$own[ '^' . zenterra_page_slug( 'en', $page ) . '/?$' ]    = 'index.php?zt_page=' . $page;
		$own[ '^uk/' . zenterra_page_slug( 'uk', $page ) . '/?$' ] = 'index.php?zt_page=' . $page . '&zt_lang=uk';
	}
	foreach ( $own as $regex => $query ) {
		add_rewrite_rule( $regex, $query, 'top' );
	}

} );

// Save the rules once after the theme is deployed, without a manual "Save permalinks". Runs
// after the plugins have added theirs. A request that loads WordPress without its plugins (as
// hosting tools do) would save the list without the SEO plugin's sitemap, so a missing sitemap
// rule is restored here as well.
add_action( 'init', function () {
	global $wp_rewrite;
	$saved = get_option( 'rewrite_rules' );
	if ( ! get_option( 'permalink_structure' ) || ! is_array( $saved ) ) {
		return;
	}
	$missing = array_filter( array_keys( array_diff_key( $wp_rewrite->extra_rules_top, $saved ) ), function ( $regex ) use ( $wp_rewrite ) {
		return false !== strpos( $regex, 'sitemap' ) || false !== strpos( $wp_rewrite->extra_rules_top[ $regex ], 'zt_' );
	} );
	if ( $missing && ! get_transient( 'zenterra_rules_saved' ) ) {
		set_transient( 'zenterra_rules_saved', 1, MINUTE_IN_SECONDS );
		flush_rewrite_rules( false );
	}
}, 99 );

add_action( 'after_switch_theme', 'flush_rewrite_rules' );

// An article that isn't out yet, or an unknown page name, is a plain 404.
add_action( 'wp', function () {
	if ( '' !== (string) get_query_var( 'zt_page' ) && '' === zenterra_page() ) {
		global $wp_query;
		$wp_query->set_404();
		$wp_query->posts      = array();
		$wp_query->post_count = 0;
		status_header( 404 );
		nocache_headers();
	}
}, -999 ); // before SEO plugins decide what kind of page this is

add_filter( 'template_include', function ( $template ) {
	if ( is_404() && '' !== (string) get_query_var( 'zt_page' ) ) {
		return get_template_directory() . '/index.php';
	}
	if ( '' !== zenterra_page() ) {
		global $wp_query;
		$wp_query->is_404 = false;
		status_header( 200 );
		$templates = array( 'privacy' => '/tpl-privacy.php', 'blog' => '/tpl-blog.php' );
		return get_template_directory() . ( isset( $templates[ zenterra_page() ] ) ? $templates[ zenterra_page() ] : ( '' !== zenterra_post_key( zenterra_page() ) ? '/tpl-post.php' : '/tpl-page.php' ) );
	}
	if ( 'uk' === get_query_var( 'zt_lang' ) ) {
		global $wp_query;
		$wp_query->is_404 = false;
		status_header( 200 );
		return get_template_directory() . '/front-page.php';
	}
	return $template;
} );

// Don't let WordPress "correct" /uk/ or /privacy-policy/ back to /.
add_filter( 'redirect_canonical', function ( $redirect ) {
	return ( get_query_var( 'zt_lang' ) || get_query_var( 'zt_page' ) ) ? false : $redirect;
} );

add_filter( 'body_class', function ( $classes ) {
	if ( '' !== zenterra_page() ) {
		$classes[] = 'privacy' === zenterra_page() ? 'zt-privacy' : 'zt-page zt-page-' . zenterra_page();
	}
	return $classes;
} );

/**
 * Title of the theme's own pages ('' for regular WordPress content).
 */
function zenterra_theme_title() {
	if ( 'privacy' === zenterra_page() ) {
		return __( 'Privacy Policy', 'zenterra' ) . ' — Zenterra IT';
	}
	if ( zenterra_is_blog_page( zenterra_page() ) ) {
		return zenterra_blog_texts( zenterra_page() )['title'];
	}
	if ( '' !== zenterra_page() ) {
		$data = zenterra_page_data( zenterra_page() );
		return $data['title'];
	}
	if ( zenterra_is_home_view() ) {
		return __( 'Web Development Studio: Senior-Led, Fixed Price | Zenterra IT', 'zenterra' );
	}
	return '';
}

// Page titles for Google and the browser tab.
add_filter( 'pre_get_document_title', function ( $title ) {
	$own = zenterra_theme_title();
	return '' !== $own ? $own : $title;
}, 99 );

// Same signal for translation extensions that look for the "notranslate" class.
add_filter( 'body_class', function ( $classes ) {
	$classes[] = 'notranslate';
	return $classes;
} );

add_action( 'wp_head', function () {
	// The site has its own Ukrainian version, so stop browsers from machine-translating
	// the English page (Chrome in Ukrainian would otherwise show it in Ukrainian).
	echo '<meta name="google" content="notranslate">' . "\n";
	$page = zenterra_page();
	if ( '' === $page && ! zenterra_is_home_view() ) {
		return;
	}
	printf( '<link rel="alternate" hreflang="en" href="%s">' . "\n", esc_url( zenterra_url( 'en', $page ) ) );
	printf( '<link rel="alternate" hreflang="uk" href="%s">' . "\n", esc_url( zenterra_url( 'uk', $page ) ) );
	printf( '<link rel="alternate" hreflang="x-default" href="%s">' . "\n", esc_url( zenterra_url( 'en', $page ) ) );

	// Description and social previews. The theme owns these on its own pages (SEO plugins are
	// told to skip them below), so they're always present and never duplicated.
	$uk  = 'uk' === zenterra_lang();
	$url = zenterra_url( zenterra_lang(), $page );
	if ( 'privacy' === $page ) {
		$desc  = __( 'How Zenterra IT collects, uses and protects your personal data.', 'zenterra' );
		$title = __( 'Privacy Policy', 'zenterra' ) . ' — Zenterra IT';
		$og    = $desc;
	} elseif ( '' !== $page ) {
		$data  = zenterra_is_blog_page( $page ) ? zenterra_blog_texts( $page ) : zenterra_page_data( $page );
		$desc  = $data['desc'];
		$title = $data['h1'];
		$og    = $desc;
	} else {
		$desc  = __( 'Senior-led development powered by AI: company websites in 1–2 weeks, online stores, web and mobile apps, AI chatbots and automation. Fixed price upfront.', 'zenterra' );
		$title = __( 'Zenterra IT — Senior-led development, powered by AI', 'zenterra' );
		$og    = __( 'Websites, AI solutions and MVPs for small businesses, startups and agencies. Fixed price, every line reviewed.', 'zenterra' );
	}
	$image = get_template_directory_uri() . '/assets/og-image-' . ( $uk ? 'uk' : 'en' ) . '.png';
	printf( '<link rel="canonical" href="%s">' . "\n", esc_url( $url ) );
	printf( '<meta name="description" content="%s">' . "\n", esc_attr( $desc ) );
	$post = zenterra_post_key( $page );
	if ( '' !== $post ) {
		$image = zenterra_post_image_url( $post );
	}
	printf( '<meta property="og:type" content="%s">' . "\n", '' !== $post ? 'article' : 'website' );
	echo '<meta property="og:site_name" content="Zenterra IT">' . "\n";
	printf( '<meta property="og:locale" content="%s">' . "\n", $uk ? 'uk_UA' : 'en_US' );
	printf( '<meta property="og:title" content="%s">' . "\n", esc_attr( $title ) );
	printf( '<meta property="og:description" content="%s">' . "\n", esc_attr( $og ) );
	printf( '<meta property="og:url" content="%s">' . "\n", esc_url( $url ) );
	printf( '<meta property="og:image" content="%s">' . "\n", esc_url( $image ) );
	printf( '<meta property="og:image:width" content="%d"><meta property="og:image:height" content="%d">' . "\n", '' !== $post ? 960 : 1200, '' !== $post ? 600 : 630 );
	echo '<meta name="twitter:card" content="summary_large_image">' . "\n";

	$graph = '' === $page
		? array( zenterra_org_schema(), array( '@type' => 'WebSite', 'name' => 'Zenterra IT', 'url' => home_url( '/' ), 'inLanguage' => array( 'en', 'uk' ) ) )
		: ( 'privacy' === $page ? array() : ( zenterra_is_blog_page( $page ) ? zenterra_blog_schema( $page ) : zenterra_page_schema( $page ) ) );
	if ( $graph ) {
		echo '<script type="application/ld+json">' . wp_json_encode( array( '@context' => 'https://schema.org', '@graph' => $graph ), JSON_UNESCAPED_SLASHES | JSON_UNESCAPED_UNICODE | JSON_HEX_TAG ) . '</script>' . "\n";
	}
}, 2 );

// On the theme's pages, stop SEO plugins (Rank Math, Yoast) adding a second — or, when
// unconfigured, an empty — set of tags. They still handle regular posts and pages.
add_action( 'wp_head', function () {
	$title = zenterra_theme_title();
	if ( '' === $title ) {
		return;
	}
	remove_all_actions( 'rank_math/head' );

	// SEO plugins take over printing <title> (Rank Math prints it from the hook removed above),
	// so on the theme's pages the theme prints it itself, exactly once.
	remove_action( 'wp_head', '_wp_render_title_tag', 1 );
	echo '<title>' . esc_html( $title ) . '</title>' . "\n";
}, 0 );
add_filter( 'wpseo_frontend_presenters', function ( $presenters ) {
	return ( '' !== zenterra_page() || zenterra_is_home_view() ) ? array() : $presenters;
} );

// WordPress's own sitemap: the theme's pages. With Rank Math on, see inc/pages.php instead.
add_action( 'wp_sitemaps_init', function ( $sitemaps ) {
	$sitemaps->registry->add_provider( 'zenterra', new class() extends WP_Sitemaps_Provider {
		public function __construct() {
			$this->name        = 'zenterra';
			$this->object_type = 'zenterra';
		}
		public function get_url_list( $page_num, $object_subtype = '' ) {
			return array_map( function ( $url ) {
				return array( 'loc' => $url );
			}, zenterra_all_urls() );
		}
		public function get_max_num_pages( $object_subtype = '' ) {
			return 1;
		}
	} );
} );

// Regular posts and pages: if nothing else printed a meta description (no SEO plugin, or one
// that isn't configured), add one from the excerpt. The head is buffered so we can look.
add_action( 'wp_head', function () {
	ob_start();
}, -9999 );
add_action( 'wp_head', function () {
	$head = (string) ob_get_clean();
	if ( '' === zenterra_theme_title() && is_singular() && false === stripos( $head, 'name="description"' ) ) {
		$desc = trim( wp_strip_all_tags( get_the_excerpt() ) );
		if ( '' !== $desc ) {
			$head .= sprintf( '<meta name="description" content="%s">' . "\n", esc_attr( wp_html_excerpt( $desc, 158, '…' ) ) );
		}
	}
	echo $head; // phpcs:ignore WordPress.Security.EscapeOutput
}, 9999 );

// Strings used by main.js.
add_action( 'wp_enqueue_scripts', function () {
	wp_add_inline_script( 'zenterra', 'window.ZT_I18N = ' . wp_json_encode( array(
		'invalid'   => __( 'Please fill in your name, a valid email and your goal.', 'zenterra' ),
		'sending'   => __( 'Sending…', 'zenterra' ),
		'openMenu'  => __( 'Open menu', 'zenterra' ),
		'closeMenu' => __( 'Close menu', 'zenterra' ),
	) ) . ';', 'before' );
}, 20 );

/**
 * EN | UA switch for the header.
 */
function zenterra_lang_switcher() {
	$current = zenterra_lang();
	$langs   = array(
		'en' => array( 'EN', 'English' ),
		'uk' => array( 'UA', 'Українська' ),
	);
	echo '<div class="lang-switch" role="group" aria-label="' . esc_attr__( 'Language', 'zenterra' ) . '">';
	foreach ( $langs as $code => $label ) {
		if ( $code === $current ) {
			printf( '<span class="is-current" aria-current="true" title="%s">%s</span>', esc_attr( $label[1] ), esc_html( $label[0] ) );
		} else {
			// Same page in the other language (theme pages link to their own translation, everything else to the homepage)
			printf( '<a href="%s" hreflang="%s" lang="%s" title="%s">%s</a>', esc_url( zenterra_url( $code, zenterra_page() ) ), esc_attr( $code ), esc_attr( $code ), esc_attr( $label[1] ), esc_html( $label[0] ) );
		}
	}
	echo '</div>';
}

/**
 * Hero headline split into words for the entrance animation.
 */
function zenterra_hero_title() {
	$words = preg_split( '/\s+/u', trim( __( 'Senior-led development, powered by AI.', 'zenterra' ) ) );
	foreach ( $words as $word ) {
		printf( '<span class="w"><span>%s</span></span> ', esc_html( $word ) );
	}
	printf( '<br><span class="w accent-w"><span class="accent">%s</span></span>', esc_html__( 'Faster delivery. Higher quality.', 'zenterra' ) );
}
