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
			command: 'circle',
			description: 'Will make the given image shape to circle',
			category: 'fun',
			usage: `${client.config.prefix}circle [(as caption | quote)[image] | @mention]`,
			baseXp: 30,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		const { buffer } = await resolveImageOrAvatarBuffer(this.client, M);
		if (!buffer) return void M.reply(`Couldn't fetch the required Image`);
		const result = await Canvacord.Canvacord.circle(buffer);
		await M.reply(result, MessageType.image);
	};
}
