/** @format */

import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'broadcast',
			description:
				'Will make a broadcast for groups where the bot is in. Can be used to make announcements.',
			aliases: ['bcast', 'announcement', 'bc'],
			category: 'dev',
			dm: true,
			usage: `${client.config.prefix}bc`,
			modsOnly: true,
			baseXp: 0,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void (await M.reply(`Please provide the Broadcast Message.`));
		const term = joined.trim();
		const gifs = [
			'https://c.tenor.com/eaFD4U_P0YUAAAPo/kimetsu-no-yaiba-kimetsu.mp4',
			'https://c.tenor.com/dh8yCTUzDyEAAAPo/tengen-uzui-tengen.mp4',
			'https://c.tenor.com/e7rwQb0BBksAAAPo/tengen-uzui.mp4',
		];
		const selected = gifs[Math.floor(Math.random() * gifs.length)];
		const chats = this.client.chats
			.all()
			.filter((v) => !v.read_only && !v.archive && v.jid.includes('g.us'))
			.map((v) => v.jid);
		let sent = 0;
		for (let i = 0; i < chats.length; i++) {
			const text = `*🏮「 Tengen Broadcast 」🏮*\n\n*🧧 Message:* ${term}\n\n*☘️ Regards:* *${M.sender.username}*`;
			try {
				await this.client.sendMessage(chats[i], { url: selected }, MessageType.video, {
					mimetype: Mimetype.gif,
					caption: text,
				});
				sent++;
			} catch {
				// Continue delivering remaining broadcasts if one group fails
			}
			if (i + 1 < chats.length) {
				await new Promise((resolve) => setTimeout(resolve, 500));
			}
		}
		await M.reply(
			sent === chats.length
				? `Broadcast Message sent to *${sent} groups*.`
				: `Broadcast Message sent to *${sent}/${chats.length} groups*.`
		);
	};
}
