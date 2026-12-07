import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'eval',
			description: 'Evaluates JavaScript ➕ ',
			category: 'dev',
			dm: true,
			usage: `${client.config.prefix}eval [JS CODE]`,
			modsOnly: true,
			baseXp: 0,
		});
	}

	run = async (M: ISimplifiedMessage, parsedArgs: IParsedArgs): Promise<void> => {
		let out: string;
		try {
			// oxlint-disable-next-line no-eval
			const output = eval(parsedArgs.joined) || 'Executed JS Successfully!';
			console.log(output);
			out = JSON.stringify(output);
		} catch (err: unknown) {
			out = err instanceof Error ? err.message : String(err);
		}
		return void (await M.reply(out));
	};
}
