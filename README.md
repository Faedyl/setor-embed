# `@setor-id/embed`

Zero-dependency Web Component and JavaScript SDK for embedding [Setor.id](https://setor.id) client file-collection portals on any website, landing page, or WordPress/WooCommerce store.

Files uploaded through an embedded portal stay uncompressed and sync automatically to Google Drive in your Setor.id workspace — no client login required.

## UI Preview

Real-world integration example on a digital printing & packaging order confirmation page (**Karya Cetak Nusantara**):

### Modal mode on an order confirmation page
![Setor.id Embed modal preview on printing store order page](./docs/screenshots/modal-preview.png)

### Drawer mode sliding over the order page
![Setor.id Embed drawer preview on printing store order page](./docs/screenshots/drawer-preview.png)

### Inline portal embedded directly inside the order page
![Setor.id Embed inline portal on printing store order page](./docs/screenshots/inline-preview.png)

## Quickstart (CDN, zero build)

```html
<script type="module" src="https://cdn.jsdelivr.net/npm/@setor-id/embed@latest"></script>

<setor-portal
  workspace="nusa-kreatif"
  request="order-cetak-april"
  mode="modal"
  label="Setor File Cetak"
  accent="#1F4E5F"
></setor-portal>
```

Or use the classic global script:

```html
<script src="https://cdn.jsdelivr.net/npm/@setor-id/embed@latest/dist/index.global.js"></script>
```

## Install via npm

```bash
npm install @setor-id/embed
```

```ts
import SetorEmbed from '@setor-id/embed';

const handle = SetorEmbed.open({
  workspace: 'nusa-kreatif',
  request: 'order-cetak-april',
  mode: 'drawer',
  prefill: { name: 'Budi Santoso', phone: '08123456789' },
  onReady: (event) => console.log('Portal ready', event),
  onJoin: ({ personalUrl }) => console.log('Joined intake', personalUrl),
  onUpload: ({ itemName, fileName }) => console.log('Uploaded', itemName, fileName),
  onComplete: ({ totalFiles }) => console.log('Completed', totalFiles)
});

// Close programmatically if needed
handle.close();
```

## Display Modes

| Mode | Behavior |
| --- | --- |
| `modal` | Button trigger that opens a centered accessible dialog (default). |
| `drawer` | Button trigger that opens a right-hand slide-over panel. |
| `inline` | Renders the portal directly inside the page container and auto-resizes height. |
| `popup` | Opens the portal in a standalone popup window (recommended if a portal requires a PIN and third-party cookies are restricted). |

## `<setor-portal>` Attributes

| Attribute | Description | Default |
| --- | --- | --- |
| `workspace` | Workspace slug (required unless `url` is provided) | — |
| `request` | Request or mass-intake slug (required unless `url` is provided) | — |
| `url` | Full Setor.id portal URL (alternative to `workspace` + `request`) | — |
| `base-url` | Override base origin (e.g. `http://localhost:5173` for local testing) | `https://setor.id` |
| `mode` | `modal`, `drawer`, `inline`, or `popup` | `modal` |
| `label` | Trigger button label (and accessible frame title) | `Setor Berkas` |
| `accent` | Button / focus accent hex color | `#1F4E5F` |
| `variant` | `solid` or `outline` (trigger modes only) | `solid` |
| `prefill-name` | Prefill participant name on mass-intake portals | — |
| `prefill-phone` | Prefill WhatsApp/phone number on mass-intake portals | — |
| `min-height` | Minimum height in pixels for `inline` mode | `480` |

## Events

`<setor-portal>` dispatches bubbling, composed `CustomEvent`s:

- `setor-ready` — portal loaded (`{ locked, kind, status, hasPin, progress }`)
- `setor-join` — participant registered in a mass-intake portal (`{ personalUrl }`)
- `setor-upload` — a file finished uploading (`{ itemId, itemName, fileName, size }`)
- `setor-complete` — all required checklist items uploaded (`{ status, totalFiles, progress }`)
- `setor-close` — modal, drawer, or popup closed

## Inline Mount API

```ts
import { mount } from '@setor-id/embed';

const instance = mount('#upload-container', {
  workspace: 'nusa-kreatif',
  request: 'pendaftaran-umrah',
  minHeight: 520,
  prefill: { name: 'Siti Aminah', phone: '081234567890' }
});

// Cleanup on unmount
instance.destroy();
```

## WordPress & WooCommerce Plugin

The WordPress plugin lives in [`packages/wordpress/setor-embed`](./packages/wordpress/setor-embed):

1. Zip `packages/wordpress/setor-embed` and install it under **Plugins → Add New → Upload Plugin**.
2. Set your default workspace/request under **Settings → Setor.id Embed**.
3. Place the shortcode anywhere:
   ```text
   [setor_portal workspace="nusa-kreatif" request="order-cetak" mode="modal" label="Upload File Cetak"]
   ```
4. Optional: enable the WooCommerce integration to automatically render a prefilled upload button on **Order Received** and **My Account → Orders**.

## Live Storefront Demo

Run `npm run build` and open [`demo/index.html`](./demo/index.html) to explore a realistic digital printing & packaging order confirmation page (**Karya Cetak Nusantara**) using `<setor-portal>` in `modal`, `drawer`, and `inline` modes—plus live `setor-upload` / `setor-complete` listeners that update the order's file status badge.

For local testing against a local Setor.id instance, pass optional query parameters:

```text
demo/index.html?baseUrl=http://localhost:5173&workspace=nusa-kreatif&request=rebrand-2026
```

## Security & Privacy

- All `postMessage` events are strictly verified against the resolved portal origin (`event.origin === allowedOrigin`) and iframe `event.source`.
- Only Setor.id portal URLs opened with `?embed=1` permit framing (`Content-Security-Policy: frame-ancestors *`); dashboards, login pages, and APIs always stay protected with `X-Frame-Options: DENY`.
- For PIN-protected portals on browsers that block cross-site cookies inside iframes, the embed header always provides a **Buka di tab baru ↗** link, and `mode="popup"` is available.

## Development

```bash
npm install
npm run typecheck
npm run build
npm test
```

## License

MIT © 2026 Faedyl
