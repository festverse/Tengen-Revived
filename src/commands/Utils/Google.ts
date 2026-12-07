import axios from 'axios';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { IWebSearchResult, searchDuckDuckGoWeb } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

interface ICustomSearchResponse {
	items?: Array<{
		title?: string;
		link?: string;
		snippet?: string;
	}>;
}

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'google',
			aliases: ['g', 'search'],
			description: 'Search on the web',
			category: 'utils',
			usage: `${client.config.prefix}google [query]`,
			baseXp: 10,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void M.reply('Provide me a search term 🐱');
		const term = joined.trim();
		const gkey = this.client.config.gkey?.trim();
		const cx = process.env.GOOGLE_CX?.trim();
		let items: IWebSearchResult[] = [];

		if (gkey && cx) {
			try {
				const res = await axios.get<ICustomSearchResponse>(
					`https://www.googleapis.com/customsearch/v1?q=${encodeURIComponent(term)}&key=${encodeURIComponent(gkey)}&cx=${encodeURIComponent(cx)}`,
					{ timeout: 10_000 }
				);
				items = (res.data?.items || [])
					.filter((item) => Boolean(item.link))
					.map((item) => ({
						title: item.title || item.link || '',
						link: item.link || '',
						snippet: item.snippet || '',
					}));
			} catch {
				// Fall back to DuckDuckGo + Wikipedia search
			}
		}

		if (!items.length) {
			items = await searchDuckDuckGoWeb(term, 5);
		}

		if (!items.length) {
			return void (await M.reply(
				`No results found for *${term}*. (DuckDuckGo Instant Answer covers topics and summaries rather than full open-web search.)`
			));
		}

		const result = items
			.map(
				(item, i) =>
					`*📒${i + 1}. Title*: ${item.title}\n*💸 Link*: ${item.link}\n*🎯 Info*: ${item.snippet}`
			)
			.join('\n\n');
		await M.reply(`📈 Results of your search term *${term}*\n\n${result}`);
	};
}
