import { GroupSettingChange } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			adminOnly: true,
			command: 'open',
			description: 'Opens the group for all participants.',
			category: 'moderation',
			usage: `${client.config.prefix}open`,
			baseXp: 0,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		if (!M.groupMetadata || !this.client.isBotAdmin(M.groupMetadata))
			return void M.reply('How can I open the group without being an admin?');
		if (M.groupMetadata.announce === false) return void M.reply('Group is already open, Baka!');
		try {
			await this.client.groupSettingChange(
				M.groupMetadata.id,
				GroupSettingChange.messageSend,
				false
			);
			await M.reply('🔓 Group opened. All participants can send messages now.');
		} catch {
			await M.reply('✖️ Failed to open the group.');
		}
	};
}
