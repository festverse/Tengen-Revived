import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import redditFetcher, { IRedditResponse } from '../../lib/redditFetcher';
import request from '../../lib/request';
import { ISimplifiedMessage } from '../../typings';

const ANIME_MEME_SUBS = ['animemes', 'goodanimemes', 'AnimeFunny'];

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'ameme',
			description: 'Will send you random anime meme.',
			aliases: ['ameme'],
			category: 'weeb',
			usage: `${client.config.prefix}ameme`,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const isNsfwGroup =
			M.chat === 'group' ? (await this.client.getGroupData(M.from)).nsfw : false;
		const subs = [...ANIME_MEME_SUBS].sort(() => Math.random() - 0.5);
		for (const sub of subs) {
			const res = (await redditFetcher(sub).catch(() => null)) as
				| (IRedditResponse & { error?: string })
				| null;
			if (!res || res.error || !res.url) continue;
			if (res.nsfw && !isNsfwGroup) continue;
			const buffer = await request.buffer(res.url).catch(() => null);
			if (buffer) {
				return void (await M.reply(
					buffer,
					MessageType.image,
					undefined,
					undefined,
					`Anime meme 🌟\n*${res.title || ''}*`
				));
			}
		}
		await M.reply('✖️ Could not fetch anime meme right now. Please try again later.');
	};
}
