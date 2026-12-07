import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { capWhatsAppImage, searchAnimeWallpapers } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import request from '../../lib/request';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'wallpaper',
			description: 'Will send you random anime wallpaper of the given term.',
			aliases: ['wpaper'],
			category: 'weeb',
			usage: `${client.config.prefix}wallpaper [term] | [amount]`,
			baseXp: 20,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) {
			return void (await M.reply(`Give The Name Of Wallpaper You Want To Search 🔍`));
		}
		const parts = joined.trim().split('|');
		const term = parts[0]?.trim();
		const amount = Number(parts[1]?.trim() || '1');
		if (!term) return void (await M.reply(`Give The Name Of Wallpaper You Want To Search 🔍`));
		if (Number.isNaN(amount) || amount < 1) {
			return void M.reply(
				`Give The Number Of Wallpapers You Want\n\nExample: *${this.client.config.prefix}wallpaper Tengen Uzui | 3*`
			);
		}
		if (amount > 20) return void M.reply(`Wallpaper Limit Is 20`);

		const urls = await searchAnimeWallpapers(term, Math.max(amount * 2, 10)).catch(() => []);
		if (!urls.length) {
			return void (await M.reply(`Couldn't find any matching term of wallpaper.`));
		}

		let sent = 0;
		for (const url of urls) {
			if (sent >= amount) break;
			const buffer = await request.buffer(url).catch(() => null);
			if (!buffer) continue;
			const safeBuf = await capWhatsAppImage(buffer);
			await M.reply(
				safeBuf,
				MessageType.image,
				undefined,
				undefined,
				`*_Here is Your Wallpaper 🌸_*`
			);
			sent++;
		}
		if (!sent) return void (await M.reply(`Failed to download matching wallpapers.`));
	};
}
