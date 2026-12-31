<?php
/**
 * Plugin Name: Setor.id Embed
 * Plugin URI: https://github.com/Faedyl/setor-embed
 * Description: Embed Setor.id file-collection portals anywhere on WordPress via shortcode [setor_portal] or automatically on WooCommerce order pages.
 * Version: 0.1.0
 * Author: Setor.id
 * Author URI: https://setor.id
 * License: MIT
 * License URI: https://opensource.org/licenses/MIT
 * Text Domain: setor-embed
 */

if ( ! defined( 'ABSPATH' ) ) {
	exit;
}

define( 'SETOR_EMBED_VERSION', '0.1.0' );
define( 'SETOR_EMBED_CDN_URL', 'https://cdn.jsdelivr.net/npm/@setor-id/embed@0.1.0/dist/index.global.js' );

/**
 * Default plugin settings.
 */
function setor_embed_default_options(): array {
	return array(
		'base_url'         => 'https://setor.id',
		'workspace'        => '',
		'request'          => '',
		'mode'             => 'modal',
		'label'            => 'Setor File Pesanan',
		'accent'           => '#1F4E5F',
		'variant'          => 'solid',
		'woo_enabled'      => '0',
		'woo_show_account' => '1',
	);
}

/**
 * Merged plugin options.
 */
function setor_embed_get_options(): array {
	$saved = get_option( 'setor_embed_options', array() );
	if ( ! is_array( $saved ) ) {
		$saved = array();
	}
	return wp_parse_args( $saved, setor_embed_default_options() );
}

/**
 * Register the embed script lazily; enqueue only when shortcode or WooCommerce hook renders.
 */
function setor_embed_register_script(): void {
	$script_url = apply_filters(
		'setor_embed_script_url',
		SETOR_EMBED_CDN_URL
	);

	wp_register_script(
		'setor-embed',
		$script_url,
		array(),
		SETOR_EMBED_VERSION,
		true
	);
}
add_action( 'wp_enqueue_scripts', 'setor_embed_register_script' );

/**
 * Sanitize mode value.
 */
function setor_embed_sanitize_mode( string $mode ): string {
	$mode = strtolower( trim( $mode ) );
	return in_array( $mode, array( 'modal', 'drawer', 'inline', 'popup' ), true ) ? $mode : 'modal';
}

/**
 * Sanitize variant value.
 */
function setor_embed_sanitize_variant( string $variant ): string {
	$variant = strtolower( trim( $variant ) );
	return $variant === 'outline' ? 'outline' : 'solid';
}

/**
 * Render <setor-portal> markup with strict attribute escaping.
 */
function setor_embed_render_element( array $args ): string {
	wp_enqueue_script( 'setor-embed' );

	$attrs = array();

	$url = trim( (string) ( $args['url'] ?? '' ) );
	if ( $url !== '' ) {
		$attrs['url'] = esc_url( $url );
	} else {
		$workspace = sanitize_title( (string) ( $args['workspace'] ?? '' ) );
		$request   = sanitize_title( (string) ( $args['request'] ?? '' ) );
		if ( $workspace === '' || $request === '' ) {
			return '<!-- Setor.id Embed: configure workspace and request slugs -->';
		}
		$attrs['workspace'] = $workspace;
		$attrs['request']   = $request;

		$base_url = trim( (string) ( $args['base_url'] ?? 'https://setor.id' ) );
		if ( $base_url !== '' && rtrim( $base_url, '/' ) !== 'https://setor.id' ) {
			$attrs['base-url'] = esc_url( rtrim( $base_url, '/' ) );
		}
	}

	$mode = setor_embed_sanitize_mode( (string) ( $args['mode'] ?? 'modal' ) );
	$attrs['mode'] = $mode;

	if ( $mode !== 'inline' ) {
		$label = trim( (string) ( $args['label'] ?? 'Setor Berkas' ) );
		$attrs['label'] = $label !== '' ? $label : 'Setor Berkas';
		$attrs['variant'] = setor_embed_sanitize_variant( (string) ( $args['variant'] ?? 'solid' ) );
	}

	$accent = sanitize_hex_color( (string) ( $args['accent'] ?? '#1F4E5F' ) );
	$attrs['accent'] = $accent ? $accent : '#1F4E5F';

	$prefill_name  = trim( (string) ( $args['prefill_name'] ?? '' ) );
	$prefill_phone = trim( (string) ( $args['prefill_phone'] ?? '' ) );
	if ( $prefill_name !== '' ) {
		$attrs['prefill-name'] = mb_substr( $prefill_name, 0, 120 );
	}
	if ( $prefill_phone !== '' ) {
		$attrs['prefill-phone'] = mb_substr( $prefill_phone, 0, 40 );
	}

	$parts = array();
	foreach ( $attrs as $key => $val ) {
		$parts[] = sprintf( '%s="%s"', esc_attr( $key ), esc_attr( (string) $val ) );
	}

	return sprintf( '<setor-portal %s></setor-portal>', implode( ' ', $parts ) );
}

/**
 * Shortcode: [setor_portal workspace="..." request="..." mode="modal" label="Setor Berkas"]
 */
function setor_embed_shortcode( $atts ): string {
	$options = setor_embed_get_options();
	$merged  = shortcode_atts(
		array(
			'url'           => '',
			'base_url'      => $options['base_url'],
			'workspace'     => $options['workspace'],
			'request'       => $options['request'],
			'mode'          => $options['mode'],
			'label'         => $options['label'],
			'accent'        => $options['accent'],
			'variant'       => $options['variant'],
			'prefill_name'  => '',
			'prefill_phone' => '',
		),
		$atts,
		'setor_portal'
	);

	return setor_embed_render_element( $merged );
}
add_shortcode( 'setor_portal', 'setor_embed_shortcode' );

/**
 * Render Setor.id upload button on WooCommerce order confirmation / details pages.
 *
 * @param int|\WC_Order $order_or_id Order ID or WC_Order instance.
 */
function setor_embed_render_woo_button( $order_or_id ): void {
	$options = setor_embed_get_options();
	if ( ( $options['woo_enabled'] ?? '0' ) !== '1' ) {
		return;
	}
	if ( empty( $options['workspace'] ) || empty( $options['request'] ) ) {
		return;
	}
	if ( ! function_exists( 'wc_get_order' ) ) {
		return;
	}

	$order = is_object( $order_or_id ) ? $order_or_id : wc_get_order( $order_or_id );
	if ( ! $order ) {
		return;
	}

	$full_name = trim( $order->get_billing_first_name() . ' ' . $order->get_billing_last_name() );
	$phone     = trim( (string) $order->get_billing_phone() );

	echo '<section class="setor-woo-upload" style="margin: 24px 0; padding: 18px 20px; border: 1px solid #e2e5e3; border-radius: 10px; background: #fafbfa;">';
	echo '<h2 style="margin: 0 0 6px; font-size: 18px;">Unggah Berkas Pesanan</h2>';
	echo '<p style="margin: 0 0 14px; font-size: 14px; color: #4f5551;">';
	echo esc_html( sprintf( 'Pesanan #%s — unggah dokumen/file desain utuh tanpa kompresi langsung ke portal kami.', $order->get_order_number() ) );
	echo '</p>';
	// phpcs:ignore WordPress.Security.EscapeOutput.OutputNotEscaped -- escaped in setor_embed_render_element().
	echo setor_embed_render_element(
		array(
			'base_url'      => $options['base_url'],
			'workspace'     => $options['workspace'],
			'request'       => $options['request'],
			'mode'          => $options['mode'],
			'label'         => $options['label'],
			'accent'        => $options['accent'],
			'variant'       => $options['variant'],
			'prefill_name'  => $full_name,
			'prefill_phone' => $phone,
		)
	);
	echo '</section>';
}
add_action( 'woocommerce_thankyou', 'setor_embed_render_woo_button', 20 );

function setor_embed_render_woo_account_button( $order ): void {
	$options = setor_embed_get_options();
	if ( ( $options['woo_show_account'] ?? '1' ) !== '1' ) {
		return;
	}
	setor_embed_render_woo_button( $order );
}
add_action( 'woocommerce_order_details_after_order_table', 'setor_embed_render_woo_account_button', 20 );

/**
 * Settings page under Settings -> Setor.id Embed.
 */
function setor_embed_register_settings(): void {
	register_setting(
		'setor_embed_settings_group',
		'setor_embed_options',
		array( 'sanitize_callback' => 'setor_embed_sanitize_options' )
	);
}
add_action( 'admin_init', 'setor_embed_register_settings' );

function setor_embed_sanitize_options( $input ): array {
	$defaults = setor_embed_default_options();
	if ( ! is_array( $input ) ) {
		return $defaults;
	}
	$base_url = esc_url_raw( trim( (string) ( $input['base_url'] ?? $defaults['base_url'] ) ) );
	$accent   = sanitize_hex_color( (string) ( $input['accent'] ?? $defaults['accent'] ) );

	return array(
		'base_url'         => $base_url !== '' ? rtrim( $base_url, '/' ) : 'https://setor.id',
		'workspace'        => sanitize_title( (string) ( $input['workspace'] ?? '' ) ),
		'request'          => sanitize_title( (string) ( $input['request'] ?? '' ) ),
		'mode'             => setor_embed_sanitize_mode( (string) ( $input['mode'] ?? 'modal' ) ),
		'label'            => sanitize_text_field( (string) ( $input['label'] ?? $defaults['label'] ) ),
		'accent'           => $accent ? $accent : '#1F4E5F',
		'variant'          => setor_embed_sanitize_variant( (string) ( $input['variant'] ?? 'solid' ) ),
		'woo_enabled'      => ! empty( $input['woo_enabled'] ) ? '1' : '0',
		'woo_show_account' => ! empty( $input['woo_show_account'] ) ? '1' : '0',
	);
}

function setor_embed_add_admin_menu(): void {
	add_options_page(
		'Setor.id Embed',
		'Setor.id Embed',
		'manage_options',
		'setor-embed',
		'setor_embed_settings_page'
	);
}
add_action( 'admin_menu', 'setor_embed_add_admin_menu' );

function setor_embed_settings_page(): void {
	if ( ! current_user_can( 'manage_options' ) ) {
		return;
	}
	$options = setor_embed_get_options();
	?>
	<div class="wrap">
		<h1>Setor.id Embed</h1>
		<p>Konfigurasi default untuk shortcode <code>[setor_portal]</code> dan integrasi otomatis WooCommerce.</p>
		<form method="post" action="options.php">
			<?php settings_fields( 'setor_embed_settings_group' ); ?>
			<table class="form-table" role="presentation">
				<tr>
					<th scope="row"><label for="setor_workspace">Workspace Slug</label></th>
					<td><input id="setor_workspace" name="setor_embed_options[workspace]" type="text" class="regular-text" value="<?php echo esc_attr( $options['workspace'] ); ?>" placeholder="nusa-kreatif" /></td>
				</tr>
				<tr>
					<th scope="row"><label for="setor_request">Request / Intake Slug</label></th>
					<td><input id="setor_request" name="setor_embed_options[request]" type="text" class="regular-text" value="<?php echo esc_attr( $options['request'] ); ?>" placeholder="order-cetak-harian" /></td>
				</tr>
				<tr>
					<th scope="row"><label for="setor_mode">Mode Tampilan</label></th>
					<td>
						<select id="setor_mode" name="setor_embed_options[mode]">
							<?php foreach ( array( 'modal' => 'Modal', 'drawer' => 'Drawer', 'inline' => 'Inline', 'popup' => 'Popup' ) as $val => $lbl ) : ?>
								<option value="<?php echo esc_attr( $val ); ?>" <?php selected( $options['mode'], $val ); ?>><?php echo esc_html( $lbl ); ?></option>
							<?php endforeach; ?>
						</select>
					</td>
				</tr>
				<tr>
					<th scope="row"><label for="setor_label">Label Tombol</label></th>
					<td><input id="setor_label" name="setor_embed_options[label]" type="text" class="regular-text" value="<?php echo esc_attr( $options['label'] ); ?>" /></td>
				</tr>
				<tr>
					<th scope="row"><label for="setor_accent">Warna Aksen (Hex)</label></th>
					<td><input id="setor_accent" name="setor_embed_options[accent]" type="text" class="small-text" value="<?php echo esc_attr( $options['accent'] ); ?>" /></td>
				</tr>
				<tr>
					<th scope="row"><label for="setor_base_url">Base URL Setor.id</label></th>
					<td><input id="setor_base_url" name="setor_embed_options[base_url]" type="url" class="regular-text" value="<?php echo esc_attr( $options['base_url'] ); ?>" /></td>
				</tr>
				<tr>
					<th scope="row">Integrasi WooCommerce</th>
					<td>
						<label>
							<input type="checkbox" name="setor_embed_options[woo_enabled]" value="1" <?php checked( $options['woo_enabled'], '1' ); ?> />
							Tampilkan tombol setor file otomatis di halaman <strong>Order Received</strong> (prefill nama &amp; nomor telepon pelanggan).
						</label><br />
						<label>
							<input type="checkbox" name="setor_embed_options[woo_show_account]" value="1" <?php checked( $options['woo_show_account'], '1' ); ?> />
							Tampilkan juga di halaman detail pesanan (<strong>My Account → Orders</strong>).
						</label>
					</td>
				</tr>
			</table>
			<?php submit_button( 'Simpan Pengaturan' ); ?>
		</form>
		<hr />
		<h2>Contoh Shortcode</h2>
		<p><code>[setor_portal workspace="<?php echo esc_html( $options['workspace'] ?: 'nusa-kreatif' ); ?>" request="<?php echo esc_html( $options['request'] ?: 'order-cetak' ); ?>" mode="<?php echo esc_html( $options['mode'] ); ?>" label="<?php echo esc_html( $options['label'] ); ?>"]</code></p>
	</div>
	<?php
}
