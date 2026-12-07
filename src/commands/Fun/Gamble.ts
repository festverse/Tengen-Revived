import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'gamble',
			aliases: ['gr'],
			description: 'You can gamble.',
			category: 'fun',
			usage: `${client.config.prefix}gamble <value>|<direction>\n\nExample: ${client.config.prefix}gamble 100|right`,
			baseXp: 40,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		const texts = joined.trim().split('|');
		if (!texts[0]) {
			return void M.reply(`Use ${this.client.config.prefix}gamble 100|right`);
		}
		const value = Number(texts[0]);
		const opp = (texts[1] || '').trim().toLowerCase();
		const bank = 10000;
		if (Number.isNaN(value) || value <= 0)
			return void M.reply('Give me a valid numeric value, Baka!');
		if (opp !== 'right' && opp !== 'left') {
			return void M.reply('Give me the direction (`left` or `right`), Baka!');
		}
		if (value > bank) {
			return void M.reply('Sorry, you do not have sufficient coins.');
		}
		const typ = ['right', 'left'];
		const random = typ[Math.floor(Math.random() * typ.length)];
		if (opp === random) {
			await M.reply(`You won ${value}`);
		} else {
			await M.reply(`You lost ${value}`);
		}
	};
}
