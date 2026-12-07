import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ICommand, IParsedArgs, ISimplifiedMessage } from '../../typings';
import { MessageType } from '../../lib/BaileysCompat';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: '2help',
			description: 'Displays the help menu or shows the info of the command provided',
			category: 'general',
			usage: `${client.config.prefix}help (command_name)`,
			aliases: ['2h'],
		});
	}

	run = async (M: ISimplifiedMessage, parsedArgs: IParsedArgs): Promise<void> => {
		const n = [
			'https://blogger.googleusercontent.com/img/a/AVvXsEgZZfS5RpxWpTyevvmlXOnrjNYIwGJz68-vntUgY3SIWbrCk7hJgni3Er_2YCcdDt33lyaOo54ZZ6BLubiP8OcojNUP67FuDaMOMhcjY95bQkPI3mMI3Rb4WSEHFC7wdcl6oBcAmaNTcY0P1c550XV97lpbALC6d-vjbJAlIyrIcuCOkh4d5-M0WoOP=s1280',
		];
		const tengen = n[Math.floor(Math.random() * n.length)];
		if (!parsedArgs.joined) {
			const commands = this.handler.commands.keys();
			const categories: { [key: string]: ICommand[] } = {};
			for (const command of commands) {
				const info = this.handler.commands.get(command);
				if (!command) continue;
				if (!info?.config?.category || info.config.category === 'dev') continue;
				if (Object.keys(categories).includes(info.config.category))
					categories[info.config.category].push(info);
				else {
					categories[info.config.category] = [];
					categories[info.config.category].push(info);
				}
			}
			let text = `👋🏻 *Konichiwa! ${M.sender.username}*\n\n`;
			const keys = Object.keys(categories);
			for (const key of keys) {
				const emoji = this.categoryEmojis[key] || '🔥';
				const list = categories[key].map((command) => command.config?.command).join('\n');
				text += `> ${emoji} *${this.client.util.capitalize(key)}*\n\`\`\`${list}\`\`\`\n\n`;
			}
			return void this.client.sendMessage(M.from, { url: tengen }, MessageType.image, {
				quoted: M.WAMessage,
				caption: `${text}> 📝 *Note:* Use \`${this.client.config.prefix}help <command_name>\` to view the command info.`,
			});
		}

		const key = parsedArgs.joined.toLowerCase();
		const command = this.handler.commands.get(key) || this.handler.aliases.get(key);
		if (!command) return void M.reply(`No Command of Alias Found | "${key}"`);
		const state = await this.client.DB.disabledcommands.findOne({
			command: command.config.command,
		});
		const aliases = command.config.aliases?.length
			? `\n• *Aliases:* ${command.config.aliases.map(this.client.util.capitalize).join(', ')}`
			: '';
		const usage = command.config?.usage ? `\`${command.config.usage}\`` : 'None';
		M.reply(
			`> 🚀 *Command:* ${this.client.util.capitalize(command.config?.command)}\n\n` +
				`• *Status:* ${state ? 'Disabled' : 'Available'}\n` +
				`• *Category:* ${this.client.util.capitalize(command.config?.category || '')}${aliases}\n` +
				`• *Group Only:* ${this.client.util.capitalize(JSON.stringify(!command.config.dm))}\n` +
				`• *Usage:* ${usage}\n` +
				`• *Description:* ${command.config?.description || ''}`
		);
	};

	categoryEmojis: Record<string, string> = {
		weeb: '⛩️',
		fun: '🎉',
		general: '📌',
		utils: '🛠️',
		media: '🎵',
		educative: '📚',
		moderation: '🛡️',
		nsfw: '🔞',
		logo: '🎨',
		coding: '💻',
		games: '🎮',
	};
}
