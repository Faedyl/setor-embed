import {
	parseEmbedMessage,
	type SetorCompleteEvent,
	type SetorEmbedEvent,
	type SetorJoinEvent,
	type SetorReadyEvent,
	type SetorResizeEvent,
	type SetorUploadEvent
} from './events.js';
import { buildPortalUrl, resolveAllowedOrigin, type EmbedMode, type PortalTargetOptions } from './url.js';

export interface EmbedCallbacks {
	onReady?: (event: SetorReadyEvent) => void;
	onResize?: (event: SetorResizeEvent) => void;
	onJoin?: (event: SetorJoinEvent) => void;
	onUpload?: (event: SetorUploadEvent) => void;
	onComplete?: (event: SetorCompleteEvent) => void;
	onClose?: () => void;
}

export interface OpenOptions extends PortalTargetOptions, EmbedCallbacks {
	mode?: EmbedMode;
	title?: string;
	accent?: string;
}

export interface MountOptions extends PortalTargetOptions, EmbedCallbacks {
	minHeight?: number;
	title?: string;
}

export interface OpenHandle {
	iframe: HTMLIFrameElement | null;
	popup: Window | null;
	close: () => void;
	destroy: () => void;
}

export interface MountHandle {
	iframe: HTMLIFrameElement;
	destroy: () => void;
}

const DEFAULT_ACCENT = '#1F4E5F';
const STYLE_ID = 'setor-embed-overlay-styles';
const activeClosers = new Set<() => void>();

function ensureOverlayStyles(): void {
	if (typeof document === 'undefined' || document.getElementById(STYLE_ID)) return;
	const style = document.createElement('style');
	style.id = STYLE_ID;
	style.textContent = `
.setor-embed-backdrop {
	position: fixed;
	inset: 0;
	z-index: 2147483000;
	background: rgba(17, 22, 19, 0.56);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 16px;
	box-sizing: border-box;
	font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
.setor-embed-backdrop--drawer {
	justify-content: flex-end;
	align-items: stretch;
	padding: 0;
}
.setor-embed-dialog {
	position: relative;
	width: 100%;
	max-width: 720px;
	height: min(88vh, 780px);
	background: #ffffff;
	border-radius: 12px;
	box-shadow: 0 24px 64px rgba(0, 0, 0, 0.24);
	display: flex;
	flex-direction: column;
	overflow: hidden;
	box-sizing: border-box;
}
.setor-embed-dialog--drawer {
	max-width: 540px;
	height: 100vh;
	border-radius: 0;
}
.setor-embed-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	padding: 10px 14px;
	border-bottom: 1px solid #e2e5e3;
	background: #f8f9f8;
	flex-shrink: 0;
}
.setor-embed-bar-title {
	font-size: 13px;
	font-weight: 600;
	color: #141715;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}
.setor-embed-bar-actions {
	display: flex;
	align-items: center;
	gap: 10px;
	flex-shrink: 0;
}
.setor-embed-ext-link {
	font-size: 12.5px;
	font-weight: 500;
	color: var(--setor-accent, ${DEFAULT_ACCENT});
	text-decoration: none;
}
.setor-embed-ext-link:hover {
	text-decoration: underline;
}
.setor-embed-close {
	width: 30px;
	height: 30px;
	border: 1px solid #cfd4d1;
	background: #ffffff;
	color: #141715;
	border-radius: 6px;
	font-size: 18px;
	line-height: 1;
	cursor: pointer;
	display: inline-flex;
	align-items: center;
	justify-content: center;
}
.setor-embed-close:hover {
	background: #f0f2f1;
}
.setor-embed-close:focus-visible {
	outline: 2px solid var(--setor-accent, ${DEFAULT_ACCENT});
	outline-offset: 2px;
}
.setor-embed-frame-wrap {
	position: relative;
	flex: 1 1 auto;
	background: #ffffff;
}
.setor-embed-loading {
	position: absolute;
	inset: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 14px;
	color: #535855;
	background: #ffffff;
	pointer-events: none;
}
.setor-embed-iframe {
	display: block;
	width: 100%;
	height: 100%;
	border: 0;
	background: #ffffff;
}
`;
	document.head.appendChild(style);
}

function dispatchCallback(msg: SetorEmbedEvent, callbacks: EmbedCallbacks): void {
	switch (msg.type) {
		case 'setor:ready':
			callbacks.onReady?.(msg);
			break;
		case 'setor:resize':
			callbacks.onResize?.(msg);
			break;
		case 'setor:join':
			callbacks.onJoin?.(msg);
			break;
		case 'setor:upload':
			callbacks.onUpload?.(msg);
			break;
		case 'setor:complete':
			callbacks.onComplete?.(msg);
			break;
	}
}

function createIframe(src: string, title: string): HTMLIFrameElement {
	const iframe = document.createElement('iframe');
	iframe.src = src;
	iframe.title = title;
	iframe.className = 'setor-embed-iframe';
	iframe.allow = 'clipboard-write';
	iframe.loading = 'eager';
	return iframe;
}

export function closeAll(): void {
	for (const close of Array.from(activeClosers)) {
		close();
	}
}

export function open(options: OpenOptions): OpenHandle {
	const mode: EmbedMode = options.mode ?? 'modal';
	const portalUrl = buildPortalUrl({ ...options, mode });
	const directUrl = buildPortalUrl({ ...options, mode: 'popup' });
	const allowedOrigin = resolveAllowedOrigin(options);
	const title = options.title ?? 'Portal Setor.id';

	if (mode === 'popup') {
		const width = 680;
		const height = 780;
		const left = Math.max(0, Math.round(window.screenX + (window.outerWidth - width) / 2));
		const top = Math.max(0, Math.round(window.screenY + (window.outerHeight - height) / 2));
		const popup = window.open(
			portalUrl,
			'setor_portal_popup',
			`popup=yes,width=${width},height=${height},left=${left},top=${top},noopener=yes`
		);
		const close = () => {
			if (popup && !popup.closed) popup.close();
			options.onClose?.();
		};
		return { iframe: null, popup, close, destroy: close };
	}

	if (mode === 'inline') {
		throw new Error('Use SetorEmbed.mount(target, options) for inline mode.');
	}

	ensureOverlayStyles();

	const prevOverflow = document.body.style.overflow;
	const prevActive = document.activeElement as HTMLElement | null;

	const backdrop = document.createElement('div');
	backdrop.className = `setor-embed-backdrop${mode === 'drawer' ? ' setor-embed-backdrop--drawer' : ''}`;
	backdrop.style.setProperty('--setor-accent', options.accent || DEFAULT_ACCENT);

	const dialog = document.createElement('div');
	dialog.className = `setor-embed-dialog${mode === 'drawer' ? ' setor-embed-dialog--drawer' : ''}`;
	dialog.setAttribute('role', 'dialog');
	dialog.setAttribute('aria-modal', 'true');
	dialog.setAttribute('aria-label', title);

	const bar = document.createElement('div');
	bar.className = 'setor-embed-bar';

	const barTitle = document.createElement('span');
	barTitle.className = 'setor-embed-bar-title';
	barTitle.textContent = title;

	const barActions = document.createElement('div');
	barActions.className = 'setor-embed-bar-actions';

	const extLink = document.createElement('a');
	extLink.className = 'setor-embed-ext-link';
	extLink.href = directUrl;
	extLink.target = '_blank';
	extLink.rel = 'noopener';
	extLink.textContent = 'Buka di tab baru ↗';

	const closeBtn = document.createElement('button');
	closeBtn.type = 'button';
	closeBtn.className = 'setor-embed-close';
	closeBtn.setAttribute('aria-label', 'Tutup portal');
	closeBtn.textContent = '×';

	barActions.append(extLink, closeBtn);
	bar.append(barTitle, barActions);

	const frameWrap = document.createElement('div');
	frameWrap.className = 'setor-embed-frame-wrap';

	const loading = document.createElement('div');
	loading.className = 'setor-embed-loading';
	loading.textContent = 'Memuat portal Setor.id…';

	const iframe = createIframe(portalUrl, title);
	iframe.addEventListener('load', () => {
		loading.remove();
	});

	frameWrap.append(loading, iframe);
	dialog.append(bar, frameWrap);
	backdrop.appendChild(dialog);
	document.body.appendChild(backdrop);
	document.body.style.overflow = 'hidden';

	let closed = false;
	const onMessage = (event: MessageEvent) => {
		if (iframe.contentWindow && event.source !== iframe.contentWindow) return;
		const parsed = parseEmbedMessage(event, allowedOrigin);
		if (!parsed) return;
		if (parsed.type === 'setor:ready') {
			loading.remove();
		}
		dispatchCallback(parsed, options);
	};

	const onKeydown = (event: KeyboardEvent) => {
		if (event.key === 'Escape') {
			close();
		}
	};

	const onBackdropClick = (event: MouseEvent) => {
		if (event.target === backdrop) {
			close();
		}
	};

	const close = () => {
		if (closed) return;
		closed = true;
		activeClosers.delete(close);
		window.removeEventListener('message', onMessage);
		window.removeEventListener('keydown', onKeydown);
		backdrop.removeEventListener('click', onBackdropClick);
		closeBtn.removeEventListener('click', close);
		backdrop.remove();
		document.body.style.overflow = prevOverflow;
		prevActive?.focus?.();
		options.onClose?.();
	};

	activeClosers.add(close);
	window.addEventListener('message', onMessage);
	window.addEventListener('keydown', onKeydown);
	backdrop.addEventListener('click', onBackdropClick);
	closeBtn.addEventListener('click', close);
	closeBtn.focus();

	return {
		iframe,
		popup: null,
		close,
		destroy: close
	};
}

export function mount(target: HTMLElement | string, options: MountOptions): MountHandle {
	const container =
		typeof target === 'string' ? document.querySelector<HTMLElement>(target) : target;
	if (!container) {
		throw new Error('SetorEmbed.mount target element was not found.');
	}

	const portalUrl = buildPortalUrl({ ...options, mode: 'inline' });
	const allowedOrigin = resolveAllowedOrigin(options);
	const minHeight = Math.max(240, Math.round(options.minHeight ?? 480));
	const title = options.title ?? 'Portal Setor.id';

	const iframe = createIframe(portalUrl, title);
	iframe.style.width = '100%';
	iframe.style.minHeight = `${minHeight}px`;
	iframe.style.height = `${minHeight}px`;
	iframe.style.border = '0';
	iframe.style.display = 'block';
	iframe.style.borderRadius = '8px';

	const onMessage = (event: MessageEvent) => {
		if (iframe.contentWindow && event.source !== iframe.contentWindow) return;
		const parsed = parseEmbedMessage(event, allowedOrigin);
		if (!parsed) return;
		if (parsed.type === 'setor:resize') {
			const nextHeight = Math.max(minHeight, Math.min(4000, parsed.height));
			iframe.style.height = `${nextHeight}px`;
		}
		dispatchCallback(parsed, options);
	};

	window.addEventListener('message', onMessage);
	container.replaceChildren(iframe);

	const destroy = () => {
		window.removeEventListener('message', onMessage);
		iframe.remove();
	};

	return { iframe, destroy };
}
