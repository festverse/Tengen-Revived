import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { sendNsfwCategoryReply } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'masturbation',
			description: 'Do you love to peek a girl masturbating.',
			aliases: ['solo'],
			category: 'nsfw',
			usage: `${client.config.prefix}solo`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> =>
		await sendNsfwCategoryReply(this.client, M, 'masturbation', `_*Ahhhhhh 🍑*_`);
}
