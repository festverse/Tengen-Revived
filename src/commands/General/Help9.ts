/** @format */

import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'help9',
			description: 'Displays the info',
			category: 'general',
			usage: `${client.config.prefix}tengen`,
			dm: true,
			aliases: ['h9', '?9', 'menu9'],
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const tengen = 'https://c.tenor.com/mA6IysO8K_sAAAPo/tengen-uzui-tengen.mp4';
		const p = this.client.config.prefix;
		const commands = [
			'blackpink',
			'christmas',
			'glitch',
			'devil',
			'horror',
			'harrypotter',
			'box',
			'candy',
			'crack',
			'deepsea',
			'fiction',
			'foggywindow',
			'metaldark',
			'thunder',
			'transformer',
			'graffitiart',
		];
		const list = commands.map((cmd) => `• \`${p}${cmd}\``).join('\n');
		return void this.client.sendMessage(M.from, { url: tengen }, MessageType.video, {
			quoted: M.WAMessage,
			mimetype: Mimetype.gif,
			caption: `> 🎨 *LOGO SECTION*\n\n${list}\n\n> *Note:* Use \`${p}help <command_name>\` to view the command info.`,
		});
	};
}
