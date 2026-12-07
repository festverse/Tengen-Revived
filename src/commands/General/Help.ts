/** @format */

import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'help',
			description: 'Displays the info',
			category: 'general',
			usage: `${client.config.prefix}tengen`,
			dm: true,
			aliases: ['h', '?', 'menu'],
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const n = [
			'./assets/menu-uzui/tengen-help1.mp4',
			'./assets/menu-uzui/tengen-help2.mp4',
			'./assets/menu-uzui/tengen-help3.mp4',
			'./assets/menu-uzui/tengen-help4.mp4',
		];
		const pain = n[Math.floor(Math.random() * n.length)];
		const p = this.client.config.prefix;
		return void this.client.sendMessage(M.from, { url: pain }, MessageType.video, {
			quoted: M.WAMessage,
			mimetype: Mimetype.gif,
			caption: `👋🏻 *Konichiwa! @${M.sender.username}*
I'm The Flamboyant *Tengen Uzui* ⛓️
My Prefix Is: \`${p}\`

> *Rules*
> 1. Don't call me to avoid blocking.
> 2. Don't spam in DM to avoid blocking.

━━━━━━ *MY HELP LIST* ━━━━━━

⛩️ *WEEB*
• *Description:* By using this you'll be redirected to anime, manga section.
• *Usage:* \`${p}help1\` [\`${p}h1\`]

🎉 *FUN*
• *Description:* By using this you'll be redirected to fun section.
• *Usage:* \`${p}help2\` [\`${p}h2\`]

📌 *GENERAL*
• *Description:* By using this you'll be redirected to general section.
• *Usage:* \`${p}help3\` [\`${p}h3\`]

🛠️ *UTILS*
• *Description:* By using this you'll be redirected to utils section.
• *Usage:* \`${p}help4\` [\`${p}h4\`]

🎵 *MEDIA*
• *Description:* By using this you'll be redirected to media section.
• *Usage:* \`${p}help5\` [\`${p}h5\`]

📚 *EDUCATIVE*
• *Description:* By using this you'll be redirected to educative section.
• *Usage:* \`${p}help6\` [\`${p}h6\`]

🛡️ *MODERATION*
• *Description:* By using this you'll be redirected to moderation section.
• *Usage:* \`${p}help7\` [\`${p}h7\`]

🔞 *NSFW*
• *Description:* By using this you'll be redirected to nsfw section.
• *Usage:* \`${p}help8\` [\`${p}h8\`]

🎨 *LOGO*
• *Description:* By using this you'll be redirected to logo section.
• *Usage:* \`${p}help9\` [\`${p}h9\`]

- ｢ ᴛᴇɴɢᴇɴ-ᴜᴢᴜɪ ｣`,
		});
	};
}
