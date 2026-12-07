import { MessageType } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'grouplink',
			aliases: ['invite', 'linkgc'],
			description: 'Get the group invite link',
			category: 'general',
			usage: `${client.config.prefix}invite`,
			baseXp: 10,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		if (!this.client.isBotAdmin(M.groupMetadata))
			return void M.reply(`I'm not an admin of this group.`);
		if (!(await this.client.getGroupData(M.from)).invitelink) {
			return void M.reply(
				`Command not enabled by the admin.\nUse *${this.client.config.prefix}act invitelink* to enable it`
			);
		}
		let code = '';
		try {
			code = await this.client.groupInviteCode(M.from);
		} catch {
			return void (await M.reply('Could not get the invite link'));
		}
		if (!code) return void (await M.reply('Could not get the invite link'));
		try {
			await this.client.sendMessage(
				M.sender.jid,
				`*Invite link:* https://chat.whatsapp.com/${code}`,
				MessageType.text
			);
			await M.reply('Sent you the Group Link in personal message');
		} catch {
			await M.reply('Could not send the invite link to your personal message');
		}
	};
}
