<?php
/**
 * Who leads the project: first name, title and photo, shown on the homepage and under articles.
 *
 * They are set under Appearance → Customize → Who leads the project, never in this code: the
 * repository is public. Nothing is shown until a name is filled in; the title has a default and
 * the photo is optional.
 */

add_action( 'customize_register', function ( $wp_customize ) {
	$wp_customize->add_section( 'zenterra_lead', array(
		'title'       => __( 'Who leads the project', 'zenterra' ),
		'description' => __( 'Shown on the homepage and under articles. Leave the name empty to hide it.', 'zenterra' ),
		'priority'    => 159,
	) );
	$names = array(
		'zenterra_lead_name_en' => __( 'First name, English page', 'zenterra' ),
		'zenterra_lead_name_uk' => __( 'First name, Ukrainian page', 'zenterra' ),
		'zenterra_lead_role_en' => __( 'Title, English page (empty: Founder & CTO at Zenterra IT)', 'zenterra' ),
		'zenterra_lead_role_uk' => __( 'Title, Ukrainian page (empty: Засновник і CTO Zenterra IT)', 'zenterra' ),
	);
	foreach ( $names as $id => $label ) {
		$wp_customize->add_setting( $id, array( 'default' => '', 'sanitize_callback' => 'sanitize_text_field' ) );
		$wp_customize->add_control( $id, array( 'label' => $label, 'section' => 'zenterra_lead', 'type' => 'text' ) );
	}
	$wp_customize->add_setting( 'zenterra_lead_photo', array( 'default' => 0, 'sanitize_callback' => 'absint' ) );
	$wp_customize->add_control( new WP_Customize_Media_Control( $wp_customize, 'zenterra_lead_photo', array(
		'label'       => __( 'Photo', 'zenterra' ),
		'description' => __( 'Portrait, 4:5, for example 1200 × 1500. Optional.', 'zenterra' ),
		'section'     => 'zenterra_lead',
		'mime_type'   => 'image',
	) ) );
} );

/** First name for the current language, or '' when the block should not be shown. */
function zenterra_lead_name() {
	return trim( (string) get_theme_mod( 'uk' === zenterra_lang() ? 'zenterra_lead_name_uk' : 'zenterra_lead_name_en', '' ) );
}

/** Title for the current language. */
function zenterra_lead_role() {
	$role = trim( (string) get_theme_mod( 'uk' === zenterra_lang() ? 'zenterra_lead_role_uk' : 'zenterra_lead_role_en', '' ) );
	return '' !== $role ? $role : __( 'Founder & CTO at Zenterra IT', 'zenterra' );
}

/** The photo as an <img>, or '' when none is chosen. */
function zenterra_lead_photo( $size, $sizes ) {
	$id = (int) get_theme_mod( 'zenterra_lead_photo', 0 );
	return $id ? wp_get_attachment_image( $id, $size, false, array(
		'alt'     => zenterra_lead_name() . ', ' . zenterra_lead_role(),
		'sizes'   => $sizes,
		'loading' => 'lazy',
	) ) : '';
}
