import { mount, open, type MountHandle, type OpenHandle } from './overlay.js';
import type { EmbedMode, PortalTargetOptions } from './url.js';

const OBSERVED_ATTRS = [
	'workspace',
	'request',
	'url',
	'base-url',
	'mode',
	'label',
	'accent',
	'variant',
	'prefill-name',
	'prefill-phone',
	'min-height'
] as const;

const VALID_MODES = new Set<EmbedMode>(['modal', 'drawer', 'inline', 'popup']);

function resolveMode(raw: string | null): EmbedMode {
	const value = (raw ?? 'modal').trim().toLowerCase() as EmbedMode;
	return VALID_MODES.has(value) ? value : 'modal';
}

const BaseElement =
	typeof HTMLElement !== 'undefined' ? HTMLElement : (class {} as unknown as typeof HTMLElement);

export class SetorPortalElement extends BaseElement {
	static get observedAttributes(): readonly string[] {
		return OBSERVED_ATTRS;
	}

	private shadow: ShadowRoot | null = null;
	private mountHandle: MountHandle | null = null;
	private openHandle: OpenHandle | null = null;

	constructor() {
		super();
		if (typeof this.attachShadow === 'function') {
			this.shadow = this.attachShadow({ mode: 'open' });
		}
	}

	connectedCallback(): void {
		this.render();
	}

	disconnectedCallback(): void {
		this.cleanup();
	}

	attributeChangedCallback(): void {
		if (this.isConnected) {
			this.render();
		}
	}

	private getTargetOptions(): PortalTargetOptions {
		const workspace = this.getAttribute('workspace') ?? undefined;
		const request = this.getAttribute('request') ?? undefined;
		const url = this.getAttribute('url') ?? undefined;
		const baseUrl = this.getAttribute('base-url') ?? undefined;
		const name = this.getAttribute('prefill-name') ?? undefined;
		const phone = this.getAttribute('prefill-phone') ?? undefined;

		return {
			workspace,
			request,
			url,
			baseUrl,
			prefill: name || phone ? { name, phone } : undefined
		};
	}

	private emit(name: string, detail?: unknown): void {
		this.dispatchEvent(
			new CustomEvent(name, {
				detail,
				bubbles: true,
				composed: true
			})
		);
	}

	private cleanup(): void {
		this.mountHandle?.destroy();
		this.mountHandle = null;
		this.openHandle?.destroy();
		this.openHandle = null;
	}

	private render(): void {
		if (!this.shadow) return;
		this.cleanup();

		const mode = resolveMode(this.getAttribute('mode'));
		const accent = this.getAttribute('accent')?.trim() || '#1F4E5F';
		const label = this.getAttribute('label')?.trim() || 'Setor Berkas';
		const variant = this.getAttribute('variant')?.trim().toLowerCase() === 'outline' ? 'outline' : 'solid';
		const minHeight = Number(this.getAttribute('min-height') ?? 480) || 480;
		const options = this.getTargetOptions();

		const style = document.createElement('style');
		style.textContent = `
:host {
	display: inline-block;
	font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
:host([mode="inline"]) {
	display: block;
	width: 100%;
}
.setor-trigger {
	appearance: none;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 8px;
	padding: 10px 18px;
	border-radius: 8px;
	border: 1.5px solid ${accent};
	background: ${variant === 'outline' ? '#ffffff' : accent};
	color: ${variant === 'outline' ? accent : '#ffffff'};
	font-family: inherit;
	font-size: 14px;
	font-weight: 600;
	line-height: 1.25;
	cursor: pointer;
	transition: opacity 0.15s ease, transform 0.1s ease;
}
.setor-trigger:hover {
	opacity: 0.92;
}
.setor-trigger:active {
	transform: translateY(1px);
}
.setor-trigger:focus-visible {
	outline: 3px solid ${accent};
	outline-offset: 2px;
}
.setor-inline-wrap {
	width: 100%;
}
.setor-error {
	margin: 0;
	padding: 10px 12px;
	border-radius: 6px;
	border: 1px solid #d59a9a;
	background: #fdf2f2;
	color: #8e1f1f;
	font-size: 13px;
}
`;

		const hasTarget = Boolean(options.url || (options.workspace && options.request));
		if (!hasTarget) {
			const err = document.createElement('p');
			err.className = 'setor-error';
			err.textContent = 'Setor.id embed: set `url` or both `workspace` and `request`.';
			this.shadow.replaceChildren(style, err);
			return;
		}

		const callbacks = {
			onReady: (detail: unknown) => this.emit('setor-ready', detail),
			onJoin: (detail: unknown) => this.emit('setor-join', detail),
			onUpload: (detail: unknown) => this.emit('setor-upload', detail),
			onComplete: (detail: unknown) => this.emit('setor-complete', detail),
			onClose: () => {
				this.openHandle = null;
				this.emit('setor-close');
			}
		};

		if (mode === 'inline') {
			const wrap = document.createElement('div');
			wrap.className = 'setor-inline-wrap';
			this.shadow.replaceChildren(style, wrap);
			try {
				this.mountHandle = mount(wrap, {
					...options,
					minHeight,
					title: label,
					...callbacks
				});
			} catch (error) {
				const err = document.createElement('p');
				err.className = 'setor-error';
				err.textContent = error instanceof Error ? error.message : 'Unable to load Setor.id portal.';
				this.shadow.replaceChildren(style, err);
			}
			return;
		}

		const button = document.createElement('button');
		button.type = 'button';
		button.className = 'setor-trigger';
		button.textContent = label;
		button.addEventListener('click', () => {
			this.openHandle?.close();
			this.openHandle = open({
				...options,
				mode,
				accent,
				title: label,
				...callbacks
			});
		});

		this.shadow.replaceChildren(style, button);
	}
}

export function defineSetorPortalElement(tagName = 'setor-portal'): void {
	if (typeof customElements !== 'undefined' && !customElements.get(tagName)) {
		customElements.define(tagName, SetorPortalElement);
	}
}
