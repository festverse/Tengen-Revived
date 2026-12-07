import axios from 'axios';
import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { getEHentaiGalleryMeta, searchEHentaiGalleries } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import request from '../../lib/request';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'rhentai',
			description: 'Recommend you a random hentai doujin or artwork.',
			aliases: ['rh'],
			category: 'nsfw',
			usage: `${client.config.prefix}rhentai`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		if (!(await this.client.getGroupData(M.from)).nsfw) {
			return void M.reply(
				`This is not a NSFW group, Type ${this.client.config.prefix}act nsfw to enable it 🎈`
			);
		}

		try {
			const matches = await searchEHentaiGalleries('language:english');
			if (matches.length) {
				const pick = matches[Math.floor(Math.random() * Math.min(matches.length, 15))];
				const meta = await getEHentaiGalleryMeta(pick.gid, pick.token);
				if (meta) {
					const caption =
						`🉐 *Name*: ${meta.title}\n` +
						`🏷 *Category*: ${meta.category}\n` +
						`📄 *Pages*: ${meta.filecount}\n` +
						`📖 *ID*: ${meta.gid}/${meta.token}\n` +
						`⭐ *Rating*: ${meta.rating}\n` +
						`🔖 *Tags*: ${meta.tags.slice(0, 6).join(', ') || 'None'}\n` +
						`🌐 *URL*: ${meta.url}`;
					const buffer = meta.thumb
						? await request.buffer(meta.thumb).catch(() => null)
						: null;
					if (buffer) {
						return void (await M.reply(
							buffer,
							MessageType.image,
							undefined,
							undefined,
							caption
						));
					}
					return void (await M.reply(caption));
				}
			}
		} catch {
			// Fall back to nekobot image
		}

		try {
			const { data } = await axios.get<{ message?: string }>(
				'https://nekobot.xyz/api/image?type=hentai',
				{ timeout: 8_000 }
			);
			if (data?.message) {
				const buffer = await request.buffer(data.message).catch(() => null);
				if (buffer) return void (await M.reply(buffer, MessageType.image));
			}
		} catch {
			// Handled below
		}

		await M.reply('Could not fetch recommendation right now. Please try again later.');
	};
}
