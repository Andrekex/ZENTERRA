<?php
/**
 * One article. Texts: inc/blog/en and inc/blog/uk. Settings: zenterra_posts().
 */

$key   = zenterra_post_key( zenterra_page() );
$post_settings = zenterra_posts()[ $key ];
$data  = zenterra_post_data( $key );
$lang  = zenterra_lang();
$more  = array_slice( array_diff( array_keys( zenterra_live_posts() ), array( $key ) ), 0, 2 );

get_header();
?>

<main id="main">
<article>
	<header class="page-hero post-hero" id="top">
		<div class="container">
			<nav class="crumbs small" aria-label="<?php esc_attr_e( 'Breadcrumb', 'zenterra' ); ?>">
				<a href="<?php echo esc_url( zenterra_lang_url( $lang ) ); ?>">Zenterra IT</a>
				<span aria-hidden="true">/</span>
				<a href="<?php echo esc_url( zenterra_url( $lang, 'blog' ) ); ?>"><?php esc_html_e( 'Blog', 'zenterra' ); ?></a>
			</nav>
			<h1><?php echo esc_html( $data['h1'] ); ?></h1>
			<?php zenterra_post_meta( $key ); ?>
			<p class="lead"><?php echo esc_html( $data['lead'] ); ?></p>
		</div>
	</header>

	<div class="container post">
		<nav class="post-contents" aria-label="<?php esc_attr_e( 'In this article', 'zenterra' ); ?>">
			<details open>
				<summary><?php esc_html_e( 'In this article', 'zenterra' ); ?></summary>
				<ol>
					<?php foreach ( $data['contents'] as $id => $heading ) : ?>
						<li><a href="#<?php echo esc_attr( $id ); ?>"><?php echo esc_html( $heading ); ?></a></li>
					<?php endforeach; ?>
				</ol>
			</details>
			<script>if (innerWidth <= 1000) document.currentScript.previousElementSibling.open = false;</script>
		</nav>
		<div class="post-body">
			<div class="post-cover"><?php zenterra_post_image( $key, '(max-width: 1000px) 92vw, 740px', true ); ?></div>
			<?php zenterra_post_body( $key ); ?>
			<?php get_template_part( 'parts/post-lead' ); ?>
			<ul class="chips post-links">
				<?php
				foreach ( $post_settings['related'] as $page ) :
					?>
					<li><a href="<?php echo esc_url( zenterra_url( $lang, $page ) ); ?>"><?php echo esc_html( zenterra_page_data( $page )['name'] ); ?></a></li>
				<?php endforeach; ?>
			</ul>
		</div>
	</div>
</article>

<?php if ( $more ) : ?>
<section class="section section-tight">
	<div class="container">
		<div class="section-head"><h2><?php esc_html_e( 'Read next', 'zenterra' ); ?></h2></div>
		<div class="page-demos page-demos-2"><?php array_map( 'zenterra_post_card', $more ); ?></div>
	</div>
</section>
<?php endif; ?>

<?php get_template_part( 'parts/contact', null, array( 'topic' => $post_settings['topic'] ) ); ?>
</main>

<?php
get_footer();
