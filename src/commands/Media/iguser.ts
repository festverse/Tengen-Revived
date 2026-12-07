import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import { fetchInstagramUser } from '../../lib/ExternalFeeds';
import WAClient from '../../lib/WAClient';
import request from '../../lib/request';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'iguser',
			aliases: ['ur', 'igprofile'],
			description: 'Get the info of a user from Instagram.',
			category: 'media',
			dm: true,
			usage: `${client.config.prefix}iguser [username]`,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) {
			return void M.reply(
				`Give me the username of the account you want to search\n\nExample: ${this.client.config.prefix}iguser instagram`
			);
		}

		const { user, error } = await fetchInstagramUser(joined);
		if (error || !user) return void (await M.reply(error || "Sorry, couldn't find that user."));

		const caption =
			`✔ *Verified*: ${user.is_verified}\n` +
			`🗣 *Private*: ${user.is_private}\n` +
			`🎛 *Post count*: ${user.posts_count}\n` +
			`🗻 *Followers*: ${user.followers}\n` +
			`🍃 *Following*: ${user.following}\n` +
			`📖 *Bio*: ${user.biography}\n` +
			`📃 *Fullname*: ${user.full_name}\n` +
			`🀄 *Username*: ${user.username}`;

		const buffer = user.profile_url
			? await request.buffer(user.profile_url).catch(() => null)
			: null;
		if (buffer) {
			return void (await M.reply(buffer, MessageType.image, undefined, undefined, caption));
		}
		return void (await M.reply(caption));
	};
}
