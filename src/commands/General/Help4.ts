/** @format */

import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'help4',
			description: 'Displays the info',
			category: 'general',
			usage: `${client.config.prefix}tengen`,
			dm: true,
			aliases: ['h4', '?4', 'menu4'],
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const tengen = 'https://c.tenor.com/f2gR6feBeboAAAPo/tengen-uzui.mp4';
		const p = this.client.config.prefix;
		const commands = [
			'take',
			'blur',
			'doggo',
			'getgif',
			'google',
			'kitten',
			'ppcouple',
			'retrieve',
			'screenshot',
			'sticker',
			'subred',
			'trandinggoogle',
			'trandingyt',
			'translate',
			'wikipedia',
			'stickerserach',
			'github',
			'circle',
		];
		const list = commands.map((cmd) => `• \`${p}${cmd}\``).join('\n');
		return void this.client.sendMessage(M.from, { url: tengen }, MessageType.video, {
			quoted: M.WAMessage,
			mimetype: Mimetype.gif,
			caption: `> 🛠️ *UTILS SECTION*\n\n${list}\n\n> *Note:* Use \`${p}help <command_name>\` to view the command info.`,
		});
	};
}
