import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import { Sticker } from 'wa-sticker-formatter';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { parseStickerOptions } from '../../lib/Utils';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'sticker',
			aliases: ['s'],
			description: 'Converts images/videos into stickers',
			category: 'utils',
			usage: `${client.config.prefix}sticker [(as caption | tag)[video | image]]`,
			baseXp: 30,
		});
	}

	run = async (M: ISimplifiedMessage, parsedArgs: IParsedArgs): Promise<void> => {
		let buffer;
		if (M.quoted?.message?.message?.imageMessage)
			buffer = await this.client.downloadMediaMessage(M.quoted.message);
		else if (M.WAMessage.message?.imageMessage)
			buffer = await this.client.downloadMediaMessage(M.WAMessage);
		else if (M.quoted?.message?.message?.videoMessage)
			buffer = await this.client.downloadMediaMessage(M.quoted.message);
		else if (M.WAMessage.message?.videoMessage)
			buffer = await this.client.downloadMediaMessage(M.WAMessage);
		if (!buffer) return void M.reply(`You didn't provide any Image/Video to convert`);
		const { pack, author, quality, type, categories } = parseStickerOptions(
			parsedArgs.joined,
			parsedArgs.flags,
			{ pack: 'ᵐᵒˢʰⁱ ᵐᵒˢʰⁱ', author: 'Tengen Uzui 💎' }
		);
		const sticker = await new Sticker(buffer, {
			categories,
			pack,
			author,
			quality,
			type,
		})
			.build()
			.catch(() => null);
		if (!sticker) return void M.reply(`An Error Occurred While Converting`);
		await M.reply(sticker, MessageType.sticker, Mimetype.webp);
	};
}
