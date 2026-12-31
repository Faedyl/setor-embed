export interface SetorProgress {
	done: number;
	total: number;
	percent: number;
}

interface BaseEmbedMessage {
	source: 'setor-embed';
	version: number;
	workspace: string;
	request: string;
}

export interface SetorReadyEvent extends BaseEmbedMessage {
	type: 'setor:ready';
	locked: boolean;
	kind: string;
	status: string;
	hasPin: boolean;
	progress: SetorProgress;
}

export interface SetorResizeEvent extends BaseEmbedMessage {
	type: 'setor:resize';
	height: number;
}

export interface SetorJoinEvent extends BaseEmbedMessage {
	type: 'setor:join';
	personalUrl: string;
}

export interface SetorUploadEvent extends BaseEmbedMessage {
	type: 'setor:upload';
	itemId: string;
	itemName: string;
	fileName: string;
	size: number;
}

export interface SetorCompleteEvent extends BaseEmbedMessage {
	type: 'setor:complete';
	status: string;
	totalFiles: number;
	progress: SetorProgress;
}

export type SetorEmbedEvent =
	| SetorReadyEvent
	| SetorResizeEvent
	| SetorJoinEvent
	| SetorUploadEvent
	| SetorCompleteEvent;

const VALID_TYPES = new Set([
	'setor:ready',
	'setor:resize',
	'setor:join',
	'setor:upload',
	'setor:complete'
]);

export function parseEmbedMessage(
	event: { origin?: string; data?: unknown },
	allowedOrigin: string
): SetorEmbedEvent | null {
	if (!allowedOrigin || event.origin !== allowedOrigin) {
		return null;
	}
	const data = event.data;
	if (!data || typeof data !== 'object') {
		return null;
	}
	const record = data as Record<string, unknown>;
	if (record.source !== 'setor-embed' || typeof record.type !== 'string') {
		return null;
	}
	if (!VALID_TYPES.has(record.type)) {
		return null;
	}
	if (typeof record.workspace !== 'string' || typeof record.request !== 'string') {
		return null;
	}

	if (record.type === 'setor:resize') {
		const height = Number(record.height);
		if (!Number.isFinite(height) || height <= 0) {
			return null;
		}
		return {
			source: 'setor-embed',
			version: Number(record.version ?? 1),
			type: 'setor:resize',
			workspace: record.workspace,
			request: record.request,
			height: Math.ceil(height)
		};
	}

	return record as unknown as SetorEmbedEvent;
}
