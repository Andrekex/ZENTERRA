<?php
/**
 * Website price calculator (assets/calculator.js does the sums). It only adds up the public
 * prices in inc/prices.php, which are also listed further down the page for visitors
 * without JavaScript.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$info   = zenterra_price_info();
$prices = array();
foreach ( array_keys( zenterra_prices() ) as $name ) {
	list( $low, $high ) = zenterra_price_range( $name );
	$prices[ $name ]    = array( 'name' => $info[ $name ][0], 'time' => $info[ $name ][1], 'low' => $low, 'high' => $high );
}
$config = array(
	'uk'     => 'uk' === zenterra_lang(),
	'prices' => $prices,
	'topics' => array(
		'landing'  => 'Landing page',
		'company'  => 'Company website',
		'advanced' => 'Advanced website / online store',
		'redesign' => 'Redesign / migration',
	),
	'text'   => array(
		'month'        => __( '/mo', 'zenterra' ),
		'plus'         => __( 'plus', 'zenterra' ),
		'store'        => __( 'Online store', 'zenterra' ),
		'noteAdvanced' => __( 'Several languages, animations or integrations make it an advanced website, so that price is shown.', 'zenterra' ),
		'noteLanding'  => __( 'On a landing page we price these extras individually, in the proposal.', 'zenterra' ),
		'notePages'    => __( 'More than 8 unique pages are priced individually, so treat this as a starting point.', 'zenterra' ),
		'intro'        => __( 'Estimate from the calculator:', 'zenterra' ),
		'total'        => __( 'Total', 'zenterra' ),
		'extras'       => __( 'Extras', 'zenterra' ),
		'pages'        => __( 'More than 8 pages', 'zenterra' ),
	),
);

$types  = array(
	'landing'  => array( __( 'Landing page', 'zenterra' ), __( 'One page, one goal', 'zenterra' ) ),
	'company'  => array( __( 'Company website', 'zenterra' ), __( '5–8 pages with an editor', 'zenterra' ) ),
	'store'    => array( __( 'Online store', 'zenterra' ), __( 'Catalogue, cart, payment', 'zenterra' ) ),
	'redesign' => array( __( 'Redesign / migration', 'zenterra' ), __( 'You already have a site', 'zenterra' ) ),
);
$extras = array(
	'languages'    => __( 'Several languages', 'zenterra' ),
	'animations'   => __( 'Custom animations', 'zenterra' ),
	'integrations' => __( 'Integrations: CRM, booking, payment', 'zenterra' ),
);
$addons = array( 'chatbot', 'automation', 'support' );
?>
<section class="section calc-section">
	<div class="container">
		<form class="calc" id="calc" autocomplete="off">
			<div class="calc-form">
				<fieldset>
					<legend><?php esc_html_e( 'What do you need?', 'zenterra' ); ?></legend>
					<div class="calc-types">
						<?php foreach ( $types as $value => $t ) : ?>
							<label class="calc-opt"><input type="radio" name="type" value="<?php echo esc_attr( $value ); ?>"<?php checked( $value, 'company' ); ?>><span><strong><?php echo esc_html( $t[0] ); ?></strong><small><?php echo esc_html( $t[1] ); ?></small></span></label>
						<?php endforeach; ?>
					</div>
				</fieldset>
				<fieldset data-for="company redesign">
					<legend><?php esc_html_e( 'How many different pages?', 'zenterra' ); ?></legend>
					<div class="calc-row">
						<label class="calc-opt"><input type="radio" name="pages" value="8" checked><span><strong><?php esc_html_e( 'Up to 8', 'zenterra' ); ?></strong></span></label>
						<label class="calc-opt"><input type="radio" name="pages" value="more"><span><strong><?php esc_html_e( 'More than 8', 'zenterra' ); ?></strong></span></label>
					</div>
				</fieldset>
				<fieldset>
					<legend><?php esc_html_e( 'Anything extra?', 'zenterra' ); ?></legend>
					<div class="calc-checks">
						<?php foreach ( $extras as $value => $label ) : ?>
							<label class="calc-opt"><input type="checkbox" name="extra" value="<?php echo esc_attr( $value ); ?>"><span><strong><?php echo esc_html( $label ); ?></strong></span></label>
						<?php endforeach; ?>
					</div>
				</fieldset>
				<fieldset>
					<legend><?php esc_html_e( 'Add to the project', 'zenterra' ); ?></legend>
					<div class="calc-checks">
						<?php foreach ( $addons as $value ) : ?>
							<label class="calc-opt"><input type="checkbox" name="addon" value="<?php echo esc_attr( $value ); ?>"><span><strong><?php echo esc_html( $info[ $value ][0] ); ?></strong><small><?php echo esc_html( zenterra_price( $value ) . ( 'support' === $value ? __( '/mo', 'zenterra' ) : '' ) ); ?></small></span></label>
						<?php endforeach; ?>
					</div>
				</fieldset>
			</div>
			<div class="card calc-result">
				<p class="eyebrow"><?php esc_html_e( 'Your estimate', 'zenterra' ); ?></p>
				<div role="status" aria-live="polite">
					<p class="calc-total" id="calc-total"><?php echo esc_html( zenterra_price( 'company' ) ); ?></p>
					<ul class="calc-lines" id="calc-lines"></ul>
					<p class="small muted" id="calc-note" hidden></p>
				</div>
				<a href="#contact" class="btn btn-primary btn-block" id="calc-send"><?php esc_html_e( 'Send this estimate to us', 'zenterra' ); ?></a>
				<p class="small muted calc-small"><?php esc_html_e( 'The exact fixed price comes in writing within 24–48 hours, after a short brief. Domain, hosting and paid services are separate.', 'zenterra' ); ?></p>
			</div>
		</form>
		<script type="application/json" id="calc-data"><?php echo wp_json_encode( $config, JSON_HEX_TAG | JSON_UNESCAPED_UNICODE ); ?></script>
	</div>
</section>
