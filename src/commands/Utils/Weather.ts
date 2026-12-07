/** @format */

import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';
import axios from 'axios';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'weather2',
			aliases: ['wthr2'],
			description: 'Gives you the weather of the given state or city. ',
			category: 'educative',
			usage: `${client.config.prefix}weather [place_name]`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void M.reply('Provide me the place name, Baka!');
		const place = joined.trim();
		await axios
			.get(`https://api.popcat.xyz/weather?q=${encodeURIComponent(place)}`, {
				timeout: 10_000,
			})
			.then((response) => {
				const info = response.data?.[0] as
					| {
							location?: { name?: string };
							current?: {
								skytext?: string;
								temperature?: string;
								humidity?: string;
								windspeed?: string;
							};
					  }
					| undefined;
				if (!info?.location || !info?.current) {
					return void M.reply(`No such place name.`);
				}
				const text = `🔎 Weather for the place *${place}* found\n\n🌸 *Place:* ${info.location.name}\n🌈 *Weather:* ${info.current.skytext}\n🌡️ *Temperature:* ${info.current.temperature}°C\n💦 *Humidity:* ${info.current.humidity}%\n🎐 *Wind:* ${info.current.windspeed}\n`;
				M.reply(text);
			})
			.catch(() => {
				M.reply(`No such place name.`);
			});
	};
}
