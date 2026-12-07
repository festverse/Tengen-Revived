import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { generateChatReply } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'chat',
			description: 'Chat with the Bot in group',
			aliases: ['bot'],
			category: 'fun',
			usage: `${client.config.prefix}bot (text)`,
			baseXp: 30,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		const prompt = joined.trim() || M.args.slice(1).join(' ').trim();
		const reply = await generateChatReply(prompt, M.from, this.client.config.chatBotUrl);
		await M.reply(reply);
	};
}
