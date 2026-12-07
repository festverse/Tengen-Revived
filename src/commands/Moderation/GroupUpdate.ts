import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			adminOnly: true,
			command: 'groupchange',
			description: 'Updates the Group Subject or Description.',
			category: 'moderation',
			aliases: ['gadd', 'gset'],
			usage: `${client.config.prefix}gset (sub/desc) (value)`,
			baseXp: 0,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		if (!M.groupMetadata || !this.client.isBotAdmin(M.groupMetadata))
			return void M.reply('Can not update without being an admin');
		const subject = M.args[1]?.toLowerCase();
		const value = M.args.slice(2).join(' ').trim();
		if (
			!subject ||
			!value ||
			(subject !== 'sub' &&
				subject !== 'subject' &&
				subject !== 'desc' &&
				subject !== 'description')
		) {
			return void M.reply(`Usage: ${this.client.config.prefix}gset (sub/desc) (value)`);
		}
		if (subject === 'sub' || subject === 'subject') {
			try {
				await this.client.groupUpdateSubject(M.groupMetadata.id, value);
				await M.reply('Group subject updated');
			} catch {
				await M.reply('Error updating subject');
			}
			return;
		}
		try {
			await this.client.groupUpdateDescription(M.groupMetadata.id, value);
			await M.reply('Group description updated');
		} catch {
			await M.reply('Error while updating');
		}
	};
}
