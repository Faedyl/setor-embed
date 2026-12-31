export type EmbedMode = 'modal' | 'drawer' | 'inline' | 'popup';

export interface PrefillOptions {
	name?: string;
	phone?: string;
}

export interface PortalTargetOptions {
	workspace?: string;
	request?: string;
	url?: string;
	baseUrl?: string;
	mode?: EmbedMode;
	prefill?: PrefillOptions;
}

export const DEFAULT_BASE_URL = 'https://setor.id';

const SLUG_RE = /^[a-z0-9](?:[a-z0-9-]{0,118}[a-z0-9])?$/i;

function normalizeBaseUrl(raw?: string): string {
	const value = (raw ?? DEFAULT_BASE_URL).trim();
	let parsed: URL;
	try {
		parsed = new URL(value);
	} catch {
		throw new Error(`Invalid Setor.id baseUrl: "${value}".`);
	}
	if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
		throw new Error(`Unsupported protocol for baseUrl: "${parsed.protocol}".`);
	}
	return parsed.origin;
}

function validateSlug(value: string, label: string): string {
	const trimmed = value.trim();
	if (!SLUG_RE.test(trimmed)) {
		throw new Error(`Invalid Setor.id ${label} slug: "${value}".`);
	}
	return trimmed;
}

export function resolvePortalBase(options: PortalTargetOptions): URL {
	if (options.url && options.url.trim().length > 0) {
		let parsed: URL;
		try {
			parsed = new URL(options.url.trim());
		} catch {
			throw new Error(`Invalid Setor.id portal URL: "${options.url}".`);
		}
		if (parsed.protocol !== 'https:' && parsed.protocol !== 'http:') {
			throw new Error(`Unsupported protocol for portal URL: "${parsed.protocol}".`);
		}
		const segments = parsed.pathname.split('/').filter(Boolean);
		if (segments.length < 2) {
			throw new Error(`Setor.id portal URL must include workspace and request slugs: "${options.url}".`);
		}
		return parsed;
	}

	if (!options.workspace || !options.request) {
		throw new Error('Provide either `url` or both `workspace` and `request`.');
	}

	const baseOrigin = normalizeBaseUrl(options.baseUrl);
	const workspace = validateSlug(options.workspace, 'workspace');
	const request = validateSlug(options.request, 'request');
	return new URL(`/${encodeURIComponent(workspace)}/${encodeURIComponent(request)}`, baseOrigin);
}

export function buildPortalUrl(options: PortalTargetOptions): string {
	const parsed = resolvePortalBase(options);
	const mode = options.mode ?? 'modal';

	if (mode === 'popup') {
		parsed.searchParams.delete('embed');
	} else {
		parsed.searchParams.set('embed', '1');
	}

	const name = options.prefill?.name?.trim();
	const phone = options.prefill?.phone?.trim();
	if (name) {
		parsed.searchParams.set('name', name.slice(0, 120));
	}
	if (phone) {
		parsed.searchParams.set('phone', phone.slice(0, 40));
	}

	return parsed.toString();
}

export function resolveAllowedOrigin(options: PortalTargetOptions): string {
	return resolvePortalBase(options).origin;
}
