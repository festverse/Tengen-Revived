/** @format */

import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'help7',
			description: 'Displays the info',
			category: 'general',
			usage: `${client.config.prefix}tengen`,
			dm: true,
			aliases: ['h7', '?7', 'menu7'],
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const tengen = 'https://c.tenor.com/4kkK_jH4oZwAAAPo/tengen-uzui-gyutaro.mp4';
		const p = this.client.config.prefix;
		const commands = [
			'activate',
			'add',
			'close',
			'deactivate',
			'delete',
			'demote',
			'everyone',
			'groupchange',
			'open',
			'promote',
			'purge',
			'remove',
			'revoke',
			'antivirtex',
		];
		const list = commands.map((cmd) => `• \`${p}${cmd}\``).join('\n');
		return void this.client.sendMessage(M.from, { url: tengen }, MessageType.video, {
			quoted: M.WAMessage,
			mimetype: Mimetype.gif,
			caption: `> 🛡️ *MODERATION SECTION*\n\n${list}\n\n> *Note:* Use \`${p}help <command_name>\` to view the command info.`,
		});
	};
}
