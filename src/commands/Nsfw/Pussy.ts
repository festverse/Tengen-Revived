import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { sendNsfwCategoryReply } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'pussy',
			description: 'Will send you random pussy image.',
			aliases: ['pussy'],
			category: 'nsfw',
			usage: `${client.config.prefix}pussy`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> =>
		await sendNsfwCategoryReply(
			this.client,
			M,
			'pussy',
			`_*Pussy the most expensive meal you'll ever eat 🍑*_`
		);
}
