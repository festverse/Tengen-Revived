import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { fetchGoogleTrendsRSS, normalizeCountryCode } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import request from '../../lib/request';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'trandinggoogle',
			aliases: ['tg', 'tgg', 'trendinggoogle'],
			description: 'Gives you the trending searches on Google for a country.',
			category: 'utils',
			usage: `${client.config.prefix}trandinggoogle [country code e.g. US, IN, JP]`,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		const countryInput = joined.trim() || 'US';
		const geo = normalizeCountryCode(countryInput, 'US');
		try {
			const trends = await fetchGoogleTrendsRSS(geo);
			if (!trends.length) {
				return void (await M.reply(`No trending searches returned for country *${geo}*.`));
			}

			const top = trends.slice(0, 5);
			const lines = top.map(
				(item, idx) =>
					`*(${idx + 1})* ${item.title}${item.traffic ? ` (${item.traffic})` : ''}\n${item.url}`
			);
			const caption = `📈 *Google Trending Searches (${geo})*\n\n${lines.join('\n\n')}`;

			const thumb = top.find((t) => t.picture)?.picture;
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
			await M.reply(caption);
		} catch (err) {
			await M.reply(
				`✖ Could not fetch Google Trends for *${geo}*: ${(err as Error).message}`
			);
		}
	};
}
