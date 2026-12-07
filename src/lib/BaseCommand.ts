import MessageHandler from '../Handlers/MessageHandler';
import { ICommand, IParsedArgs, ISimplifiedMessage } from '../typings';
import WAClient from './WAClient';

export default class BaseCommand implements ICommand {
	constructor(
		public client: WAClient,
		public handler: MessageHandler,
		public config: ICommand['config']
	) {}

	run = (
		_M: ISimplifiedMessage,
		_parsedArgs: IParsedArgs
	): Promise<void | never> | void | never => {
		throw new Error('run method should be defined');
	};
}
