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
			command: 'infowaifu',
			description: 'Get anime character images with details',
			category: 'weeb',
			usage: `${client.config.prefix}infowaifu`,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		try {
			const c = await fetchRandomAnimeCharacter();
			if (!c) return void (await M.reply('✖ Could not fetch character details right now.'));

			const caption =
				`📛 *NAME:* ${c.name}\n` +
				(c.nativeName ? `❤️ *ORIGINAL NAME:* ${c.nativeName}\n` : '') +
				`🎂 *AGE:* ${c.age}\n` +
				`🩸 *BLOOD TYPE:* ${c.bloodType}\n` +
				`💬 *ANIME NAME:* ${c.sourceTitle}\n` +
				`👍 *FAVOURITES:* ${c.favourites.toLocaleString()}\n` +
				`🔗 *URL:* ${c.siteUrl}\n\n` +
				`✨ *CHARACTER DESCRIPTION:* ${c.description}`;

			const buffer = c.imageUrl ? await request.buffer(c.imageUrl).catch(() => null) : null;
			if (buffer) {
				return void (await M.reply(
					buffer,
					MessageType.image,
					undefined,
					undefined,
					caption
				));
			}
			await M.reply(caption);
		} catch {
			await M.reply('✖ Could not fetch character details right now.');
		}
	};
}
