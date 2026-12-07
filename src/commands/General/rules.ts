import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

const RULES_TEXT = `---「𝙇𝙤𝙤𝙠 𝙖𝙩 𝙢𝙮 𝙧𝙪𝙡𝙚𝙨 𝙗𝙚𝙛𝙤𝙧𝙚 𝙪𝙨𝙞𝙣𝙜 𝙢𝙚, 𝘽𝙤𝙮 ☣️」---

(っ◔◡◔)っ𝙵𝙾𝙻𝙻𝙾𝚆 𝚃𝙷𝙴 𝚁𝚄𝙻𝙴𝚂 𝙲𝙰𝚁𝙴𝙵𝚄𝙻𝙻𝚈 🔖

⎆ ᴀꜱᴋ ᴍᴇ ꜱᴜᴘ ꜰᴏʀ ᴛʜᴇ ᴏꜰꜰɪᴄɪᴀʟ ɢʀᴏᴜᴘ ʟɪɴᴋ
⎆ ɪꜰ ʏᴏᴜ ʜᴀᴠᴇ ᴀɴʏ Qᴜᴇʀɪᴇꜱ ᴜꜱᴇ ᴍᴏᴅꜱ ᴛᴏ ᴄᴏɴᴛᴀᴄᴛ ᴍʏ ᴏᴡɴᴇʀꜱ
⎆ ᴅᴏɴ'ᴛ ꜱᴛʀᴜɢɢʟᴇ ᴡʜɪʟᴇ ᴜꜱɪɴɢ ᴄᴏᴍᴍᴀɴᴅꜱ, ᴜꜱᴇ ʜᴇʟᴘ ᴛᴏ ɢᴇᴛ ʜᴇʟᴘ ʟɪꜱᴛ
⎆ ᴅᴏɴ'ᴛ ꜱᴘᴀᴍ ᴛʜʀᴏᴜɢʜ ᴛʜᴇ ᴄᴏᴍᴍᴀɴᴅꜱ. ɪꜰ ɪ'ᴍ ɴᴏᴛ ʀᴇꜱᴘᴏɴᴅɪɴɢ, ɪᴛ ᴍᴇᴀɴꜱ ɪ'ᴍ ᴏꜰꜰʟɪɴᴇ ᴏʀ ᴍʏ ꜱᴇʀᴠᴇʀ'ꜱ ᴅᴏᴡɴ
⎆ ᴅᴏɴ'ᴛ ᴍᴇꜱꜱᴀɢᴇ ᴍᴇ ɪɴ ᴘʀɪᴠᴀᴛᴇ ᴄʜᴀᴛ

 *📝 ＮＯＴＥ: REMEMBER TO KEEP RULES IN MIND OTHERWISE YOU'LL BE BANNED IN NO TIME 🚫*

❢◥ ▬▬▬ ◆ 𝙒𝙚 𝙜𝙤 𝙛𝙡𝙖𝙢𝙗𝙤𝙮𝙖𝙣𝙩𝙡𝙮 𝙛𝙧𝙤𝙢 𝙣𝙤𝙬 𝙤𝙣! ▬▬▬ ◤❢`;

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'rule',
			description: 'Get rules list',
			aliases: ['rules'],
			category: 'general',
			usage: `${client.config.prefix}rules`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const banner = this.client.assets.get('supp') || this.client.assets.get('404');
		if (banner) {
			return void (await M.reply(
				banner,
				MessageType.image,
				undefined,
				undefined,
				RULES_TEXT
			));
		}
		await M.reply(RULES_TEXT);
	};
}
