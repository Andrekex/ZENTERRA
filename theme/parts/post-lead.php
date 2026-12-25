<?php
/**
 * "Questions?" note under an article. Settings: inc/lead.php.
 */

$name = zenterra_lead_name();
if ( '' === $name ) {
	return;
}
$photo = zenterra_lead_photo( 'medium', '88px' );
?>
<aside class="post-lead">
	<?php if ( $photo ) : ?>
		<div class="post-lead-photo"><?php echo $photo; // phpcs:ignore WordPress.Security.EscapeOutput -- built by wp_get_attachment_image(). ?></div>
	<?php endif; ?>
	<div>
		<p class="post-lead-name"><strong><?php echo esc_html( $name ); ?></strong> · <?php echo esc_html( zenterra_lead_role() ); ?></p>
		<p><?php esc_html_e( 'Not sure how this applies to your website? Ask, and you\'ll get a straight answer.', 'zenterra' ); ?> <a href="#contact"><?php esc_html_e( 'Ask a question', 'zenterra' ); ?></a></p>
	</div>
</aside>
