import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { captureSafeScreenshot } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'screenshot',
			aliases: ['ss', 'ssweb'],
			description: 'Gives you the screenshot of the given url.',
			category: 'utils',
			usage: `${client.config.prefix}screenshot [url]`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void (await M.reply(`Give me the url, Baka 🐱`));
		try {
			const buffer = await captureSafeScreenshot(joined);
			await M.reply(
				buffer,
				MessageType.image,
				undefined,
				undefined,
				`_*Here is your screenshot 🌸*_`
			);
		} catch (err) {
			await M.reply(`✖️ Could not capture screenshot: ${(err as Error).message}`);
		}
	};
}
