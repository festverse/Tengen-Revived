import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { getEHentaiGalleryMeta, searchEHentaiGalleries } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import request from '../../lib/request';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'hsearch',
			description: 'Searches for doujin/hentai gallery details.',
			aliases: ['hs'],
			category: 'nsfw',
			usage: `${client.config.prefix}hsearch [title or e-hentai URL]`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!(await this.client.getGroupData(M.from)).nsfw) {
			return void M.reply(
				`This is not a NSFW group, Type ${this.client.config.prefix}act nsfw to enable it 🎈`
			);
		}
		if (!joined) return void (await M.reply(`Give me a title or gallery URL 🐱`));
		const query = joined.trim();

		try {
			const matches = await searchEHentaiGalleries(query);
			if (!matches.length) {
				return void (await M.reply(`Couldn't find any matching gallery for *${query}*.`));
			}
			const meta = await getEHentaiGalleryMeta(matches[0].gid, matches[0].token);
			if (!meta) {
				return void (await M.reply(`Couldn't load gallery metadata for *${query}*.`));
			}

			const caption =
				`🉐 *Title:* ${meta.title}\n` +
				`💮 *ID:* ${meta.gid}/${meta.token}\n` +
				`🏷 *Category:* ${meta.category}\n` +
				`📄 *Pages:* ${meta.filecount}\n` +
				`⭐ *Rating:* ${meta.rating}\n` +
				`👤 *Uploader:* ${meta.uploader}\n` +
				`🔖 *Tags:* ${meta.tags.slice(0, 8).join(', ') || 'None'}\n` +
				`🌐 *URL:* ${meta.url}`;

			const buffer = meta.thumb ? await request.buffer(meta.thumb).catch(() => null) : null;
			if (buffer) {
				return void (await M.reply(
					buffer,
					MessageType.image,
					undefined,
					undefined,
					caption
				));
			}
			await M.reply(caption);
		} catch {
			await M.reply('✖️ Something went wrong, please try again later ✖️');
		}
	};
}
