import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { sendLogoReply } from '../../lib/LogoRenderer';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'devil',
			description: 'Get logo from text',
			aliases: ['devil'],
			category: 'logo',
			usage: `${client.config.prefix}devil [text]`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> =>
		await sendLogoReply(M, joined, 'devil', `_*Even the devil was once a angel 🎃*_`);
}
