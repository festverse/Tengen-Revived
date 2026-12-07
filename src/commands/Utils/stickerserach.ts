import { Sticker, StickerTypes } from 'wa-sticker-formatter';
import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { searchGifMedia } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'stickerserach',
			aliases: ['ssh', 'ssc', 'stickersearch'],
			description: 'Search sticker.',
			category: 'utils',
			dm: true,
			usage: `${client.config.prefix}stickerserach [keywords]`,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void M.reply('Give me the name of sticker you want to search 🐱');
		const term = joined.trim();
		const media = await searchGifMedia(term, {
			klipyKey: process.env.KLIPY_API_KEY || this.client.config.gifApi,
			giphyKey: process.env.GIPHY_API_KEY,
		});
		if (!media) {
			return void (await M.reply(`Sorry, couldn't find any sticker results for *${term}*.`));
		}

		const buf = await this.client.getBuffer(media.url).catch(() => null);
		if (!buf) return void (await M.reply(`Sorry, failed to download matching sticker media.`));

		const sticker = await new Sticker(buf, {
			pack: "ᴵ'ᵐ ᴬ ᴳᵒᵈ",
			author: 'ʙʏ ᴛᴇɴɢᴇɴ',
			quality: 80,
			type: StickerTypes.CROPPED,
			categories: ['🎊'],
		})
			.build()
			.catch(() => null);

		if (!sticker) return void (await M.reply(`Failed to convert result to WhatsApp sticker.`));
		await M.reply(sticker, MessageType.sticker, Mimetype.webp);
	};
}
