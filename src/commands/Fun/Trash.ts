/** @format */

import Canvacord from 'canvacord';
import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { resolveImageOrAvatarBuffer } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'trash',
			description: 'Make someone a trash.',
			category: 'fun',
			usage: `${client.config.prefix}trash [tag/quote]`,
			baseXp: 30,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const { buffer } = await resolveImageOrAvatarBuffer(this.client, M);
		if (!buffer) return void M.reply(`Couldn't fetch the required Image`);
		const result = await Canvacord.Canvacord.trash(buffer);
		await M.reply(result, MessageType.image);
	};
}
