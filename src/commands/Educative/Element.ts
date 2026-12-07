/** @format */

import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';
import pTable from 'ptable';
import npt from 'node-periodic-table';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'element',
			aliases: ['e'],
			description: 'Gives you the info of the given element. ',
			category: 'educative',
			usage: `${client.config.prefix}element [name/number/symbol]`,
			baseXp: 30,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void M.reply('Give me an element name/number/symbol 🎐');
		const tengen = joined.trim();
		const search = await pTable(tengen);
		if (search === undefined) {
			return void (await M.reply(
				`*https://en.m.wikipedia.org/wiki/Periodic_table*\n\nI think this might help you.\n`
			));
		}
		const response = await npt.getByNumber(search.number);
		let text = '';
		text += `🔴 *Element: ${response.name}*\n`;
		text += `⬜ *Atomic Number: ${response.number}*\n`;
		text += `🟡 *Atomic Mass: ${response.atomic_mass}*\n`;
		text += `⬛ *Symbol: ${response.symbol}*\n`;
		text += `❓ *Appearance: ${response.appearance || 'Unknown'}*\n`;
		text += `🟢 *Phase: ${response.phase}*\n`;
		text += `♨️ *Boiling Point: ${response.boil} K*\n️`;
		text += `💧 *Melting Point: ${response.melt} K*\n`;
		text += `🟣 *Density: ${response.density} g/mL*\n`;
		text += `⚫ *Shells: ${response.shells.join(', ')}*\n`;
		text += `🌐 *URL: ${response.source}*\n\n`;
		text += `💬 *Summary: ${response.summary}*`;
		await M.reply(text);
	};
}
