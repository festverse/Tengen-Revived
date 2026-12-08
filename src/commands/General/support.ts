import { MessageType } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

const SUPPORT_TEXT = `*TENGEN'S SUPPORT GROUP 🌸*

*🉐 Info :* Jᴏɪɴ Oᴜʀ Sᴜᴘᴘᴏʀᴛ Gʀᴏᴜᴘ Tᴏ Aᴅᴅ Oᴜʀ Bᴏᴛ Iɴ Yᴏᴜʀ Gʀᴏᴜᴘ Oʀ Yᴏᴜ Cᴀɴ Asᴋ Aɴʏ Qᴜᴇʀʏ Rᴇɢᴀʀᴅɪɴɢ Tʜʀ Bᴏᴛ!!

*🎯 Rules :*
- Fᴏʟʟᴏᴡ Tʜᴇ Gʀᴏᴜᴘ Rᴜʟᴇs
- Fᴏʟʟᴏᴡ Tʜᴇ Aᴅᴍɪɴs
- Dᴏɴᴛ Mɪssʙᴇʜᴀᴠᴇ Wɪᴛʜ Aɴʏ Mᴇᴍʙᴇʀs

*🧣 Tittle: 『 Tengen Uzui 』🎈*

*✉ Invite:* https://chat.whatsapp.com`;

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'support',
			aliases: ['sup'],
			description: 'Get our support group link',
			category: 'general',
			usage: `${client.config.prefix}support`,
			baseXp: 10,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const banner = this.client.assets.get('supp');
		if (banner) {
			await this.client.sendMessage(M.sender.jid, banner, MessageType.image, {
				caption: SUPPORT_TEXT,
			});
		} else {
			await this.client.sendMessage(M.sender.jid, SUPPORT_TEXT, MessageType.text);
		}
		return void M.reply('_*Sent you a personal message regarding this 🎈*_');
	};
}
