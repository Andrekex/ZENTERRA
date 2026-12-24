<?php
/**
 * zenterra-sitemap.xml inside Rank Math's sitemap index. Loaded only when Rank Math asks.
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

class Zenterra_Rank_Math_Sitemap implements \RankMath\Sitemap\Providers\Provider {

	public function handles_type( $type ) {
		return 'zenterra' === $type;
	}

	public function get_index_links( $max_entries ) {
		return array(
			array(
				'loc'     => \RankMath\Sitemap\Router::get_base_url( 'zenterra-sitemap.xml' ),
				'lastmod' => $this->modified(),
			),
		);
	}

	public function get_sitemap_links( $type, $max_entries, $current_page ) {
		return array_map( function ( $url ) {
			return array( 'loc' => $url, 'mod' => $this->modified() );
		}, zenterra_all_urls() );
	}

	// The pages change when the theme is deployed.
	private function modified() {
		return gmdate( 'Y-m-d H:i:s', filemtime( get_template_directory() . '/style.css' ) );
	}
}
