import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { fetchMarriageGif } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'ship',
			description: `Ship people with you or someone`,
			category: 'fun',
			usage: `${client.config.prefix}ship [tag/quote user]`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const percentage = Math.floor(Math.random() * 100);
		let sentence;
		if (percentage < 25) {
			sentence = `\t\t\t\t\t*ShipCent : ${percentage}%* \n\t\tThere's still time to reconsider your choices`;
		} else if (percentage < 50) {
			sentence = `\t\t\t\t\t*ShipCent : ${percentage}%* \n\t\t Good enough, I guess! 💫`;
		} else if (percentage < 75) {
			sentence = `\t\t\t\t\t*ShipCent : ${percentage}%* \n\t\t\tStay together and you'll find a way ⭐️`;
		} else if (percentage < 90) {
			sentence = `\t\t\t\t\t*ShipCent : ${percentage}%* \n\tAmazing! You two will be a good couple 💖 `;
		} else {
			sentence = `\t\t\t\t\t*ShipCent : ${percentage}%* \n\tYou two are fated to be together 💙`;
		}

		if (M.quoted?.sender && !M.mentioned.includes(M.quoted.sender))
			M.mentioned.push(M.quoted.sender);
		while (M.mentioned.length < 2) M.mentioned.push(M.sender.jid);
		const user1 = M.mentioned[0];
		const user2 = M.mentioned[1];
		const data = JSON.parse(
			(this.client.assets.get('ship') as Buffer)?.toString()
		) as unknown as {
			shipJson: {
				id: number;
				shipPercent: string;
				gifLink: string;
			}[];
		};

		const candidates = data.shipJson
			.filter((entry) => Math.abs(parseInt(entry.shipPercent, 10) - percentage) <= 10)
			.map((entry) => entry.gifLink);
		const orderedCandidates = candidates.sort(() => Math.random() - 0.5);

		let caption = `\t❣️ *Matchmaking...* ❣️ \n`;
		caption += `\t\t---------------------------------\n`;
		caption += `@${user1.split('@')[0]}  x  @${user2.split('@')[0]}\n`;
		caption += `\t\t---------------------------------\n`;
		caption += `${sentence}`;

		let videoBuffer: Buffer | null = null;
		for (const url of orderedCandidates.slice(0, 4)) {
			try {
				const raw = await this.client.getBuffer(url);
				videoBuffer = await this.client.util.GIFBufferToVideoBuffer(raw);
				if (videoBuffer) break;
			} catch {
				// Try next matching candidate GIF
			}
		}

		if (!videoBuffer) {
			try {
				const fallbackUrl = await fetchMarriageGif(this.client);
				const raw = await this.client.getBuffer(fallbackUrl);
				videoBuffer = await this.client.util.GIFBufferToVideoBuffer(raw);
			} catch {
				// Fall back to text caption if GIF fetch/conversion is unavailable
			}
		}

		if (videoBuffer) {
			return void M.reply(
				videoBuffer,
				MessageType.video,
				Mimetype.gif,
				[user1, user2],
				caption
			);
		}
		return void M.reply(caption, MessageType.text, undefined, [user1, user2]);
	};
}
