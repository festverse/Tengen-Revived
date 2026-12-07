import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import YT from '../../lib/YT';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'ytmp3',
			aliases: ['mp3'],
			description: 'Download audio from YouTube URL or search query.',
			category: 'media',
			dm: true,
			usage: `${client.config.prefix}ytmp3 [YouTube URL or song name]`,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined)
			return void M.reply('Give the link or title of the YouTube video you want as MP3!');
		const term = joined.trim();
		let targetUrl = M.urls.find((u) => /youtube\.com|youtu\.be/i.test(u)) || term;

		let audio = new YT(targetUrl, 'audio');
		if (!audio.validateURL()) {
			const videos = await YT.search(term, 1);
			if (!videos.length)
				return void M.reply(`No matching YouTube videos found for *${term}*`);
			targetUrl = videos[0].url;
			audio = new YT(targetUrl, 'audio');
		}

		await M.reply('> ⏳ *Loading...* Please wait.');
		try {
			const buffer = await audio.getBuffer();
			await M.reply(buffer, MessageType.audio);
		} catch (err) {
			await M.reply(`✖️ Failed to download audio: ${(err as Error).message}`);
		}
	};
}
