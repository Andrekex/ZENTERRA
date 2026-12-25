<?php
/**
 * The list of articles at /blog/ and /uk/blog/. Articles: inc/blog.php.
 */

$text = zenterra_blog_texts( 'blog' );

get_header();
?>

<main id="main">
<section class="page-hero" id="top">
	<div class="container">
		<nav class="crumbs small" aria-label="<?php esc_attr_e( 'Breadcrumb', 'zenterra' ); ?>">
			<a href="<?php echo esc_url( zenterra_lang_url( zenterra_lang() ) ); ?>">Zenterra IT</a>
			<span aria-hidden="true">/</span>
			<span aria-current="page"><?php echo esc_html( $text['h1'] ); ?></span>
		</nav>
		<h1><?php esc_html_e( 'How to get more from your website', 'zenterra' ); ?></h1>
		<p class="lead"><?php echo esc_html( $text['desc'] ); ?></p>
	</div>
</section>

<section class="section section-tight">
	<div class="container">
		<h2 class="visually-hidden"><?php esc_html_e( 'Articles', 'zenterra' ); ?></h2>
		<div class="page-demos page-demos-2">
			<?php
			foreach ( array_keys( zenterra_live_posts() ) as $i => $key ) {
				zenterra_post_card( $key, 0 === $i );
			}
			?>
		</div>
	</div>
</section>

<?php get_template_part( 'parts/contact' ); ?>
</main>

<?php
get_footer();
