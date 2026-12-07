import { MessageType } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';
import YT from '../../lib/YT';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'karaoke',
			description: 'Gives you karaoke song playable on WhatsApp',
			category: 'media',
			aliases: ['sing'],
			usage: `${client.config.prefix}karaoke [term]`,
			baseXp: 20,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void M.reply('Please provide a search term');
		const term = joined.trim();
		const videos = await YT.search(term + ' karaoke song', 1);
		if (!videos.length) return void M.reply(`No Matching videos found for the term *${term}*`);
		const text = `_*🍙 Here's Your Karaoke 🍙*_`;

		await this.client
			.sendMessage(M.from, text, MessageType.extendedText, {
				quoted: M.WAMessage,
				contextInfo: {
					externalAdReply: {
						title: `Search Term: ${term}`,
						body: `𝙏𝙚𝙣𝙜𝙚𝙣 💎`,
						mediaType: 2,
						thumbnailUrl: videos[0].thumbnail,
						mediaUrl: videos[0].url,
					},
				},
			})
			.catch((reason: unknown) => M.reply(`✖️ Error, Reason: ${reason}`));
	};
}
