/** @format */

import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { searchGifMedia } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'getgif',
			description: 'Will give you random gif of the given search term.',
			category: 'utils',
			usage: `${client.config.prefix}getgif [term]`,
			aliases: ['gif'],
			baseXp: 40,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void (await M.reply(`Give the name of the gif you want.`));
		const search = joined.trim();
		const media = await searchGifMedia(search, {
			klipyKey: process.env.KLIPY_API_KEY || this.client.config.gifApi,
			giphyKey: process.env.GIPHY_API_KEY,
		});
		if (!media) {
			return void (await M.reply(
				`Couldn't find any matching gif for *${search}*. (Tip: set \`KLIPY_API_KEY\` or \`GIPHY_API_KEY\` in \`.env\` for full GIF search.)`
			));
		}

		const rawBuffer = await this.client.getBuffer(media.url).catch(() => null);
		if (!rawBuffer) return void (await M.reply(`Failed to download GIF media.`));
		const videoBuffer =
			media.kind === 'mp4'
				? rawBuffer
				: await this.client.util.GIFBufferToVideoBuffer(rawBuffer).catch(() => null);
		if (!videoBuffer) return void (await M.reply(`Failed to convert GIF to WhatsApp video.`));

		const caption = '_*Here is your gif 🌼*_';
		return void (await M.reply(
			videoBuffer,
			MessageType.video,
			Mimetype.gif,
			undefined,
			caption
		));
	};
}
