import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'delete',
			description: 'Deletes the quoted Message',
			aliases: ['del'],
			category: 'moderation',
			usage: `${client.config.prefix}delete`,
			adminOnly: true,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		if (!M?.quoted?.message) return void M.reply('Quote the message you want to delete');
		if (!this.client.isSelfJid(M.quoted.sender))
			return void M.reply(`Do you want me to delete the message of a random member?`);
		const deleteId = M.quoted.message.stanzaId || M.quoted.message.key?.id;
		if (!deleteId) return void M.reply('Unable to identify the quoted message.');
		try {
			await this.client.deleteMessage(M.from, {
				id: deleteId,
				remoteJid: M.from,
				fromMe: true,
			});
		} catch {
			await M.reply('Failed to delete the quoted message.');
		}
	};
}
