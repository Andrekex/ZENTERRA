<?php
/**
 * Commission calculator inside an article: [commission]. Sums: assets/commission.js.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$uk     = 'uk' === zenterra_lang();
$fields = array(
	'price'  => array( $uk ? __( 'Average price of a night, UAH', 'zenterra' ) : __( 'Average price of a night', 'zenterra' ), $uk ? 2000 : 80, 0, 1000000 ),
	'nights' => array( __( 'Nights sold through platforms, a month', 'zenterra' ), 40, 0, 10000 ),
	'rate'   => array( __( 'Commission, %', 'zenterra' ), 15, 0, 60 ),
	'share'  => array( __( 'Of ten such guests, how many could book direct?', 'zenterra' ), 2, 0, 10 ),
);
?>
<form class="card post-tool commission" id="commission" data-suffix="<?php echo $uk ? ' грн' : ''; ?>">
	<div class="commission-fields">
		<?php foreach ( $fields as $name => $field ) : ?>
			<label><?php echo esc_html( $field[0] ); ?>
				<input type="number" inputmode="decimal" step="any" name="<?php echo esc_attr( $name ); ?>" value="<?php echo esc_attr( $field[1] ); ?>" min="<?php echo esc_attr( $field[2] ); ?>" max="<?php echo esc_attr( $field[3] ); ?>">
			</label>
		<?php endforeach; ?>
	</div>
	<dl class="commission-result" aria-live="polite">
		<div><dt><?php esc_html_e( 'Commission a year', 'zenterra' ); ?></dt><dd data-out="total">–</dd></div>
		<div><dt><?php esc_html_e( 'Stays with you if they book direct', 'zenterra' ); ?></dt><dd data-out="kept">–</dd></div>
	</dl>
	<p class="small muted"><?php esc_html_e( 'The starting numbers are an example. Put in your own.', 'zenterra' ); ?></p>
</form>
