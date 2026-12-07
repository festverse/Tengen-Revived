import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { fetchRandomAnimeCharacter } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import request from '../../lib/request';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'haigusha',
			description: 'Will send you random anime character with info.',
			aliases: ['hg'],
			category: 'weeb',
			usage: `${client.config.prefix}haigusha`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		try {
			const c = await fetchRandomAnimeCharacter();
			if (!c) return void (await M.reply('✖ An error occurred. Please try again later.'));

			const text =
				`💙 *Name:* ${c.name}\n` +
				(c.nativeName ? `💚 *Original Name:* ${c.nativeName}\n` : '') +
				`🚻 *Gender:* ${c.gender}\n` +
				`🎂 *Age:* ${c.age}\n` +
				`🩸 *Blood Type:* ${c.bloodType}\n` +
				`🖤 *Favourites:* ${c.favourites.toLocaleString()}\n\n` +
				`💛 *Source:* ${c.sourceTitle}\n\n` +
				`🌐 *URL:* ${c.siteUrl}\n\n` +
				`❤ *Description:* ${c.description}`;

			const buffer = c.imageUrl ? await request.buffer(c.imageUrl).catch(() => null) : null;
			if (buffer) {
				return void (await M.reply(buffer, MessageType.image, undefined, undefined, text));
			}
			await M.reply(text);
		} catch {
			await M.reply('✖ An error occurred. Please try again later.');
		}
	};
}
