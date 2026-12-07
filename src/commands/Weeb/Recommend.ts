import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { fetchAiringAnimeRecommendations } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import request from '../../lib/request';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'recommend',
			description: 'Will recommend you some airing animes.',
			aliases: ['reco'],
			category: 'weeb',
			usage: `${client.config.prefix}reco`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		try {
			const list = await fetchAiringAnimeRecommendations();
			if (!list.length)
				return void (await M.reply('✖ An error occurred. Please try again later.'));

			const pick = list[Math.floor(Math.random() * list.length)];
			const caption =
				`🎀 *Title:* ${pick.title}\n` +
				`〽️ *Aired on:* ${pick.airedOn}\n` +
				`🌸 *Episodes Count:* ${pick.episodes}\n` +
				`🌟 *Score:* ${pick.score}\n` +
				`❄ *Description:* ${pick.description}\n\n` +
				`🌐 *URL:* ${pick.url}`;

			const buffer = pick.thumbnail
				? await request.buffer(pick.thumbnail).catch(() => null)
				: null;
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
			await M.reply('✖ An error occurred. Please try again later.');
		}
	};
}
