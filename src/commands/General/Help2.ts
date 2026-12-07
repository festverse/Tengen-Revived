/** @format */

import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'help2',
			description: 'Displays the info',
			category: 'general',
			usage: `${client.config.prefix}tengen`,
			dm: true,
			aliases: ['h2', '?2', 'menu2'],
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const tengen = 'https://c.tenor.com/MKNi6ZOGkCkAAAPo/tengen-uzui-tengen.mp4';
		const p = this.client.config.prefix;
		const commands = [
			'advice',
			'fact',
			'jail',
			'joke',
			'quote',
			'react',
			'rip',
			'ship',
			'meme',
			'trigger',
			'wanted',
			'trash',
			'question',
			'dare',
			'truth',
			'chat',
			'chess',
		];
		const list = commands.map((cmd) => `• \`${p}${cmd}\``).join('\n');
		return void this.client.sendMessage(M.from, { url: tengen }, MessageType.video, {
			quoted: M.WAMessage,
			mimetype: Mimetype.gif,
			caption: `> 🎉 *FUN SECTION*\n\n${list}\n\n> *Note:* Use \`${p}help <command_name>\` to view the command info.`,
		});
	};
}
