<?php
/**
 * Website check: the form and an empty report that assets/checker.js fills in.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$ui     = $args['ui'];
$config = array(
	'api'    => rest_url( 'zenterra/v1/check' ),
	'uk'     => 'uk' === zenterra_lang(),
	'groups' => $ui['groups'],
	'checks' => $ui['checks'],
	'text'   => $ui['text'],
);
?>
<section class="section checker-section">
	<div class="container">
		<form class="card checker" id="checker" novalidate>
			<label for="checker-site"><?php echo esc_html( $ui['label'] ); ?></label>
			<div class="checker-row">
				<input id="checker-site" name="site" type="text" inputmode="url" autocomplete="url" autocapitalize="none" spellcheck="false" maxlength="300" placeholder="example.com" aria-describedby="checker-note">
				<button class="btn btn-primary" type="submit"><?php echo esc_html( $ui['button'] ); ?></button>
			</div>
			<p class="small muted" id="checker-note"><?php echo esc_html( $ui['note'] ); ?></p>
			<p class="form-note checker-status" id="checker-status" role="status" aria-live="polite"></p>
			<noscript><p class="small"><?php echo esc_html( $ui['noscript'] ); ?></p></noscript>
		</form>
		<div class="report" id="report" tabindex="-1" hidden></div>
		<script type="application/json" id="checker-data"><?php echo wp_json_encode( $config, JSON_HEX_TAG | JSON_UNESCAPED_UNICODE ); ?></script>
	</div>
</section>
