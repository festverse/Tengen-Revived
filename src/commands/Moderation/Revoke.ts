/** @format */

import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			adminOnly: true,
			command: 'revoke',
			description: 'Revokes the group link.',
			category: 'moderation',
			usage: `${client.config.prefix}revoke`,
			baseXp: 0,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		if (!this.client.isBotAdmin(M.groupMetadata))
			return void M.reply('How can I revoke the group link without being an admin?');
		try {
			await this.client.revokeInvite(M.from);
			await M.reply('Group link revoked');
		} catch {
			await M.reply('Failed to revoke the group link');
		}
	};
}
