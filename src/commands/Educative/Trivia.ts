/** @format */

import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';
import axios from 'axios';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'trivia',
			aliases: ['t'],
			description: 'Gives you random question based on the level. ',
			category: 'educative',
			usage: `${client.config.prefix}trivia [easy/medium/hard]`,
			baseXp: 30,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined)
			return void M.reply(
				`Give me a level 🎐\nExample: ${this.client.config.prefix}trivia [easy/medium/hard]`
			);
		const tengen = joined.trim().toLowerCase();
		if (!['easy', 'medium', 'hard'].includes(tengen)) {
			return void M.reply(`No such level 🐱`);
		}
		try {
			const response = await axios.get<{
				results?: Array<{
					category: string;
					difficulty: string;
					question: string;
					correct_answer: string;
				}>;
			}>(
				`https://opentdb.com/api.php?amount=1&difficulty=${encodeURIComponent(tengen)}&type=multiple&encode=url3986`,
				{ timeout: 10_000 }
			);
			const item = response.data?.results?.[0];
			if (!item) return void (await M.reply(`No such level 🐱`));
			const text = `🉐 *Category: ${decodeURIComponent(item.category)}*\n🔰 *Difficulty: ${decodeURIComponent(item.difficulty)}*\n📒 *Question:* ${decodeURIComponent(item.question)}\n\n🎯 *Answer: ${decodeURIComponent(item.correct_answer)}*`;
			await M.reply(text);
		} catch {
			await M.reply(`No such level 🐱`);
		}
	};
}
