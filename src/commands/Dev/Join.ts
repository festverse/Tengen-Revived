import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'join',
			description: 'Bot Joins the group',
			category: 'dev',
			dm: true,
			usage: `${client.config.prefix}join`,
			modsOnly: true,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		if (!M.urls.length) return void M.reply('Link?');
		const url = M.urls.find((url) => url.includes('chat.whatsapp.com'));
		if (!url) return void M.reply('No WhatsApp Invite URLs found in your message');
		if (this.client.config.mods?.includes(M.sender.jid)) {
			const groups = this.client.chats
				.all()
				.filter((chat) => chat.jid.endsWith('g.us'))
				.map((chat) => chat.jid);
			const code = url.match(/chat\.whatsapp\.com\/([A-Za-z0-9]+)/i)?.[1];
			if (!code) return void M.reply('No valid WhatsApp Invite code found in URL');
			const inviteInfo = await this.client.sock?.groupGetInviteInfo(code).catch(() => null);
			if (inviteInfo?.id && groups.includes(inviteInfo.id)) {
				return void M.reply('Already there');
			}
			const { status, gid } = await this.client
				.acceptInvite(code)
				.catch(() => ({ status: 401, gid: '' }));
			if (status === 401)
				return void M.reply('Cannot join group. Maybe, I was removed from there before');
			if (groups.includes(gid)) return void M.reply('Already there');
			return void M.reply(
				`Joined ${(await this.client.fetchGroupMetadataFromWA(gid)).subject}`
			);
		}
	};
}
