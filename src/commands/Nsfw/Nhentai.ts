import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import {
	buildPdfFromImages,
	fetchEHentaiPageImages,
	getEHentaiGalleryMeta,
	searchEHentaiGalleries,
} from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'nhentai',
			description: 'Generates a preview PDF for a doujin search term or e-hentai ID/URL.',
			aliases: ['nh'],
			category: 'nsfw',
			usage: `${client.config.prefix}nh [title or gid/token]`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!(await this.client.getGroupData(M.from)).nsfw) {
			return void M.reply(
				`This is not a NSFW group, Type ${this.client.config.prefix}act nsfw to enable it 🎈`
			);
		}
		const term = joined.trim();
		if (!term) return void M.reply('Provide a search title or e-hentai gallery ID/URL 💋');

		try {
			const matches = await searchEHentaiGalleries(term);
			if (!matches.length) {
				return void M.reply(`Couldn't find any matching doujin for *${term}*`);
			}
			const { gid, token } = matches[0];
			const meta = await getEHentaiGalleryMeta(gid, token);
			if (!meta) return void M.reply(`Couldn't load gallery metadata`);

			await M.reply(
				`🆔 *ID*: ${gid}/${token}\n🌵 *Title*: ${meta.title}\n🏷 *Category*: ${meta.category}\n📄 *Total Pages*: ${meta.filecount}\n⏳ Building PDF preview (first 8 pages)...`
			);

			const images = await fetchEHentaiPageImages(gid, token, 8);
			if (!images.length) return void M.reply('Could not download gallery pages.');

			const pdfBuffer = await buildPdfFromImages(images);
			const safeName = `${meta.title.replace(/[^a-zA-Z0-9_-]+/g, '_').slice(0, 48) || gid}.pdf`;
			await this.client.sendMessage(M.from, pdfBuffer, MessageType.document, {
				mimetype: Mimetype.pdf,
				filename: safeName,
				quoted: M.WAMessage,
			});
		} catch (error) {
			console.error(error);
			await M.reply('Sorry, something went wrong generating the doujin PDF.');
		}
	};
}
