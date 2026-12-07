import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { fetchReactionGif } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

const REACTIONS: Record<string, string[]> = {
	cry: ['Cried with', 'is Crying by'],
	kiss: ['Kissed'],
	bully: ['Bullied'],
	hug: ['Hugged'],
	lick: ['Licked'],
	cuddle: ['Cuddled with'],
	pat: ['Patted'],
	smug: ['Smugged at', 'is Smugging by'],
	highfive: ['High-fived'],
	bonk: ['Bonked'],
	yeet: ['Yeeted'],
	blush: ['Blushed at', 'is Blushing by'],
	wave: ['Waved at'],
	smile: ['Smiled at', 'is Smiling by'],
	handhold: ['is Holding Hands with'],
	nom: ['is Eating with', 'is Eating by'],
	bite: ['Bit'],
	glomp: ['Glomped'],
	kill: ['Killed'],
	slap: ['Slapped'],
	cringe: ['Cringed at'],
	kick: ['Kicked'],
	wink: ['Winked at'],
	happy: ['is Happy with', 'is Happy by'],
	poke: ['Poked'],
	dance: ['is Dancing with', 'is Dancing by'],
};

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'react',
			description: `Let's React`,
			aliases: [
				'r',
				'cry',
				'kiss',
				'bully',
				'hug',
				'lick',
				'cuddle',
				'pat',
				'smug',
				'highfive',
				'bonk',
				'yeet',
				'blush',
				'wave',
				'smile',
				'handhold',
				'nom',
				'bite',
				'glomp',
				'kill',
				'slap',
				'cringe',
				'wink',
				'happy',
				'poke',
				'dance',
			],
			category: 'fun',
			usage: `${client.config.prefix}(reaction) [tag/quote users]\nExample: ${client.config.prefix}pat`,
			baseXp: 10,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		const action = (M.content || '')
			.trim()
			.split(/\s+/)[0]
			.slice(this.client.config.prefix.length)
			.toLowerCase();
		const flag = action === 'r' || action === 'react';
		const term = flag ? joined.split(/\s+/)[0].toLowerCase() : action;

		if (flag) {
			const listText = Object.keys(REACTIONS)
				.map((r) => `🍭 ${r.charAt(0).toUpperCase() + r.slice(1)}`)
				.join('\n');
			if (!term) {
				return void (await M.reply(
					`*_🍊 AVAILABLE REACTIONS 🍊_*\n\n${listText}\n\n🍁 *Usage:* ${this.client.config.prefix}(reaction) [tag/quote users]\nExample: ${this.client.config.prefix}kiss`
				));
			}
			if (!Object.keys(REACTIONS).includes(term)) {
				return void (await M.reply(
					`No Reaction Found 🪒\nUse ${this.client.config.prefix}react to see all available reactions`
				));
			}
		}

		if (M.quoted?.sender) M.mentioned.push(M.quoted.sender);
		if (!M.mentioned.length) M.mentioned.push(M.sender.jid);
		M.mentioned = [...new Set(M.mentioned)];

		const phrases = REACTIONS[term] || ['Reacted to'];
		const grammar =
			M.mentioned[0] === M.sender.jid && phrases.length > 1
				? phrases[phrases.length - 1]
				: phrases[0];

		const media = await fetchReactionGif(term, {
			klipyKey: process.env.KLIPY_API_KEY || this.client.config.gifApi,
			giphyKey: process.env.GIPHY_API_KEY,
		});
		if (!media) {
			return void (await M.reply(
				`Couldn't fetch a reaction GIF right now. Please try again later.`
			));
		}

		const raw = await this.client.getBuffer(media.url).catch(() => null);
		if (!raw) return void (await M.reply(`Failed to download reaction media.`));
		const videoBuffer =
			media.kind === 'mp4'
				? raw
				: await this.client.util.GIFBufferToVideoBuffer(raw).catch(() => null);
		if (!videoBuffer) return void (await M.reply(`Failed to convert reaction GIF.`));

		const caption = `*@${M.sender.jid.split('@')[0]} ${grammar} ${M.mentioned
			.map((user) => (user === M.sender.jid ? 'Themselves' : `@${user.split('@')[0]}`))
			.join(', ')}*`;
		await M.reply(
			videoBuffer,
			MessageType.video,
			Mimetype.gif,
			[M.sender.jid, ...M.mentioned],
			caption
		);
	};
}
