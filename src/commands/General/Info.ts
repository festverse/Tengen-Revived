import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'info',
			description: 'Will display the info the bot',
			category: 'general',
			usage: `${client.config.prefix}info`,
			baseXp: 0,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const pad = (s: number) => (s < 10 ? '0' : '') + s;
		const formatTime = (seconds: number) => {
			const hours = Math.floor(seconds / (60 * 60));
			const minutes = Math.floor((seconds % (60 * 60)) / 60);
			const secs = Math.floor(seconds % 60);
			return `${pad(hours)}:${pad(minutes)}:${pad(secs)}`;
		};
		const uptime = () => formatTime(process.uptime());
		await M.reply(
			`*—+[ 𝙏𝙀𝙉𝙂𝙀𝙉 𝙐𝙕𝙐𝙄 ]+—*\n\n🔮 *Groups: ${
				this.client.chats.all().filter((chat) => chat.jid.endsWith('g.us')).length
			}*\n\n🔰 *Uptime:${uptime()}*\n\n*🤖 Bots:* 1\n\n*📑 commands:* ${this.handler.commands.size}`
		);
	};
}
