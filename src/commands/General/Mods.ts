/** @format */

import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'mods',
			description: 'Generally used to check if bot is Up',
			category: 'general',
			usage: `${client.config.prefix}mods`,
			dm: true,
			aliases: ['moderators', 'mod', 'owner'],
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const tengen = 'https://c.tenor.com/4WE8RVRWiNcAAAPo/kimetsu-no-yaiba-demon-slayer.mp4';
		return void this.client.sendMessage(M.from, { url: tengen }, MessageType.video, {
			quoted: M.WAMessage,
			mimetype: Mimetype.gif,
			caption: `🏮 ᴍᴏᴅᴇʀᴀᴛᴏʀꜱ\n
╰• Fest
🎗ᴄᴏɴᴛᴀᴄᴛ: wa.me/916353179092?text=𝙃𝙚𝙡𝙡𝙤+Fest
💻ɢɪᴛʜᴜʙ: https://github.com/festverse

──────────────────
🅂🅄🄿🄿🄾🅁🅃 🄶🅁🄾🅄🄿                                        
🎗 ᴛʏᴘᴇ #sᴜᴘᴘᴏʀᴛ ᴀɴᴅ ʙᴏᴛ ᴡɪʟʟ sᴇɴᴅ sᴜᴘᴘᴏʀᴛ ɢʀᴏᴜᴘ ʟɪɴᴋ ɪɴ ʏᴏᴜʀ ᴅᴍ!!!
•━━━ ✽ • ✽ ━━━•`,
		});
	};
}
