import { MessageType } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { fetchSongLyrics } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';
import request from '../../lib/request';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'lyrics',
			description: 'Gives you the lyrics of the given song.',
			category: 'media',
			aliases: ['ly'],
			usage: `${client.config.prefix}lyrics [song_name]`,
			baseXp: 40,
		});
	}
	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void M.reply('Give me the song name 🐱');
		const tengen = joined.trim();
		const result = await fetchSongLyrics(tengen, this.client.config.geniusKey);
		if (!result) return void M.reply(`Couldn't find any matching song results.`);

		let text = `📒 *Title: ${result.title}${result.artist ? ` — ${result.artist}` : ''}*\n\n`;
		if (result.url) text += `💸 *URL: ${result.url}*\n`;

		const imageBuffer = result.image
			? await request.buffer(result.image).catch(() => null)
			: null;
		if (imageBuffer) {
			await M.reply(
				imageBuffer,
				MessageType.image,
				undefined,
				undefined,
				text,
				undefined
			).catch(() => M.reply(text));
		} else {
			await M.reply(text);
		}
		if (result.lyrics) {
			await M.reply(result.lyrics);
		} else {
			await M.reply(`Couldn't fetch full lyrics text; check the link above.`);
		}
	};
}
