import type { WAGroupMetadata, WAGroupParticipant } from '../lib/BaileysCompat';

export * from './message';
export * from './command';
export * from './mongo';

export interface IConfig {
	name: string;
	prefix: string;
	session: string;
	mods: string[];
	gkey: string;
	chatBotUrl: string;
	gifApi: string;
	geniusKey: string;
}

export interface IParsedArgs {
	args: string[];
	flags: string[];
	joined: string;
}

export interface IExtendedGroupParticipant extends WAGroupParticipant {
	jid: string;
	isAdmin: boolean;
}

export interface IExtendedGroupMetadata extends Omit<WAGroupMetadata, 'participants'> {
	participants: IExtendedGroupParticipant[];
	admins?: string[];
}

export interface ISession {
	clientID: string;
	serverToken: string;
	clientToken: string;
	encKey: string;
	macKey: string;
}

export interface IGroup {
	jid: string;
	events: boolean;
	nsfw: boolean;
	safe: boolean;
	mod: boolean;
	cmd: boolean;
	invitelink: boolean;
}

export interface IUser {
	jid: string;
	ban: boolean;
	warnings: number;
	Xp: number;
}

export interface IFeature {
	feature: string;
	state: boolean;
}

export interface IPackage {
	description: string;
	dependencies: { [key: string]: string };
	homepage: string;
	repository: {
		url: string;
	};
}
