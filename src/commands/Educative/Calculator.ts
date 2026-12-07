/** @format */

import { evaluate } from 'mathjs';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'calculator',
			aliases: ['calc'],
			description: 'Calculates the given value. ',
			category: 'educative',
			usage: `${client.config.prefix}calc [value]`,
			baseXp: 20,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void M.reply('Provide me the value to calculate 🐱');
		const value = joined.trim();
		const calc = evaluate(value);
		const text = `🎈sᴏʟᴜᴛɪᴏɴ = ${calc}`;
		await M.reply(text).catch((reason: unknown) => M.reply(`${reason}`));
	};
}
