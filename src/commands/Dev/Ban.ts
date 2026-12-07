import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'ban',
			description: 'Bans the tagged users globally',
			category: 'dev',
			usage: `${client.config.prefix}ban [@tag]`,
			modsOnly: true,
			baseXp: 0,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const immortals = new Set(
			[
				M.sender.jid,
				this.client.user.jid,
				this.client.user.lid,
				...(this.client.config.mods || []),
			].filter(Boolean)
		);

		const targets = [...M.mentioned];
		if (M.quoted?.sender) targets.push(M.quoted.sender);
		const uniqueTargets = Array.from(new Set(targets.filter(Boolean)));
		if (!uniqueTargets.length) return void M.reply('Mention the user whom you want to ban');
		let text = '*STATE*\n\n';
		for (const user of uniqueTargets) {
			if (immortals.has(user) || this.client.isSelfJid(user)) {
				text += `🟨 @${user.split('@')[0]} is an immortal, can't be banned\n`;
				continue;
			}
			const data = await this.client.getUser(user);
			if (data?.ban) {
				text += `🟨 @${user.split('@')[0]}: Already Banned\n`;
				continue;
			}
			await this.client.blockUser(user).catch(() => null);
			await this.client.banUser(user);
			text += `🟥 @${user.split('@')[0]}: Banned\n`;
		}
		await M.reply(text, undefined, undefined, [...uniqueTargets, M.sender.jid]);
	};
}
