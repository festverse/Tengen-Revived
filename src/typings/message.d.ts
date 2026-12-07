import { MessageType, Mimetype, WAMessage } from '../lib/BaileysCompat';
import { IExtendedGroupMetadata } from './';

export interface ISimplifiedMessage {
	type: MessageType | string;
	content: string | null;
	args: string[];
	reply(
		content: string | Buffer,
		type?: MessageType,
		mime?: Mimetype | string,
		mention?: string[],
		caption?: string,
		thumbnail?: Buffer
	): Promise<unknown>;
	mentioned: string[];
	groupMetadata: IExtendedGroupMetadata | null;
	chat: 'group' | 'dm';
	from: string;
	sender: {
		jid: string;
		username: string;
		isAdmin: boolean;
	};
	quoted?: {
		message?: (WAMessage & { stanzaId?: string }) | null;
		sender?: string | null;
	} | null;
	WAMessage: WAMessage;
	urls: string[];
}
