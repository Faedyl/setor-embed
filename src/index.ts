import { defineSetorPortalElement, SetorPortalElement } from './element.js';
import {
	parseEmbedMessage,
	type SetorCompleteEvent,
	type SetorEmbedEvent,
	type SetorJoinEvent,
	type SetorProgress,
	type SetorReadyEvent,
	type SetorResizeEvent,
	type SetorUploadEvent
} from './events.js';
import {
	closeAll,
	mount,
	open,
	type EmbedCallbacks,
	type MountHandle,
	type MountOptions,
	type OpenHandle,
	type OpenOptions
} from './overlay.js';
import {
	buildPortalUrl,
	DEFAULT_BASE_URL,
	resolveAllowedOrigin,
	resolvePortalBase,
	type EmbedMode,
	type PortalTargetOptions,
	type PrefillOptions
} from './url.js';

defineSetorPortalElement('setor-portal');

const SetorEmbed = {
	open,
	mount,
	closeAll,
	buildPortalUrl,
	resolveAllowedOrigin,
	parseEmbedMessage,
	defineSetorPortalElement
};

export {
	buildPortalUrl,
	closeAll,
	DEFAULT_BASE_URL,
	defineSetorPortalElement,
	mount,
	open,
	parseEmbedMessage,
	resolveAllowedOrigin,
	resolvePortalBase,
	SetorPortalElement
};

export type {
	EmbedCallbacks,
	EmbedMode,
	MountHandle,
	MountOptions,
	OpenHandle,
	OpenOptions,
	PortalTargetOptions,
	PrefillOptions,
	SetorCompleteEvent,
	SetorEmbedEvent,
	SetorJoinEvent,
	SetorProgress,
	SetorReadyEvent,
	SetorResizeEvent,
	SetorUploadEvent
};

export default SetorEmbed;
