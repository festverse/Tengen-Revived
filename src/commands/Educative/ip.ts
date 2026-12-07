import axios from 'axios';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'ip',
			description: 'Gives you the geolocation info of the given IP address.',
			aliases: ['iplookup'],
			category: 'educative',
			usage: `${client.config.prefix}ip [ip_address]`,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void M.reply('Provide an IP address to look up, Baka!');
		const ip = joined.trim();
		try {
			const { data } = await axios.get<{
				success: boolean;
				message?: string;
				ip: string;
				type: string;
				continent_code: string;
				continent: string;
				country: string;
				region: string;
				city: string;
				connection?: { isp?: string };
			}>(`https://ipwho.is/${encodeURIComponent(ip)}`, { timeout: 10_000 });

			if (!data.success)
				return void M.reply(`No such IP, Baka! (${data.message || 'invalid IP'})`);

			const text =
				`🎗 *IP*: ${data.ip}\n` +
				`🛰 *Type*: ${data.type}\n` +
				`🗺 *Continent Code*: ${data.continent_code}\n` +
				`🌍 *Continent*: ${data.continent}\n` +
				`🏳️ *Country*: ${data.country}\n` +
				`📍 *Region / City*: ${data.region}, ${data.city}` +
				(data.connection?.isp ? `\n📡 *ISP*: ${data.connection.isp}` : '');
			await M.reply(text);
		} catch {
			await M.reply('No such IP, Baka!');
		}
	};
}
