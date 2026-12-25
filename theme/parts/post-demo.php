<?php
/**
 * Concept project card inside an article: [demo guesthouse].
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$demo = zenterra_demos()[ $args['slug'] ];
?>
<a class="card work-card post-demo" href="<?php echo esc_url( $demo['url'] ); ?>" target="_blank" rel="noopener">
	<?php zenterra_demo_image( $demo['image'], '(max-width: 1000px) 92vw, 740px' ); ?>
	<div class="work-body">
		<span class="work-kind"><?php echo esc_html( $demo['kind'] ); ?></span>
		<h3><?php echo esc_html( $demo['name'] ); ?></h3>
		<p class="muted"><?php echo esc_html( $demo['built'] ); ?></p>
		<span class="work-open"><?php esc_html_e( 'Open the demo', 'zenterra' ); ?> <span aria-hidden="true">→</span></span>
	</div>
</a>
