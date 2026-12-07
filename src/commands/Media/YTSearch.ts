import { MessageType } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';
import YT from '../../lib/YT';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'ytsearch',
			description: 'Searches YT',
			category: 'media',
			aliases: ['yts'],
			usage: `${client.config.prefix}yts [term]`,
			baseXp: 20,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void M.reply('Provide me a search term 🐱');
		const term = joined.trim();
		const videos = await YT.search(term, 10);
		if (!videos.length) return void M.reply(`🌽 No Matching videos found for : *${term}*`);
		const length = videos.length < 10 ? videos.length : 10;
		let text = `🌸 *Results of ${term}*\n`;
		for (let i = 0; i < length; i++) {
			text += `*#${i + 1}*\n📒 *Title:* ${videos[i].title}\n🉐 *Channel:* ${
				videos[i].author
			}\n⏳ *Duration:* ${videos[i].timestamp}\n💸 *URL:* ${videos[i].url}\n\n`;
		}
		await M.reply('> ⏳ *Loading...* Please wait.');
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
			.catch((reason: unknown) => M.reply(`✖ Error, Reason: ${reason}`));
	};
}
