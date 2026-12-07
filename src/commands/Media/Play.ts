import { MessageType } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';
import YT from '../../lib/YT';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'play',
			description: '🎵 play a song with just search term!',
			category: 'media',
			aliases: ['music'],
			usage: `${client.config.prefix}play [term]`,
			dm: true,
			baseXp: 30,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void M.reply(' Provide a search term, Pabo!');
		const term = joined.trim();
		const videos = await YT.search(term, 1);
		if (!videos.length)
			return void M.reply(`⚓ No Matching videos found for the term : *${term}*`);
		const audio = new YT(videos[0].url, 'audio');
		if (!audio.url) return;
		M.reply('> ⏳ *Loading...* Please wait.');

		this.client
			.sendMessage(M.from, await audio.getBuffer(), MessageType.audio, {
				quoted: M.WAMessage,
				contextInfo: {
					externalAdReply: {
						title: videos[0].title.substr(0, 30),
						body: `author : ${videos[0].author.substr(0, 20)}\n𝙏𝙚𝙣𝙜𝙚𝙣 💎`,
						mediaType: 2,
						thumbnailUrl: `https://i.ytimg.com/vi/${audio.id}/hqdefault.jpg`,
						mediaUrl: audio.url,
					},
				},
			})
			.catch(() => M.reply(`✖️ Something went wrong, please try again later ✖️`));
	};
}
