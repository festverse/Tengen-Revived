import axios from 'axios';
import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { fetchGoogleTrendsRSS, normalizeCountryCode } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import YT from '../../lib/YT';
import request from '../../lib/request';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'trandingyt',
			aliases: ['ty', 'tyt', 'trendingyt'],
			description: 'Gives you popular/trending YouTube videos for a country.',
			category: 'utils',
			usage: `${client.config.prefix}trandingyt [country code e.g. US, IN, JP]`,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		const geo = normalizeCountryCode(joined.trim() || 'US', 'US');

		// 1. Official YouTube Data API v3 mostPopular videos if GOOGLE_API_KEY is configured
		if (this.client.config.gkey) {
			try {
				const { data } = await axios.get<{
					items?: Array<{
						id: string;
						snippet?: {
							title?: string;
							channelTitle?: string;
							publishedAt?: string;
							thumbnails?: { high?: { url?: string }; default?: { url?: string } };
						};
						statistics?: {
							viewCount?: string;
							likeCount?: string;
							commentCount?: string;
						};
					}>;
				}>(
					`https://www.googleapis.com/youtube/v3/videos?part=snippet,statistics&chart=mostPopular&regionCode=${encodeURIComponent(geo)}&maxResults=5&key=${encodeURIComponent(this.client.config.gkey)}`,
					{ timeout: 10_000 }
				);
				const items = data.items || [];
				if (items.length) {
					const lines = items.map((v, idx) => {
						const url = `https://youtu.be/${v.id}`;
						return (
							`*(${idx + 1})* ${v.snippet?.title || 'Untitled'}\n` +
							`${url}\n` +
							`📺 ${v.snippet?.channelTitle || 'Unknown'} | 👀 ${Number(
								v.statistics?.viewCount || 0
							).toLocaleString()} views | 👍 ${Number(
								v.statistics?.likeCount || 0
							).toLocaleString()}`
						);
					});
					const thumb =
						items[0].snippet?.thumbnails?.high?.url ||
						items[0].snippet?.thumbnails?.default?.url;
					const caption = `🔥 *Popular YouTube Videos (${geo})*\n\n${lines.join('\n\n')}`;
					const buffer = thumb ? await request.buffer(thumb).catch(() => null) : null;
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
			} catch {
				// Fall through to key-free Google Trends + yt-search fallback
			}
		}

		// 2. Keyless fallback: fetch Google Trends for region + look up top YouTube videos via YT.search
		try {
			const trends = await fetchGoogleTrendsRSS(geo);
			if (!trends.length) {
				return void (await M.reply(`Could not fetch trending topics for *${geo}*.`));
			}

			const entries: Array<{
				title: string;
				url: string;
				channel: string;
				views: number;
				meta: string;
				thumbnail: string;
			}> = [];
			for (const trend of trends.slice(0, 4)) {
				const videos = await YT.search(trend.title, 1);
				const top = videos?.[0];
				if (top) {
					entries.push({
						title: top.title,
						url: top.url,
						channel: top.author,
						views: top.views,
						meta: top.ago || top.timestamp,
						thumbnail: top.thumbnail || '',
					});
				}
				if (entries.length >= 3) break;
			}

			if (!entries.length) {
				return void (await M.reply(`No trending YouTube videos found for *${geo}*.`));
			}

			const caption =
				`🔥 *Trending on YouTube (${geo})*\n\n` +
				entries
					.map(
						(v, i) =>
							`*(${i + 1})* ${v.title}\n${v.url}\n📺 ${v.channel} | ⏱ ${v.meta} | 👀 ${v.views.toLocaleString()} views`
					)
					.join('\n\n');
			const buffer = entries[0].thumbnail
				? await request.buffer(entries[0].thumbnail).catch(() => null)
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
			await M.reply(caption);
		} catch (err) {
			await M.reply(`✖ Error fetching YouTube trends: ${(err as Error).message}`);
		}
	};
}
