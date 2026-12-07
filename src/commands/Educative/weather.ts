import axios from 'axios';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

interface IOpenWeatherResponse {
	main: {
		temp: number;
		temp_min: number;
		temp_max: number;
		pressure: number;
		humidity: number;
	};
	weather: Array<{ description?: string }>;
	wind: { speed: number };
	visibility?: number;
	sys: { country?: string };
}

interface IPopcatWeatherEntry {
	location?: { name?: string };
	current?: {
		temperature?: string;
		skytext?: string;
		feelslike?: string;
		humidity?: string;
		winddisplay?: string;
		windspeed?: string;
	};
	forecast?: Array<{ low?: string; high?: string }>;
}

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'weather',
			description: 'Gets weather information for the given place.',
			aliases: ['wthr'],
			category: 'educative',
			usage: `${client.config.prefix}weather [name]`,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void M.reply('🔎 Provide a place name');
		const term = joined.trim();
		const owmKey = process.env.OPENWEATHER_API_KEY?.trim();

		if (owmKey) {
			try {
				const { data } = await axios.get<IOpenWeatherResponse>(
					`https://api.openweathermap.org/data/2.5/weather?q=${encodeURIComponent(term)}&units=metric&appid=${encodeURIComponent(owmKey)}`,
					{ timeout: 10_000 }
				);
				const text =
					`Weather of the place *${term}* is\n` +
					`🌡 *Temperature:* ${data.main.temp}℃\n` +
					`🌀 *Weather:* ${data.weather?.[0]?.description || 'N/A'}\n` +
					`📉 *Min Temp:* ${data.main.temp_min}℃\n` +
					`📈 *Max Temp:* ${data.main.temp_max}℃\n` +
					`⬇ *Pressure:* ${data.main.pressure} hPa\n` +
					`☘ *Humidity:* ${data.main.humidity}%\n` +
					`💨 *Wind Speed:* ${data.wind.speed} m/s\n` +
					`👀 *Visibility:* ${data.visibility ?? 'N/A'} metres\n` +
					`*Country:* ${data.sys?.country || 'N/A'}`;
				return void (await M.reply(text));
			} catch {
				// Fall through to keyless Popcat weather lookup
			}
		}

		try {
			const { data } = await axios.get<IPopcatWeatherEntry[]>(
				`https://api.popcat.xyz/weather?q=${encodeURIComponent(term)}`,
				{ timeout: 10_000 }
			);
			const info = data?.[0];
			if (!info?.current || !info?.location) {
				return void (await M.reply(`🔍 Please provide a valid place name`));
			}
			const todayForecast = info.forecast?.[0];
			const text =
				`Weather of the place *${info.location.name || term}* is\n` +
				`🌡 *Temperature:* ${info.current.temperature || 'N/A'}℃ (Feels like ${info.current.feelslike || 'N/A'}℃)\n` +
				`🌀 *Weather:* ${info.current.skytext || 'N/A'}\n` +
				(todayForecast
					? `📉 *Min Temp:* ${todayForecast.low || 'N/A'}℃\n📈 *Max Temp:* ${todayForecast.high || 'N/A'}℃\n`
					: '') +
				`☘ *Humidity:* ${info.current.humidity || 'N/A'}%\n` +
				`💨 *Wind:* ${info.current.winddisplay || info.current.windspeed || 'N/A'}`;
			await M.reply(text);
		} catch (err) {
			await M.reply(`🔍 Please provide a valid place name\nError: ${(err as Error).message}`);
		}
	};
}
