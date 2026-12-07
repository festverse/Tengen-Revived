import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { searchDDGImages } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import request from '../../lib/request';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'pinterest',
			aliases: ['pi', 'pin'],
			description: 'Search wallpaper/pins from Pinterest.',
			category: 'media',
			dm: true,
			usage: `${client.config.prefix}pin [query] | [amount]`,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void (await M.reply(`Provide the term you wanna search 🐱`));
		const parts = joined.trim().split('|');
		const term = parts[0]?.trim();
		const amount = Number(parts[1]?.trim() || '1');
		if (!term) return void (await M.reply(`Provide the term you wanna search 🐱`));
		if (Number.isNaN(amount) || amount < 1) {
			return void M.reply(
				`Give me how many pins you want\n\nExample: *${this.client.config.prefix}pin eren yeager|3*`
			);
		}
		if (amount > 20) return void M.reply(`*pin limit is 20!*`);

		try {
			let results = await searchDDGImages(`site:pinterest.com ${term}`);
			if (!results.length) {
				results = await searchDDGImages(`${term} pinterest`);
			}
			if (!results.length) return void (await M.reply("Sorry, couldn't find matching pins."));

			const shuffled = [...results].sort(() => Math.random() - 0.5);
			let sent = 0;
			for (const item of shuffled) {
				if (sent >= amount) break;
				const buffer = await request.buffer(item.image).catch(() => null);
				if (!buffer) continue;
				await M.reply(
					buffer,
					MessageType.image,
					undefined,
					undefined,
					`_*Here you go 🐱🌸*_`
				);
				sent++;
			}
			if (!sent) return void (await M.reply('Failed to download matching Pinterest images.'));
		} catch (err) {
			await M.reply(`✖️ Pinterest search failed: ${(err as Error).message}`);
		}
	};
}
