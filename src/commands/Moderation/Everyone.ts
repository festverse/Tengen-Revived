/** @format */

import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';
import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import { Sticker, StickerTypes } from 'wa-sticker-formatter';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'everyone',
			description: 'Tags all users in group chat',
			aliases: ['all', 'tagall', 'ping'],
			category: 'moderation',
			usage: `${client.config.prefix}everyone`,
			adminOnly: true,
			baseXp: 20,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		const localImg = this.client.assets.get('supp') || this.client.assets.get('404');
		const stickers = [
			'https://wallpaperaccess.com/full/1326836.jpg',
			'https://i.pinimg.com/564x/ca/e7/8a/cae78ad7f8e6459ad20bde350e2eb78b.jpg',
		];
		const random = stickers[Math.floor(Math.random() * stickers.length)];
		const term = joined.trim().split(' ');
		if (term[0] === '--s' || term[0] === '--sticker') {
			const source = localImg || random;
			const sticker = await new Sticker(source, {
				pack: 'READ QUOTED MESSAGE',
				author: 'Tengen Uzui',
				quality: 90,
				type: StickerTypes.DEFAULT,
				categories: ['🎊'],
			}).build();
			return void (await M.reply(
				sticker,
				MessageType.sticker,
				Mimetype.webp,
				M.groupMetadata?.participants.map((user) => user.jid)
			));
		} else
			return void (await M.reply(
				`${
					M.groupMetadata?.subject || '*EVERYONE*'
				}\n*READ QUOTED MESSAGE*\n*[TAGGED MAGICALLY]*`,
				undefined,
				undefined,
				M.groupMetadata?.participants.map((user) => user.jid)
			).catch((reason: unknown) => M.reply(`✖️ An error occurred, Reason: ${reason}`)));
	};
}
