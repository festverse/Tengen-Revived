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
			command: 'ig',
			aliases: ['igdl'],
			description: 'Download video or media from an Instagram post/reel.',
			category: 'media',
			dm: true,
			usage: `${client.config.prefix}ig [Instagram URL]`,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		const url = M.urls[0] || joined.trim();
		if (!url)
			return void M.reply(
				'Give the link of the Instagram post or reel you want to download!'
			);

		const res = await fetchInstagramMedia(url);
		if (res.error || !res.urls.length) {
			return void M.reply(
				res.error || "Sorry, couldn't extract media from that Instagram link."
			);
		}

		for (const item of res.urls.slice(0, 5)) {
			const buffer = await request.buffer(item.url).catch(() => null);
			if (!buffer) continue;
			await M.reply(
				buffer,
				item.type === 'video' ? MessageType.video : MessageType.image,
				undefined,
				undefined,
				`_*Here you go 🐱🌸*_`
			);
		}
	};
}
