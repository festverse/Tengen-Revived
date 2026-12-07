import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { fetchInstagramMedia } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import request from '../../lib/request';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'igpr',
			aliases: ['prdl'],
			description: 'Download post/carousel images or videos from Instagram.',
			category: 'media',
			dm: true,
			usage: `${client.config.prefix}igpr [Instagram URL]`,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		const url = M.urls[0] || joined.trim();
		if (!url) return void M.reply('Provide the Instagram post URL, Baka!');

		const res = await fetchInstagramMedia(url);
		if (res.error || !res.urls.length) {
			return void M.reply(res.error || "Sorry, couldn't find media for that Instagram post.");
		}

		let sent = 0;
		for (const item of res.urls.slice(0, 10)) {
			const buffer = await request.buffer(item.url).catch(() => null);
			if (!buffer) continue;
			await M.reply(
				buffer,
				item.type === 'video' ? MessageType.video : MessageType.image,
				undefined,
				undefined,
				`_*Here you go 🐱🌸*_`
			);
			sent++;
		}
		if (!sent) return void M.reply('✖️ Something went wrong downloading the Instagram media.');
	};
}
