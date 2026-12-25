<?php
/**
 * Contact section with the project form, used by the homepage and the landing pages.
 * $args['topic']: which service is preselected. $args['plain']: no alternate background.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

$selected_topic = isset( $args['topic'] ) ? $args['topic'] : 'Company website';
$contact_email = zenterra_contact_email();

$statuses = array(
	'sent'    => array( ' success', __( "Thanks! Your request is on its way. We'll reply within 24–48 hours.", 'zenterra' ) ),
	'invalid' => array( ' error', __( 'Please fill in your name, a valid email and your goal.', 'zenterra' ) ),
	'limit'   => array( ' error', __( 'Too many requests from your network. Please email us directly.', 'zenterra' ) ),
	'error'   => array( ' error', __( "Sorry, the message couldn't be sent. Please email us directly.", 'zenterra' ) ),
);
$status = isset( $_GET['contact'] ) ? sanitize_key( wp_unslash( $_GET['contact'] ) ) : ''; // phpcs:ignore WordPress.Security.NonceVerification
list( $status_class, $status_text ) = isset( $statuses[ $status ] )
	? $statuses[ $status ]
	: array( '', '' );
?>
<!-- Contact -->
<section class="section<?php echo empty( $args['plain'] ) ? ' section-alt' : ''; ?>" id="contact">
  <div class="container contact-inner">
    <div>
      <p class="eyebrow"><?php esc_html_e( 'Start a project', 'zenterra' ); ?></p>
      <h2><?php esc_html_e( 'Tell us what you need', 'zenterra' ); ?></h2>
      <p class="section-lead"><?php esc_html_e( 'Answer a few questions and we\'ll reply within 24–48 hours with a scope, a timeline and a fixed price.', 'zenterra' ); ?></p>
      <ul class="contact-points">
        <li><span class="muted"><?php esc_html_e( 'Email', 'zenterra' ); ?></span><a href="mailto:<?php echo esc_attr( antispambot( $contact_email ) ); ?>"><?php echo esc_html( antispambot( $contact_email ) ); ?></a></li>
        <li><span class="muted">Telegram</span><a href="<?php echo esc_url( 'https://t.me/' . ZENTERRA_TELEGRAM ); ?>" target="_blank" rel="noopener">@<?php echo esc_html( ZENTERRA_TELEGRAM ); ?></a></li>
        <li><span class="muted">LinkedIn</span><a href="<?php echo esc_url( ZENTERRA_LINKEDIN ); ?>" target="_blank" rel="noopener">Zenterra IT</a></li>
        <li><span class="muted"><?php esc_html_e( 'Response', 'zenterra' ); ?></span><?php esc_html_e( 'Within 24–48 hours', 'zenterra' ); ?></li>
        <li><span class="muted">NDA</span><?php esc_html_e( 'Available on request', 'zenterra' ); ?></li>
      </ul>
      <div class="call-cta">
        <p class="muted"><?php esc_html_e( 'Prefer to talk first? Pick a time that suits you.', 'zenterra' ); ?></p>
        <a href="<?php echo esc_url( zenterra_call_url() ); ?>" class="btn btn-ghost" target="_blank" rel="noopener"><svg class="btn-icon" viewBox="0 0 24 24" aria-hidden="true"><rect x="3.5" y="5" width="17" height="15" rx="2.5"/><path d="M3.5 10h17M8 3v4M16 3v4"/></svg><?php esc_html_e( 'Book a free 30-min call', 'zenterra' ); ?></a>
      </div>
    </div>

    <form class="card form" id="contact-form" method="post" action="<?php echo esc_url( admin_url( 'admin-post.php' ) ); ?>" novalidate>
      <input type="hidden" name="action" value="zenterra_contact">
      <input type="hidden" name="came" value="">
      <input type="hidden" name="lang" value="<?php echo esc_attr( zenterra_lang() ); ?>">
      <div class="hp" aria-hidden="true">
        <input name="website" type="text" tabindex="-1" autocomplete="off" aria-hidden="true">
      </div>
      <div class="field-row">
        <label><?php esc_html_e( 'Name', 'zenterra' ); ?><input name="name" type="text" autocomplete="name" required></label>
        <label><?php esc_html_e( 'Email', 'zenterra' ); ?><input name="email" type="email" autocomplete="email" required></label>
      </div>
      <label><?php esc_html_e( 'What do you need?', 'zenterra' ); ?>
        <select name="topic">
          <?php foreach ( zenterra_contact_topics() as $topic ) : ?>
            <option value="<?php echo esc_attr( $topic ); ?>"<?php selected( $topic, $selected_topic ); ?>><?php echo esc_html( __( $topic, 'zenterra' ) ); // phpcs:ignore WordPress.WP.I18n ?></option>
          <?php endforeach; ?>
        </select>
      </label>
      <label><?php esc_html_e( 'About your business and goal', 'zenterra' ); ?>
        <textarea name="goal" rows="3" placeholder="<?php esc_attr_e( 'Who is it for, and what should happen because of it: leads, sales, trust?', 'zenterra' ); ?>" required></textarea>
      </label>
      <label><?php esc_html_e( 'Sites you like', 'zenterra' ); ?> <span class="opt"><?php esc_html_e( '(optional)', 'zenterra' ); ?></span>
        <input name="examples" type="text" placeholder="<?php esc_attr_e( 'Links and what you like about them', 'zenterra' ); ?>">
      </label>
      <div class="field-row">
        <label><?php esc_html_e( 'Budget', 'zenterra' ); ?>
          <select name="budget">
            <?php foreach ( zenterra_contact_budgets( zenterra_lang() ) as $i => $budget ) : ?>
              <option value="<?php echo esc_attr( $budget ); ?>"<?php selected( $i, 1 ); ?>><?php echo esc_html( $budget ); ?></option>
            <?php endforeach; ?>
          </select>
        </label>
        <label><?php esc_html_e( 'Deadline', 'zenterra' ); ?> <span class="opt"><?php esc_html_e( '(optional)', 'zenterra' ); ?></span>
          <input name="deadline" type="text" placeholder="<?php esc_attr_e( 'e.g. end of November', 'zenterra' ); ?>">
        </label>
      </div>
      <button type="submit" class="btn btn-primary btn-block"><?php esc_html_e( 'Send request', 'zenterra' ); ?></button>
      <p class="form-note small<?php echo esc_attr( $status_class ); ?>" id="form-note" role="status" aria-live="polite"><?php echo esc_html( $status_text ); ?></p>
      <p class="form-consent small muted"><?php
        /* translators: %s: link to the privacy policy */
        printf( esc_html__( 'By sending this form, you agree to %s. We reply within 24–48 hours.', 'zenterra' ), '<a href="' . esc_url( zenterra_privacy_url() ) . '">' . esc_html__( 'our Privacy Policy', 'zenterra' ) . '</a>' );
      ?></p>
    </form>
  </div>
</section>
