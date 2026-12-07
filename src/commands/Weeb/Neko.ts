import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { fetchSfwAnimeImage } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'neko',
			description: 'Will send you random neko image.',
			aliases: ['catgirl'],
			category: 'weeb',
			usage: `${client.config.prefix}neko`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const res = await fetchSfwAnimeImage('neko');
		if (!res) return void (await M.reply('✖️ Could not fetch neko image right now.'));
		await M.reply(res.buffer, MessageType.image, undefined, undefined, `_*Nico Nico Ni 🐱~*_`);
	};
}
