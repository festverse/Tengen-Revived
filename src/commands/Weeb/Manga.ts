import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { pickBestAniListMedia } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';
import { Manga } from 'mailist';
import request from '../../lib/request';
import { MessageType } from '../../lib/BaileysCompat';

interface IMailistMangaItem {
	title?: { romaji?: string; english?: string; userPreferred?: string };
	status?: string;
	format?: string;
	genres?: string[];
	volumes?: number | null;
	chapters?: number | null;
	startDate?: { day?: number; month?: number; year?: number };
	isAdult?: boolean;
	meanScore?: number | null;
	siteUrl?: string;
	description?: string;
	coverImage?: { large?: string };
}

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'manga',
			description: `Gives you the data of the given manga from MyAnimeList.`,
			aliases: ['mnga'],
			category: 'weeb',
			usage: `${client.config.prefix}manga [title]`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void (await M.reply(`Give me a manga title 🐱`));
		const tengen = joined.trim();
		const get = new Manga();
		let results: IMailistMangaItem[] = [];
		try {
			const search = await get.manga(tengen);
			results = search?.data?.anime?.results || [];
		} catch {
			return void (await M.reply(`Couldn't find any matching manga title.`));
		}
		const picked = pickBestAniListMedia(results, tengen, 'MANGA');
		if (!picked) return void (await M.reply(`Couldn't find any matching manga title.`));

		const published = picked.startDate?.year
			? `${picked.startDate.day || '?'}-${picked.startDate.month || '?'}-${picked.startDate.year}`
			: 'Unknown';
		let text = '';
		text += `🎀 *Title: ${picked.title?.romaji || picked.title?.english || tengen}*\n`;
		text += `📈 *Status: ${picked.status || 'Unknown'}*\n`;
		text += `🎋 *Format: ${picked.format || 'MANGA'}*\n`;
		text += `💮 *Genres: ${(picked.genres || []).join(', ') || 'None'}*\n`;
		text += `🌸 *Total Volumes: ${picked.volumes ?? 'Ongoing/Unknown'}*\n`;
		text += `🎗 *Total Chapters: ${picked.chapters ?? 'Ongoing/Unknown'}*\n`;
		text += `✨ *Published on: ${published}*\n`;
		text += `🚫 *Eechi: ${picked.isAdult ?? false}*\n`;
		text += `🌟 *Score: ${picked.meanScore ?? 'N/A'}*\n\n`;
		text += `🌐 *URL: ${picked.siteUrl || ''}*\n\n`;
		text += `❄️ *Description:* ${picked.description || ''}`;

		const coverUrl = picked.coverImage?.large || '';
		const buffer = coverUrl ? await request.buffer(coverUrl).catch(() => null) : null;
		if (buffer) {
			await M.reply(buffer, MessageType.image, undefined, undefined, text, undefined).catch(
				() => M.reply(text)
			);
			return;
		}
		await M.reply(text);
	};
}
