/** @format */

import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'help1',
			description: 'Displays the info',
			category: 'general',
			usage: `${client.config.prefix}tengen`,
			dm: true,
			aliases: ['h1', '?1', 'menu1'],
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const tengen = 'https://c.tenor.com/qmNcRQbSm_QAAAPo/tengen-uzui-tengen.mp4';
		const p = this.client.config.prefix;
		const commands = [
			'anime',
			'animepaper',
			'animequote',
			'ameme',
			'character',
			'cosplay',
			'genshincharacter',
			'haigusha',
			'kitsune',
			'loli',
			'manga',
			'neko',
			'pokemon',
			'recommend',
			'rpaper',
			'waifu',
			'infowaifu',
			'wallpaper',
		];
		const list = commands.map((cmd) => `• \`${p}${cmd}\``).join('\n');
		return void this.client.sendMessage(M.from, { url: tengen }, MessageType.video, {
			quoted: M.WAMessage,
			mimetype: Mimetype.gif,
			caption: `> ⛩️ *WEEB SECTION*\n\n${list}\n\n> *Note:* Use \`${p}help <command_name>\` to view the command info.`,
		});
	};
}
