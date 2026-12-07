import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { pickBestAniListMedia } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';
import { Anime } from 'mailist';
import request from '../../lib/request';
import { MessageType } from '../../lib/BaileysCompat';
import malScraper from 'mal-scraper';

interface IMailistAnimeItem {
	title?: { romaji?: string; english?: string; userPreferred?: string };
	format?: string;
	status?: string;
	genres?: string[];
	startDate?: { day?: number; month?: number; year?: number };
	season?: string;
	duration?: number;
	isAdult?: boolean;
	coverImage?: { large?: string };
	siteUrl?: string;
	description?: string;
}

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'anime',
			description: `Gives you the data of the given anime from MyAnimeList.`,
			aliases: ['ani', 'a'],
			category: 'weeb',
			usage: `${client.config.prefix}anime [title]`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void (await M.reply(`Give me an anime title to search, Baka!`));
		const tengen = joined.trim();
		const client = new Anime();
		const [malResult, aniResult] = await Promise.allSettled([
			malScraper.getInfoFromName(tengen),
			client.anime(tengen),
		]);
		const anime = malResult.status === 'fulfilled' ? malResult.value : null;
		const rawResults: IMailistAnimeItem[] =
			aniResult.status === 'fulfilled' ? aniResult.value?.data?.anime?.results || [] : [];
		const picked = pickBestAniListMedia(rawResults, tengen, 'TV');
		if (!anime && !picked) {
			return void (await M.reply(`Couldn't find any matching anime.`));
		}

		const titleText = picked?.title?.romaji || picked?.title?.english || anime?.title || tengen;
		const premiered = picked?.startDate?.year
			? `${picked.startDate.day || '?'}-${picked.startDate.month || '?'}-${picked.startDate.year}`
			: anime?.premiered || 'Unknown';

		let text = '';
		text += `🎀 *Title: ${titleText}*\n`;
		text += `🎋 *Format: ${picked?.format || anime?.type || 'Unknown'}*\n`;
		text += `📈 *Status: ${picked?.status || anime?.status || 'Unknown'}*\n`;
		text += `💮 *Genres: ${(picked?.genres || anime?.genres || []).join(', ') || 'None'}*\n`;
		text += `✨ *Based on: ${anime?.source || 'Unknown'}*\n`;
		text += `📍 *Studios: ${(anime?.studios || []).join(', ') || 'Unknown'}*\n`;
		text += `🍥 *Producers: ${(anime?.producers || []).join(', ') || 'Unknown'}*\n`;
		text += `🔅 *Premiered on: ${premiered}*\n`;
		text += `🎐 *Season: ${picked?.season || 'Unknown'}*\n`;
		text += `🌟 *Score: ${anime?.score || 'N/A'}*\n`;
		text += `💎 *Rating: ${anime?.rating || 'N/A'}*\n`;
		text += `🏅 *Rank: ${anime?.ranked || 'N/A'}*\n`;
		text += `💫 *Popularity: ${anime?.popularity || 'N/A'}*\n`;
		text += `🎗 *Duration: ${picked?.duration ? `${picked.duration}min/episode` : anime?.duration || 'Unknown'}*\n`;
		text += `🚫 *Eechi: ${picked?.isAdult ?? false}*\n\n`;
		text += `♦️ *Trailer: ${anime?.trailer || 'None'}*\n\n`;
		text += `🌐 *URL: ${picked?.siteUrl || anime?.url || ''}*\n\n`;
		text += `❄ *Description:* ${anime?.synopsis || picked?.description || ''}`;

		const imgUrl = picked?.coverImage?.large || anime?.picture || '';
		const buffer = imgUrl ? await request.buffer(imgUrl).catch(() => null) : null;
		if (buffer) {
			await M.reply(buffer, MessageType.image, undefined, undefined, text, undefined).catch(
				() => M.reply(text)
			);
			return;
		}
		await M.reply(text);
	};
}
