=== Setor.id Embed ===
Contributors: setorid
Tags: file upload, client portal, woocommerce, embed, google drive
Requires at least: 5.8
Tested up to: 6.7
Requires PHP: 7.4
Stable tag: 0.1.0
License: MIT
License URI: https://opensource.org/licenses/MIT

Embed Setor.id file-collection portals anywhere on WordPress or automatically inside WooCommerce order pages.

== Description ==

Setor.id Embed adds a `[setor_portal]` shortcode and optional WooCommerce integration so clients can upload full-quality documents and print files without logging in or compressing files through chat apps. Files sync cleanly to Google Drive via your Setor.id workspace.

Features:
* Display modes: `modal`, `drawer`, `inline`, and `popup`
* Prefill customer name and WhatsApp number from WooCommerce orders
* Zero CSS conflicts (powered by the `<setor-portal>` Web Component)
* Settings page under **Settings → Setor.id Embed**

== Installation ==

1. Zip the `setor-embed` folder and upload it via **Plugins → Add New → Upload Plugin** in WordPress.
2. Activate the plugin.
3. Configure your default workspace and request slug under **Settings → Setor.id Embed**.
4. Use `[setor_portal]` on any page or post, or enable the WooCommerce toggle.

== Changelog ==

= 0.1.0 =
* Initial release with `[setor_portal]` shortcode, settings page, and WooCommerce order hooks.
