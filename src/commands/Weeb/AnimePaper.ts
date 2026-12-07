import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { SfwAnimeCategory, fetchSfwAnimeImage } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

const OPTIONS = ['holo', 'fox_girl', 'kemonomimi', 'feet'] as const;

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'animepaper',
			description: `Anime paper ;)\nType ${client.config.prefix}apaper to check all available options`,
			aliases: ['apaper'],
			category: 'weeb',
			usage: `${client.config.prefix}animepaper [option]`,
			baseXp: 20,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		const option = joined.trim().split(/\s+/)[0].toLowerCase();
		if (!option) {
			const list = OPTIONS.map((c) => `📍 ${c.charAt(0).toUpperCase() + c.slice(1)}`).join(
				'\n'
			);
			return void (await M.reply(
				`🪧 *OPTIONS:*\n${list}\n\nUse ${this.client.config.prefix}animepaper (option)\nExample: ${this.client.config.prefix}animepaper fox_girl`
			));
		}
		if (!OPTIONS.includes(option as (typeof OPTIONS)[number])) {
			return void (await M.reply(
				`✖️ Invalid option! 🧧\nUse ${this.client.config.prefix}animepaper to see all available options`
			));
		}

		const res = await fetchSfwAnimeImage(option as SfwAnimeCategory);
		if (!res)
			return void (await M.reply(
				'✖️ Could not fetch image right now. Please try again later.'
			));
		await M.reply(res.buffer, MessageType.image, undefined, undefined, `🌟 Here you go.`);
	};
}
