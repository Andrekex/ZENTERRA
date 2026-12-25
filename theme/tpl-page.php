<?php
/**
 * Landing pages: services, trades, the price calculator and the concept projects.
 * Which page: zenterra_page(). Texts: inc/pages/en.php and uk.php. Routing: inc/i18n.php.
 */

$key   = zenterra_page();
$page  = zenterra_pages()[ $key ];
$data  = zenterra_page_data( $key );
$info  = zenterra_price_info();
$demos = zenterra_demos();
$alt   = false;

// Every second section gets the alternate background.
$section = function ( $class = '', $id = '' ) use ( &$alt ) {
	printf( '<section class="section%s%s"%s><div class="container">', $alt ? ' section-alt' : '', $class ? ' ' . esc_attr( $class ) : '', $id ? ' id="' . esc_attr( $id ) . '"' : '' );
	$alt = ! $alt;
};
$head = function ( $h2, $lead = '' ) {
	echo '<div class="section-head"><h2>' . esc_html( $h2 ) . '</h2>' . ( $lead ? '<p class="section-lead">' . esc_html( $lead ) . '</p>' : '' ) . '</div>';
};
$price_card = function ( $name ) use ( $info ) {
	?>
	<article class="card price">
		<h3><?php echo esc_html( $info[ $name ][0] ); ?></h3>
		<p class="price-tag"><?php echo esc_html( zenterra_price( $name ) ); ?><?php if ( 'support' === $name ) : ?><small><?php esc_html_e( '/mo', 'zenterra' ); ?></small><?php endif; ?></p>
		<p class="price-time"><?php echo esc_html( $info[ $name ][1] ); ?></p>
		<p class="muted"><?php echo esc_html( $info[ $name ][2] ); ?></p>
	</article>
	<?php
};

get_header();
?>

<main id="main">
<section class="page-hero" id="top">
	<div class="container">
		<nav class="crumbs small" aria-label="<?php esc_attr_e( 'Breadcrumb', 'zenterra' ); ?>">
			<a href="<?php echo esc_url( zenterra_lang_url( zenterra_lang() ) ); ?>">Zenterra IT</a>
			<span aria-hidden="true">/</span>
			<span aria-current="page"><?php echo esc_html( $data['name'] ); ?></span>
		</nav>
		<h1><?php echo esc_html( $data['h1'] ); ?></h1>
		<p class="lead"><?php echo esc_html( $data['lead'] ); ?></p>
		<?php if ( ! in_array( $key, array( 'cost', 'check' ), true ) ) : ?>
		<div class="hero-cta">
			<a href="#contact" class="btn btn-primary"><?php esc_html_e( 'Get a proposal in 48 hours', 'zenterra' ); ?></a>
			<?php if ( 'white-label' === $key ) : ?>
				<a href="<?php echo esc_url( zenterra_url( zenterra_lang(), 'work' ) ); ?>" class="btn btn-ghost"><?php esc_html_e( 'See the concept projects', 'zenterra' ); ?></a>
			<?php else : ?>
				<a href="<?php echo esc_url( zenterra_url( zenterra_lang(), 'cost' ) ); ?>" class="btn btn-ghost"><?php esc_html_e( 'Calculate the price', 'zenterra' ); ?></a>
			<?php endif; ?>
		</div>
		<?php endif; ?>
	</div>
</section>

<?php
foreach ( $data['sections'] as $s ) :
	$type = $s['type'];
	$lead = isset( $s['lead'] ) ? $s['lead'] : '';

	if ( 'cards' === $type ) :
		$section();
		$head( $s['h2'], $lead );
		// Two or four cards sit two in a row, the rest three in a row.
		echo '<div class="' . ( in_array( count( $s['items'] ), array( 2, 4 ), true ) ? 'grid-2' : 'grid-3' ) . '">';
		foreach ( $s['items'] as $item ) {
			echo '<div class="card page-card"><h3>' . esc_html( $item[0] ) . '</h3><p>' . esc_html( $item[1] ) . '</p></div>';
		}
		echo '</div>';

	elseif ( 'checks' === $type ) :
		$section();
		$head( $s['h2'], $lead );
		echo '<ul class="checks checks-wide">';
		foreach ( $s['items'] as $item ) {
			echo '<li>' . esc_html( $item ) . '</li>';
		}
		echo '</ul>';

	elseif ( 'steps' === $type ) :
		$section();
		$head( $s['h2'], $lead );
		echo '<ol class="steps">';
		foreach ( $s['items'] as $i => $item ) {
			echo '<li><span class="step-n">' . (int) ( $i + 1 ) . '</span><div><h3>' . esc_html( $item[0] ) . '</h3><p>' . esc_html( $item[1] ) . '</p></div></li>';
		}
		echo '</ol>';

	elseif ( 'text' === $type ) :
		$section( 'page-text' );
		$head( $s['h2'] );
		foreach ( $s['p'] as $p ) {
			echo '<p>' . esc_html( $p ) . '</p>';
		}

	elseif ( 'demos' === $type ) :
		$section();
		$head( $s['h2'], $lead );
		echo '<div class="page-demos page-demos-' . count( $s['items'] ) . '">';
		foreach ( $s['items'] as $slug ) :
			$d = $demos[ $slug ];
			?>
			<a class="card work-card" href="<?php echo esc_url( $d['url'] ); ?>" target="_blank" rel="noopener">
				<?php zenterra_demo_image( $d['image'], '(max-width: 800px) 92vw, ' . ( 1 === count( $s['items'] ) ? '620px' : '360px' ) ); ?>
				<div class="work-body">
					<span class="work-kind"><?php echo esc_html( $d['kind'] ); ?></span>
					<h3><?php echo esc_html( $d['name'] ); ?></h3>
					<p class="muted"><?php echo esc_html( $d['built'] ); ?></p>
					<span class="work-open"><?php esc_html_e( 'Open the demo', 'zenterra' ); ?> <span aria-hidden="true">→</span></span>
				</div>
			</a>
			<?php
		endforeach;
		echo '</div>';

	elseif ( 'worklist' === $type ) :
		$section();
		echo '<div class="worklist">';
		foreach ( $demos as $slug => $d ) :
			?>
			<article class="card workrow" id="<?php echo esc_attr( $slug ); ?>">
				<a class="workrow-img" href="<?php echo esc_url( $d['url'] ); ?>" target="_blank" rel="noopener" tabindex="-1" aria-hidden="true"><?php zenterra_demo_image( $d['image'], '(max-width: 800px) 86vw, 490px', 'kiln-coffee' === $slug ); ?></a>
				<div>
					<span class="work-kind"><?php echo esc_html( $d['kind'] ); ?></span>
					<h2 class="workrow-name"><?php echo esc_html( $d['name'] ); ?></h2>
					<dl class="workrow-facts">
						<div><dt><?php esc_html_e( 'Problem', 'zenterra' ); ?></dt><dd><?php echo esc_html( $d['problem'] ); ?></dd></div>
						<div><dt><?php esc_html_e( 'What we built', 'zenterra' ); ?></dt><dd><?php echo esc_html( $d['built'] ); ?></dd></div>
						<div><dt><?php esc_html_e( 'A similar project', 'zenterra' ); ?></dt><dd><?php echo esc_html( $d['time'] . ', ' . $d['price'] ); ?></dd></div>
					</dl>
					<a class="btn btn-ghost btn-sm" href="<?php echo esc_url( $d['url'] ); ?>" target="_blank" rel="noopener" aria-label="<?php echo esc_attr( __( 'Open the demo', 'zenterra' ) . ': ' . $d['name'] ); ?>"><?php esc_html_e( 'Open the demo', 'zenterra' ); ?> <span aria-hidden="true">→</span></a>
				</div>
			</article>
			<?php
		endforeach;
		echo '</div>';

	elseif ( 'pricelist' === $type ) :
		$section();
		$head( $s['h2'], $lead );
		echo '<div class="price-grid">';
		array_map( $price_card, array_keys( zenterra_prices() ) );
		echo '</div>';

	elseif ( 'calculator' === $type ) :
		get_template_part( 'parts/calculator' );
		$alt = true;
		continue;

	elseif ( 'checker' === $type ) :
		get_template_part( 'parts/checker', null, array( 'ui' => $data['ui'] ) );
		$alt = true;
		continue;
	endif;

	echo '</div></section>';
endforeach;

if ( $page['prices'] ) :
	$section( '', 'pricing' );
	$head( __( 'What it costs', 'zenterra' ), __( 'One price agreed in writing before work starts. Two rounds of revisions are included.', 'zenterra' ) );
	echo '<div class="price-grid">';
	array_map( $price_card, $page['prices'] );
	echo '</div>';
	?>
	<p class="work-all"><a href="<?php echo esc_url( zenterra_url( zenterra_lang(), 'cost' ) ); ?>"><?php esc_html_e( 'Calculate the price of your project', 'zenterra' ); ?> <span aria-hidden="true">→</span></a></p>
	<?php
	echo '</div></section>';
endif;

$section( '', 'faq' );
$head( __( 'Common questions', 'zenterra' ) );
echo '<div class="faq">';
foreach ( $data['faq'] as $qa ) {
	echo '<details><summary>' . esc_html( $qa[0] ) . '</summary><p>' . esc_html( $qa[1] ) . '</p></details>';
}
echo '</div>';

$articles = zenterra_posts_about( $key );
if ( $articles ) :
	?>
	<div class="page-articles">
		<h2 class="h-small"><?php esc_html_e( 'From the blog', 'zenterra' ); ?></h2>
		<div class="page-demos page-demos-2"><?php array_map( 'zenterra_post_card', array_slice( $articles, 0, 2 ) ); ?></div>
	</div>
	<?php
endif;

$related = array_merge(
	zenterra_page_links( 'trade' === $page['group'] ? 'trade' : 'service', $key ),
	'websites' === $key ? zenterra_page_links( 'trade' ) : array(),
	'trade' === $page['group'] ? array_intersect_key( zenterra_page_links( 'service' ), array( 'websites' => 1, 'chatbot' => 1 ) ) : array(),
	zenterra_page_links( 'tool', $key )
);
?>
	<nav class="related" aria-label="<?php esc_attr_e( 'See also', 'zenterra' ); ?>">
		<h2 class="h-small"><?php esc_html_e( 'See also', 'zenterra' ); ?></h2>
		<ul class="chips">
			<?php foreach ( $related as $link ) : ?>
				<li><a href="<?php echo esc_url( $link[0] ); ?>"><?php echo esc_html( $link[1] ); ?></a></li>
			<?php endforeach; ?>
		</ul>
	</nav>
</div></section>

<?php get_template_part( 'parts/contact', null, array( 'topic' => $page['topic'], 'plain' => ! $alt ) ); ?>
</main>

<?php
get_footer();
