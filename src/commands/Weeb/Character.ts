import MessageHandler from '../../Handlers/MessageHandler';
import BaseCommand from '../../lib/BaseCommand';
import { pickBestAniListCharacter } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';
import { Character } from 'mailist';
import request from '../../lib/request';
import { MessageType } from '../../lib/BaileysCompat';

interface IMailistCharacterItem {
	name?: { full?: string; native?: string };
	media?: { edges?: Array<{ node?: { title?: { userPreferred?: string } } }> };
	siteUrl?: string;
	description?: string;
	image?: { large?: string };
}

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'character',
			description: `Gives you the data of the given character.`,
			aliases: ['chara'],
			category: 'weeb',
			usage: `${client.config.prefix}chara [name]`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void (await M.reply(`Give me an anime character name, Baka!`));
		const tengen = joined.trim();
		const client = new Character();
		let results: IMailistCharacterItem[] = [];
		try {
			const chara = await client.character(tengen);
			results = chara?.data?.characters?.results || [];
		} catch {
			return void (await M.reply(`Couldn't find any matching character.`));
		}
		const picked = pickBestAniListCharacter(results, tengen);
		if (!picked) return void (await M.reply(`Couldn't find any matching character.`));

		const source = picked.media?.edges?.[0]?.node?.title?.userPreferred || 'Unknown';
		let text = '';
		text += `💙 *Name: ${picked.name?.full || tengen}*\n`;
		text += `💛 *Source: ${source}*\n\n`;
		text += `🌐 *URL: ${picked.siteUrl || ''}*\n\n`;
		text += `❤ *Description:* ${picked.description || ''}\n`;

		const imageUrl = picked.image?.large || '';
		const buffer = imageUrl ? await request.buffer(imageUrl).catch(() => null) : null;
		if (buffer) {
			await M.reply(buffer, MessageType.image, undefined, undefined, text, undefined).catch(
				() => M.reply(text)
			);
			return;
		}
		await M.reply(text);
	};
}
