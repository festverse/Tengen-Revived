/** @format */

import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'help8',
			description: 'Displays the info',
			category: 'general',
			usage: `${client.config.prefix}tengen`,
			dm: true,
			aliases: ['h8', '?8', 'menu8'],
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const tengen = 'https://c.tenor.com/C0kiGs0mV-kAAAPo/tengen-uzui-tengen.mp4';
		const p = this.client.config.prefix;
		const commands = [
			'anal',
			'blowjob',
			'hsearch',
			'maid',
			'masturbation',
			'nhentai',
			'nsfwkitsune',
			'nsfwloli',
			'nsfwpaper',
			'nsfwneko',
			'nsfwwaifu',
			'pussy',
			'rhentai',
			'thighs',
		];
		const list = commands.map((cmd) => `• \`${p}${cmd}\``).join('\n');
		return void this.client.sendMessage(M.from, { url: tengen }, MessageType.video, {
			quoted: M.WAMessage,
			mimetype: Mimetype.gif,
			caption: `> 🔞 *NSFW SECTION*\n\n${list}\n\n> *Note:* Use \`${p}help <command_name>\` to view the command info.`,
		});
	};
}
