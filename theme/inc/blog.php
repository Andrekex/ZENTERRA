<?php
/**
 * Blog: the list at /blog/ (/uk/blog/) and one page per article.
 *
 * Articles are files, like the landing pages: inc/blog/en/<key>.php and inc/blog/uk/<key>.php,
 * written separately for each language. An article with a date in the future stays hidden and
 * appears by itself on that day; logged-in editors can already open it.
 *
 * In an article's 'body':
 *   {landing}, {company} …   prices from inc/prices.php
 *   {url:check}              address of a theme page in the article's language
 *   [demo guesthouse]        card of a concept project
 *   [check]                  address field that opens the website check
 *   [commission]             commission calculator
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

/**
 * Article key => slugs, date (Kyiv time), cover ("{lang}" becomes en/uk), related landing
 * pages (the first one is the main link at the end), topic preselected in the contact form.
 * Newest first.
 */
function zenterra_posts() {
	return array(
		'direct-bookings' => array( 'en' => 'guesthouse-website-direct-bookings', 'uk' => 'sait-sadyby-priami-broniuvannia', 'date' => '2026-12-26', 'image' => 'demos/thumbs/guesthouse', 'related' => array( 'guesthouse', 'check', 'cost' ), 'topic' => 'Company website' ),
		'no-enquiries'    => array( 'en' => 'website-visitors-but-no-enquiries', 'uk' => 'chomu-z-saitu-nemaie-zaiavok', 'date' => '2026-12-26', 'image' => 'assets/blog/check-{lang}', 'related' => array( 'redesign', 'check', 'websites' ), 'topic' => 'Redesign / migration' ),
	);
}

/**
 * Kyiv time. Servers with an older time zone list only know it by its former name.
 */
function zenterra_timezone() {
	try {
		return new DateTimeZone( 'Europe/Kyiv' );
	} catch ( Exception $e ) {
		return new DateTimeZone( 'Europe/Kiev' );
	}
}

/**
 * Midnight in Kyiv on the article's date, as a timestamp.
 */
function zenterra_post_time( $key ) {
	$posts = zenterra_posts();
	$day   = new DateTimeImmutable( $posts[ $key ]['date'], zenterra_timezone() );
	return $day->getTimestamp();
}

/**
 * Articles that are out: key => settings.
 */
function zenterra_live_posts( $drafts = true ) {
	$all = $drafts && current_user_can( 'edit_posts' );
	return array_filter( zenterra_posts(), function ( $key ) use ( $all ) {
		return $all || zenterra_post_time( $key ) <= time();
	}, ARRAY_FILTER_USE_KEY );
}

/**
 * Article key of a theme page ("post-direct-bookings" → "direct-bookings"), '' if it isn't one.
 */
function zenterra_post_key( $page ) {
	return 0 === strpos( $page, 'post-' ) ? substr( $page, 5 ) : '';
}

/**
 * True for the list of articles and for an article.
 */
function zenterra_is_blog_page( $page ) {
	return 'blog' === $page || '' !== zenterra_post_key( $page );
}

/**
 * Texts of an article in the current language, ready to print.
 */
function zenterra_post_data( $key ) {
	static $cache = array();
	if ( ! isset( $cache[ $key ] ) ) {
		$lang = 'uk' === zenterra_lang() ? 'uk' : 'en';
		$data = require get_template_directory() . '/inc/blog/' . $lang . '/' . $key . '.php';
		$swap = array();
		foreach ( array_keys( zenterra_prices() ) as $name ) {
			$swap[ '{' . $name . '}' ] = zenterra_price( $name );
		}
		$data            = array_map( function ( $text ) use ( $swap ) {
			return strtr( $text, $swap );
		}, $data );
		$data['body']    = preg_replace_callback( '/\{url:([a-z\-]+)\}/', function ( $m ) use ( $lang ) {
			return esc_url( zenterra_url( $lang, $m[1] ) );
		}, $data['body'] );
		$words           = preg_split( '/\s+/u', trim( wp_strip_all_tags( $data['body'] ) ) );
		$data['minutes'] = max( 1, (int) round( count( $words ) / 200 ) );

		// Every h2 gets an anchor and goes into the list of contents.
		$data['contents'] = array();
		$data['body']     = preg_replace_callback( '#<h2>(.*?)</h2>#u', function ( $m ) use ( &$data ) {
			$id                      = 'part-' . ( count( $data['contents'] ) + 1 );
			$data['contents'][ $id ] = wp_strip_all_tags( $m[1] );
			return '<h2 id="' . $id . '">' . $m[1] . '</h2>';
		}, $data['body'] );
		$cache[ $key ]    = $data;
	}
	return $cache[ $key ];
}

/**
 * Prints an article's text, with the [blocks] filled in.
 */
function zenterra_post_body( $key ) {
	$parts = preg_split( '/\[(demo [a-z\-]+|check|commission)\]/', zenterra_post_data( $key )['body'], -1, PREG_SPLIT_DELIM_CAPTURE );
	foreach ( $parts as $i => $part ) {
		if ( 0 === $i % 2 ) {
			echo $part; // phpcs:ignore WordPress.Security.EscapeOutput -- the theme's own HTML.
		} else {
			$args = explode( ' ', $part );
			get_template_part( 'parts/post', $args[0], array( 'slug' => isset( $args[1] ) ? $args[1] : '' ) );
		}
	}
}

/**
 * Cover image: 960 × 600 with a 640 px version for phones.
 */
function zenterra_post_image_url( $key, $size = '' ) {
	$posts = zenterra_posts();
	return get_template_directory_uri() . '/' . str_replace( '{lang}', zenterra_lang(), $posts[ $key ]['image'] ) . $size . '.jpg';
}

function zenterra_post_image( $key, $sizes, $first = false ) {
	printf(
		'<img src="%1$s" srcset="%2$s 640w, %1$s 960w" sizes="%3$s" alt="" width="960" height="600" %4$s decoding="async">',
		esc_url( zenterra_post_image_url( $key ) ),
		esc_url( zenterra_post_image_url( $key, '-sm' ) ),
		esc_attr( $sizes ),
		$first ? 'fetchpriority="high"' : 'loading="lazy"'
	);
}

/**
 * "25 December 2026 · 5 min read".
 */
function zenterra_post_meta( $key ) {
	$time = zenterra_post_time( $key );
	$data = zenterra_post_data( $key );
	$date = wp_date( 'j F Y', $time, zenterra_timezone() );
	// Ukrainian months are written in lower case; WordPress capitalises them.
	if ( 'uk' === zenterra_lang() && function_exists( 'mb_strtolower' ) ) {
		$date = mb_strtolower( $date, 'UTF-8' );
	}
	printf(
		'<p class="post-meta small muted"><time datetime="%s">%s</time> · %s%s</p>',
		esc_attr( zenterra_posts()[ $key ]['date'] ),
		esc_html( $date ),
		/* translators: %d: minutes */
		esc_html( sprintf( __( '%d min read', 'zenterra' ), $data['minutes'] ) ),
		$time > time() ? ' · <strong>' . esc_html__( 'Scheduled, visible only to you', 'zenterra' ) . '</strong>' : ''
	);
}

function zenterra_post_card( $key, $first = false ) {
	$data = zenterra_post_data( $key );
	?>
	<a class="card work-card post-card" href="<?php echo esc_url( zenterra_url( zenterra_lang(), 'post-' . $key ) ); ?>">
		<?php zenterra_post_image( $key, '(max-width: 800px) 92vw, 540px', $first ); ?>
		<div class="work-body">
			<?php zenterra_post_meta( $key ); ?>
			<h3><?php echo esc_html( $data['h1'] ); ?></h3>
			<p class="muted"><?php echo esc_html( $data['teaser'] ); ?></p>
			<span class="work-open"><?php esc_html_e( 'Read the article', 'zenterra' ); ?> <span aria-hidden="true">→</span></span>
		</div>
	</a>
	<?php
}

/**
 * Articles that list a landing page among their related pages.
 */
function zenterra_posts_about( $page ) {
	return array_keys( array_filter( zenterra_live_posts(), function ( $post ) use ( $page ) {
		return in_array( $page, $post['related'], true );
	} ) );
}

/**
 * Title, heading and description of the list and the articles (used by inc/i18n.php).
 */
function zenterra_blog_texts( $page ) {
	if ( 'blog' === $page ) {
		return array(
			'title' => __( 'Blog: Websites That Bring Enquiries | Zenterra IT', 'zenterra' ),
			'h1'    => __( 'Blog', 'zenterra' ),
			'desc'  => __( 'Practical articles for owners of small businesses: what a website should do, what to check yourself, what it costs and where you can manage without us.', 'zenterra' ),
		);
	}
	return zenterra_post_data( zenterra_post_key( $page ) );
}

/**
 * Structured data for the list and the articles.
 */
function zenterra_blog_schema( $page ) {
	$lang  = zenterra_lang();
	$key   = zenterra_post_key( $page );
	$org   = home_url( '/' ) . '#organization';
	$trail = array(
		array( 'Zenterra IT', zenterra_url( $lang ) ),
		array( __( 'Blog', 'zenterra' ), zenterra_url( $lang, 'blog' ) ),
	);
	$graph = array( zenterra_org_schema() );
	if ( '' !== $key ) {
		$data    = zenterra_post_data( $key );
		$url     = zenterra_url( $lang, $page );
		$date    = wp_date( 'c', zenterra_post_time( $key ), zenterra_timezone() );
		$trail[] = array( $data['h1'], $url );
		$graph[] = array(
			'@type'            => 'BlogPosting',
			'headline'         => $data['h1'],
			'description'      => $data['desc'],
			'image'            => zenterra_post_image_url( $key ),
			'datePublished'    => $date,
			'dateModified'     => $date,
			'inLanguage'       => $lang,
			'mainEntityOfPage' => $url,
			'author'           => array( '@id' => $org ),
			'publisher'        => array( '@id' => $org ),
		);
	}
	$graph[] = array(
		'@type'           => 'BreadcrumbList',
		'itemListElement' => array_map( function ( $step, $i ) {
			return array( '@type' => 'ListItem', 'position' => $i + 1, 'name' => $step[0], 'item' => $step[1] );
		}, $trail, array_keys( $trail ) ),
	);
	return $graph;
}

add_action( 'wp_enqueue_scripts', function () {
	$key = zenterra_post_key( zenterra_page() );
	if ( '' !== $key && false !== strpos( zenterra_post_data( $key )['body'], '[commission]' ) ) {
		wp_enqueue_script( 'zenterra-commission', get_template_directory_uri() . '/assets/commission.js', array( 'zenterra' ), ZENTERRA_VERSION, array( 'strategy' => 'defer', 'in_footer' => true ) );
	}
} );

// Pages are kept by the host's cache for days. If an article is due sooner, keep them only
// until then, so it shows up on its day.
add_action( 'template_redirect', function () {
	$waits = array_filter( array_map( function ( $key ) {
		return zenterra_post_time( $key ) - time();
	}, array_keys( zenterra_posts() ) ), function ( $seconds ) {
		return $seconds > 0;
	} );
	if ( $waits && min( $waits ) < WEEK_IN_SECONDS ) {
		do_action( 'litespeed_control_set_ttl', max( 60, min( $waits ) ), 'next article' );
	}
} );
