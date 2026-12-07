import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { fetchSfwAnimeImage } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'rpaper',
			description: 'Will send you random anime wallpaper.',
			aliases: ['rwpaper', 'animebg'],
			category: 'weeb',
			usage: `${client.config.prefix}rpaper`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const res = await fetchSfwAnimeImage('wallpaper');
		if (!res) return void (await M.reply('✖️ Could not fetch anime wallpaper right now.'));
		await M.reply(res.buffer, MessageType.image, undefined, undefined, `_*Here you go 🐱🌸*_`);
	};
}
