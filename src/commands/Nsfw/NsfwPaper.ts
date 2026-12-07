import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { NsfwAnimeCategory, sendNsfwCategoryReply } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

const OPTIONS = ['yuri', 'lewdkemo', 'hentai', 'erofeet', 'tits', 'trap'] as const;

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'nsfwpaper',
			description: `NSFW Paper ;)\nType ${client.config.prefix}npaper to check all available options`,
			aliases: ['npaper', 'np'],
			category: 'nsfw',
			usage: `${client.config.prefix}nsfwpaper [option]`,
			baseXp: 20,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		const option = joined.trim().split(/\s+/)[0].toLowerCase();
		if (!option) {
			const list = OPTIONS.map((c) => `🎈 ${c.charAt(0).toUpperCase() + c.slice(1)}`).join(
				'\n'
			);
			return void (await M.reply(
				`*🍑 NSFW OPTIONS 🍑*\n\n${list}\n\nUse ${this.client.config.prefix}nsfwpaper (option) to get NSFW content\nExample: ${this.client.config.prefix}nsfwpaper hentai`
			));
		}
		if (!OPTIONS.includes(option as (typeof OPTIONS)[number])) {
			return void (await M.reply(
				`Ahh invalid option 🐱!\nUse ${this.client.config.prefix}nsfwpaper to see all available options`
			));
		}
		await sendNsfwCategoryReply(
			this.client,
			M,
			option as NsfwAnimeCategory,
			`_*🍑 here we go again*_`
		);
	};
}
