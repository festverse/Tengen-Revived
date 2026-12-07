import axios from 'axios';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { BOT_UA } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'brainly',
			aliases: ['br'],
			description: 'Gives you an answer/summary for the given question or topic.',
			category: 'educative',
			usage: `${client.config.prefix}brainly [question]`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void M.reply('Please provide me the question');
		const question = joined.trim();

		// 1. Try DuckDuckGo Instant Answer first
		try {
			const { data: ddg } = await axios.get<{
				AbstractText?: string;
				AbstractURL?: string;
				Answer?: string;
			}>(
				`https://api.duckduckgo.com/?q=${encodeURIComponent(question)}&format=json&no_html=1&skip_disambig=1`,
				{ headers: { 'User-Agent': BOT_UA }, timeout: 8_000 }
			);
			const answer = ddg.Answer || ddg.AbstractText;
			if (answer) {
				return void (await M.reply(
					`🔎 *Question*: *${question}*\n\n_*Answer*_: ${answer}${
						ddg.AbstractURL ? `\n\n🌐 *Source*: ${ddg.AbstractURL}` : ''
					}`
				));
			}
		} catch {
			// Fall back to Wikipedia
		}

		// 2. Search Wikipedia and return top article summary
		try {
			const { data: searchData } = await axios.get<{
				query?: { search?: Array<{ title: string }> };
			}>(
				`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(question)}&format=json`,
				{ headers: { 'User-Agent': BOT_UA }, timeout: 8_000 }
			);
			const topTitle = searchData.query?.search?.[0]?.title;
			if (!topTitle) {
				return void (await M.reply(`Sorry, couldn't find any answers for *${question}*.`));
			}
			const { data: summary } = await axios.get<{
				title?: string;
				extract?: string;
				content_urls?: { desktop?: { page?: string } };
			}>(
				`https://en.wikipedia.org/api/rest_v1/page/summary/${encodeURIComponent(topTitle)}`,
				{ headers: { 'User-Agent': BOT_UA }, timeout: 8_000 }
			);
			if (!summary.extract) {
				return void (await M.reply(`Sorry, couldn't find any answers for *${question}*.`));
			}
			await M.reply(
				`🔎 *Question*: *${question}*\n\n_*Answer (${summary.title || topTitle})*_:\n${summary.extract}${
					summary.content_urls?.desktop?.page
						? `\n\n🌐 *Source*: ${summary.content_urls.desktop.page}`
						: ''
				}`
			);
		} catch {
			await M.reply(`Sorry, couldn't find any Answers.`);
		}
	};
}
