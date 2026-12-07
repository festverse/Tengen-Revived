/** @format */

import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType, proto, WAMessage } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'retrieve',
			description: 'retrieve viewOnceMessage WhatsApp Message',
			category: 'utils',
			usage: `${client.config.prefix}retrieve [Tag the viewOnceMessage]`,
			baseXp: 10,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		if (!M.quoted?.message?.message) {
			return void (await M.reply(`Quote the "viewOnceMessage" you want to retrieve`));
		}
		const rawMsg = M.quoted.message.message as proto.IMessage;
		const viewOnceWrapper =
			rawMsg.viewOnceMessage?.message ||
			rawMsg.viewOnceMessageV2?.message ||
			rawMsg.viewOnceMessageV2Extension?.message ||
			(rawMsg.imageMessage?.viewOnce || rawMsg.videoMessage?.viewOnce ? rawMsg : null);

		if (!viewOnceWrapper?.videoMessage && !viewOnceWrapper?.imageMessage) {
			return void M.reply('Quote the "viewOnceMessage" that you want to retrieve');
		}

		const downloadableMsg: WAMessage = {
			key: M.quoted.message.key,
			message: viewOnceWrapper,
		};

		const mediaType = viewOnceWrapper.imageMessage ? MessageType.image : MessageType.video;
		return void M.reply(
			await this.client.downloadMediaMessage(downloadableMsg),
			mediaType,
			undefined,
			undefined,
			'_*hippity hoppity your image is now my property 🐸*_'
		);
	};
}
