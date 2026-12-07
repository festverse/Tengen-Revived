import { Jimp } from 'jimp';
import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'blur',
			description: 'Blurs the given image or pfp',
			category: 'utils',
			usage: `${client.config.prefix}blur [(as caption | quote)[image] | @mention]`,
			baseXp: 30,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		const image = await (M.WAMessage?.message?.imageMessage
			? this.client.downloadMediaMessage(M.WAMessage)
			: M.quoted?.message?.message?.imageMessage
				? this.client.downloadMediaMessage(M.quoted.message)
				: M.mentioned[0]
					? this.client.getProfilePicture(M.mentioned[0])
					: this.client.getProfilePicture(M.quoted?.sender || M.sender.jid));
		if (!image) return void M.reply(`Couldn't fetch the required Image`);
		const level = joined.trim() || '5';
		const parsed = parseInt(level, 10);
		const img = await Jimp.read(image);
		img.blur(Number.isNaN(parsed) ? 5 : Math.max(1, parsed));
		const buffer = await img.getBuffer('image/png');
		await M.reply(buffer, MessageType.image);
	};
}
