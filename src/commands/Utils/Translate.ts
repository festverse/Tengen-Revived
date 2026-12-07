/** @format */

import translate from 'translate-google';
import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'translate',
			aliases: ['tr'],
			description: 'Will translate the given word to your selected language. ',
			category: 'utils',
			usage: `${client.config.prefix}tr <word>|<language_code>\n\nExample: ${client.config.prefix}tr Hello|zh-cn`,
			baseXp: 40,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		const texts = joined.trim().split('|');
		if (!texts[0]?.trim())
			return void M.reply(
				`Use ${this.client.config.prefix}translate <word>|<language_code>\nExample: ${this.client.config.prefix}translate Ohayou|en`
			);
		const word = texts[0].trim();
		const code = (texts[1] || '').trim();
		if (!code) return void M.reply('Give me the language code 🐱');
		try {
			const response = await translate(word, { to: code });
			await M.reply(`${response}`);
		} catch {
			await M.reply('Invalid language code, Baka!');
		}
	};
}
