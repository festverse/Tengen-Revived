import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import redditFetcher, { IRedditResponse } from '../../lib/redditFetcher';
import request from '../../lib/request';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'subred',
			description: 'Fetches post from reddit',
			aliases: ['sr', 'reddit'],
			category: 'utils',
			usage: `${client.config.prefix}subred [subreddit_name]`,
			baseXp: 30,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void (await M.reply(`Please provide the subreddit you want to fetch`));
		const sub = joined.toLowerCase().trim();
		const isNsfw = M.chat === 'group' ? (await this.client.getGroupData(M.from)).nsfw : false;
		const notFound = this.client.assets.get('404');

		for (let attempt = 0; attempt < 2; attempt++) {
			const response = await redditFetcher(sub).catch(() => ({
				error: 'Failed to fetch subreddit',
			}));
			if ((response as { error?: string }).error) {
				return void (await M.reply('Invalid Subreddit'));
			}
			const res = response as IRedditResponse;
			if (res.nsfw && !isNsfw) {
				return void (await M.reply(
					`Cannot Display NSFW content before enabling. Use ${this.client.config.prefix}activate nsfw to activate nsfw`
				));
			}

			const buffer = await request.buffer(res.url).catch(() => null);
			if (!buffer && attempt === 0) continue;

			const payload = buffer || notFound;
			const caption = `🖌️ *Title: ${res.title}*\n*👨‍🎨 Author: ${res.author}*\n*🎏 Subreddit: ${res.subreddit}*\n🌐 *Post: ${res.postLink}*`;
			if (payload) {
				return void (await M.reply(
					payload,
					MessageType.image,
					undefined,
					undefined,
					caption
				));
			}
			return void (await M.reply(caption));
		}
	};
}
