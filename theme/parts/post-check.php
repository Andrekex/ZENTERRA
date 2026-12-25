<?php
/**
 * Address field inside an article that opens the website check: [check].
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}
?>
<form class="card post-tool" method="get" action="<?php echo esc_url( zenterra_url( zenterra_lang(), 'check' ) ); ?>">
	<label for="post-site"><?php esc_html_e( 'Check your website for free', 'zenterra' ); ?></label>
	<div class="checker-row">
		<input id="post-site" name="site" type="text" inputmode="url" autocapitalize="none" autocomplete="url" spellcheck="false" placeholder="example.com" required>
		<button class="btn btn-primary" type="submit"><?php esc_html_e( 'Check', 'zenterra' ); ?></button>
	</div>
	<p class="small muted"><?php esc_html_e( 'Mobile, enquiries, search, speed and trust. No email needed.', 'zenterra' ); ?></p>
</form>
