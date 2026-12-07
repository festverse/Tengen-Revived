import axios from 'axios';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { generateGeminiReply } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

const TENGEN_REPLIES = [
	'_*Flamboyant! Now ask me something worthy of the Sound Hashira! 🌸*_',
	'_*You speak with confidence, I like it! Stay flashy! ✨*_',
	'_*A shinobi handles every challenge with pure flamboyance! 🔥*_',
	'_*Haha! Keep that energy going—nothing can match my flashiness! 💎*_',
];

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'tengen',
			description: 'Chat with Tengen.',
			aliases: ['uzui', 'tu'],
			category: 'fun',
			usage: `${client.config.prefix}tengen (text)`,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void M.reply('_*Flamboyant 🌸*_');
		const input = joined.trim();

		// 1. Optional Gemini API key support
		const geminiReply = await generateGeminiReply(input);
		if (geminiReply) {
			return void (await M.reply(`_*🎈 Tengen Uzui:*_ ${geminiReply}`));
		}

		// 2. BrainShop CHAT_BOT_URL fallback if configured
		if (this.client.config.chatBotUrl) {
			try {
				const myUrl = new URL(this.client.config.chatBotUrl);
				const params = myUrl.searchParams;
				const res = await axios.get<{ cnt?: string }>(
					`http://api.brainshop.ai/get?bid=${encodeURIComponent(
						params.get('bid') || ''
					)}&key=${encodeURIComponent(params.get('key') || '')}&uid=${encodeURIComponent(
						M.sender.jid
					)}&msg=${encodeURIComponent(input)}`,
					{ timeout: 8_000 }
				);
				if (res.data?.cnt) {
					return void (await M.reply(`_*🎈 Tengen Uzui:*_ ${res.data.cnt}`));
				}
			} catch {
				// Fall through to in-character fallback
			}
		}

		// 3. Deterministic in-character fallback
		const lower = input.toLowerCase();
		let text: string;
		if (/\b(hi|hello|hey|yo|konichiwa)\b/.test(lower)) {
			text = `_*🎈 Tengen Uzui:*_ Konichiwa, ${M.sender.username}! Ready to do something flamboyant today?`;
		} else if (lower.includes('?')) {
			text = `_*🎈 Tengen Uzui:*_ The flashy answer to "${input}" is simple: tackle it head-on with 100% style!`;
		} else {
			const pick = TENGEN_REPLIES[Math.floor(Math.random() * TENGEN_REPLIES.length)];
			text = `_*🎈 Tengen Uzui:*_ ${pick.replace(/^_\*|\*_$/g, '')}`;
		}
		await M.reply(text);
	};
}
