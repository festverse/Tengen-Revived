import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';
import genshindb from 'genshin-db';
import request from '../../lib/request';
import { MessageType } from '../../lib/BaileysCompat';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'genshincharacter',
			description: `Gives you the data of the given genshin character.`,
			aliases: ['gchara', 'genshinchara'],
			category: 'weeb',
			usage: `${client.config.prefix}genshincharacter [name]`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void (await M.reply(`Give me a character name, Baka!`));
		const tengen = joined.trim();
		const genshin = await genshindb.characters(tengen);
		if (genshin === undefined) {
			return void M.reply('No such character, Baka!');
		}
		let text = '';
		text += `💎 *Name: ${genshin.name}*\n`;
		text += `💠 *Element: ${genshin.elementText}*\n`;
		text += `📛 *Weapon: ${genshin.weaponText}*\n`;
		text += `🎗 *Speciality: ${genshin.substatText}*\n`;
		text += `🌟 *Rarity: ${genshin.rarity}*\n`;
		text += `🌸 *Gender: ${genshin.gender}*\n`;
		text += `❄ *Constellation: ${genshin.constellation}*\n`;
		text += `⛩ *Region: ${genshin.region}*\n`;
		text += `💮 *Affiliation: ${genshin.affiliation}*\n`;
		text += `🎁 *Birthday: ${genshin.birthday}*\n\n`;
		text += `💛 *Description: ${genshin.description}*\n\n`;
		text += `🌐 *URL: ${genshin.url.fandom}*`;
		const imgUrl =
			genshin.images.cover1 || genshin.images.mihoyo_icon || genshin.images.card || '';
		const buffer = imgUrl ? await request.buffer(imgUrl).catch(() => null) : null;
		if (buffer) {
			await M.reply(buffer, MessageType.image, undefined, undefined, text, undefined).catch(
				() => M.reply(text)
			);
			return;
		}
		await M.reply(text);
	};
}
