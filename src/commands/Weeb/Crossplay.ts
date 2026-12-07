import axios from 'axios';
import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { searchDDGImages } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import request from '../../lib/request';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'crossplay',
			description: 'Will send you random cosplay/crossplay image.',
			aliases: ['cp'],
			category: 'weeb',
			usage: `${client.config.prefix}crossplay`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		let imageUrl = '';
		try {
			const { data } = await axios.get<{ url?: string; nsfw?: boolean }>(
				'https://meme-api.com/gimme/cosplay',
				{ timeout: 8_000 }
			);
			if (data?.url && !data.nsfw) {
				imageUrl = data.url;
			}
		} catch {
			// Fall through to DDG image search
		}

		if (!imageUrl) {
			const imgs = await searchDDGImages('anime cosplay').catch(() => []);
			if (imgs.length) {
				imageUrl = imgs[Math.floor(Math.random() * Math.min(imgs.length, 20))].image;
			}
		}

		if (!imageUrl) {
			return void (await M.reply('✖️ Something went wrong, please try again later ✖️'));
		}

		const buffer = await request.buffer(imageUrl).catch(() => null);
		if (!buffer) {
			return void (await M.reply(`Could not fetch image. Here's the URL: ${imageUrl}`));
		}
		await M.reply(buffer, MessageType.image, undefined, undefined, '_*Here you go 🐱🌸*_');
	};
}
