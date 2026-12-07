/**
 * /*
 *   Code From Kaoi
 *   https://github.com/PrajjwalDatir/Kaoi/blob/da4159b02d3799fb09f27225fff272fa6b54b93e/src/commands/Media/steal.ts
 *
 * @format
 */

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
			command: 'steal',
			aliases: ['take'],
			description: 'Will format the given sticker.',
			category: 'utils',
			usage: `${client.config.prefix}steal[tag_sticker]|pack|author`,
			baseXp: 30,
		});
	}

	run = async (M: ISimplifiedMessage, parsedArgs: IParsedArgs): Promise<void> => {
		let buffer;
		if (M.quoted?.message?.message?.stickerMessage)
			buffer = await this.client.downloadMediaMessage(M.quoted.message);
		if (!buffer) return void M.reply(`Tag the sticker you want to steal!`);

		const { pack, author, quality, type, categories, hasCustomPack } = parseStickerOptions(
			parsedArgs.joined,
			parsedArgs.flags,
			{ author: M.sender.username }
		);
		if (!hasCustomPack)
			return void M.reply(
				`Give the new name and author of the sticker (ʘᴗʘ✿)!\nExample: ${this.client.config.prefix}take | Belongs to | Lord Rakesh`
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
		if (!sticker) return void M.reply('Failed to update sticker metadata.');
		await M.reply(sticker, MessageType.sticker, Mimetype.webp);
	};
}
