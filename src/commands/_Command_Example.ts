import MessageHandler from '../Handlers/MessageHandler';
import BaseCommand from '../lib/BaseCommand';
import WAClient from '../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'command_goes_here',
			description: 'command description',
			category: 'category',
			usage: `${client.config.prefix}command`,
		});
	}

	run = async (_M: ISimplifiedMessage, _args: IParsedArgs): Promise<void> => {};
}
