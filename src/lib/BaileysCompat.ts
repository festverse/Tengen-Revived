import type * as BaileysModule from 'baileys';
import type {
	AnyMessageContent,
	BaileysEventMap,
	Chat,
	Contact,
	GroupMetadata,
	GroupParticipant,
	MiscMessageGenerationOptions,
	ParticipantAction,
	WAMessage,
	WAMessageKey,
	WASocket,
	proto,
} from 'baileys';

export type BaileysNamespace = typeof BaileysModule;

const importESM = new Function('specifier', 'return import(specifier)') as <T>(
	specifier: string
) => Promise<T>;

let baileysPromise: Promise<BaileysNamespace> | null = null;

/**
 * Dynamically imports the ESM-only `baileys` package inside CommonJS runtime.
 */
export const loadBaileys = (): Promise<BaileysNamespace> => {
	if (!baileysPromise) {
		baileysPromise = importESM<BaileysNamespace>('baileys');
	}
	return baileysPromise;
};

/**
 * Legacy Baileys v3 MessageType compatibility enum mapped to Baileys v7 message keys.
 */
export enum MessageType {
	text = 'conversation',
	extendedText = 'extendedTextMessage',
	image = 'imageMessage',
	video = 'videoMessage',
	sticker = 'stickerMessage',
	audio = 'audioMessage',
	document = 'documentMessage',
}

/**
 * Legacy Baileys v3 Mimetype compatibility enum.
 */
export enum Mimetype {
	jpeg = 'image/jpeg',
	png = 'image/png',
	mp4 = 'video/mp4',
	gif = 'image/gif',
	webp = 'image/webp',
	mp4Audio = 'audio/mp4',
	ogg = 'audio/ogg; codecs=opus',
	pdf = 'application/pdf',
}

/**
 * Legacy Baileys v3 GroupSettingChange compatibility enum mapped to v7 settings.
 */
export enum GroupSettingChange {
	messageSend = 'announcement',
	settingsChange = 'locked',
}

export type WAGroupMetadata = GroupMetadata;
export type WAGroupParticipant = GroupParticipant;
export type WAParticipantAction = ParticipantAction;

export type {
	AnyMessageContent,
	BaileysEventMap,
	Chat,
	Contact,
	GroupMetadata,
	GroupParticipant,
	MiscMessageGenerationOptions,
	ParticipantAction,
	WAMessage,
	WAMessageKey,
	WASocket,
	proto,
};
