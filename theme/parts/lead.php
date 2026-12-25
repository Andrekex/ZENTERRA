<?php
/**
 * "Who leads your project" on the homepage. Settings: inc/lead.php.
 */

$name = zenterra_lead_name();
if ( '' === $name ) {
	return;
}
$photo = zenterra_lead_photo( 'large', '(max-width: 760px) 88vw, 360px' );
?>
<div class="lead-card<?php echo $photo ? '' : ' lead-card-plain'; ?>">
	<?php if ( $photo ) : ?>
		<div class="lead-photo"><?php echo $photo; // phpcs:ignore WordPress.Security.EscapeOutput -- built by wp_get_attachment_image(). ?></div>
	<?php endif; ?>
	<div class="lead-text">
		<h3 class="h-small"><?php esc_html_e( 'Who leads your project', 'zenterra' ); ?></h3>
		<p class="lead-name"><?php echo esc_html( $name ); ?></p>
		<p class="lead-role"><?php echo esc_html( zenterra_lead_role() ); ?></p>
		<blockquote class="lead-quote"><p><?php esc_html_e( '“I’m young, but already tested by difficult projects, tense situations and demanding clients. If your project gets complicated, you’ll get a clear plan from me, not excuses.”', 'zenterra' ); ?></p></blockquote>
		<p><?php
			/* translators: %s: first name */
			printf( esc_html__( '%s joins your first call, plans how the project is built and reviews every change before it ships. You ask the person who knows the answer, with no account manager in between.', 'zenterra' ), esc_html( $name ) );
		?></p>
		<ul class="checks">
			<li><?php esc_html_e( 'One contact from the first call to launch', 'zenterra' ); ?></li>
			<li><?php esc_html_e( 'A fixed price agreed before work starts', 'zenterra' ); ?></li>
			<li><?php esc_html_e( 'An honest "you don\'t need this" when a simpler tool will do', 'zenterra' ); ?></li>
		</ul>
		<a href="#contact" class="btn btn-primary"><?php esc_html_e( 'Tell us about your project', 'zenterra' ); ?></a>
	</div>
</div>
