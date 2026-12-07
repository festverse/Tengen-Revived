import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { sendNsfwCategoryReply } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'anal',
			description: 'Know it yourself.',
			aliases: ['anal'],
			category: 'nsfw',
			usage: `${client.config.prefix}anal`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> =>
		await sendNsfwCategoryReply(this.client, M, 'anal', `*_Onee Chan Baka (๑•﹏•)_*`);
}
