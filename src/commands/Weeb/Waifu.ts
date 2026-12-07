import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { fetchSfwAnimeImage } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'waifu',
			description: 'Will send you random waifu image.',
			aliases: ['wife'],
			category: 'weeb',
			usage: `${client.config.prefix}waifu`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const res = await fetchSfwAnimeImage('waifu');
		if (!res) return void (await M.reply('✖️ Could not fetch waifu image right now.'));
		await M.reply(
			res.buffer,
			MessageType.image,
			undefined,
			undefined,
			`_*More than one waifu will ruin your laifu 🐱💸*_`
		);
	};
}
