import axios from 'axios';
import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import request from '../../lib/request';
import { ISimplifiedMessage } from '../../typings';

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'ppcouple',
			description: 'Sends you matching anime pfp pairs.',
			aliases: ['matchpfp', 'pp'],
			category: 'utils',
			usage: `${client.config.prefix}pp`,
			baseXp: 50,
		});
	}

	run = async (M: ISimplifiedMessage): Promise<void> => {
		let maleUrl = '';
		let femaleUrl = '';

		try {
			const [himRes, herRes] = await Promise.all([
				axios.get<{ results?: Array<{ url?: string }> }>(
					'https://nekos.best/api/v2/husbando',
					{
						timeout: 8_000,
					}
				),
				axios.get<{ results?: Array<{ url?: string }> }>(
					'https://nekos.best/api/v2/waifu',
					{
						timeout: 8_000,
					}
				),
			]);
			maleUrl = himRes.data?.results?.[0]?.url || '';
			femaleUrl = herRes.data?.results?.[0]?.url || '';
		} catch {
			// Fall back to AniList popular character avatars
		}

		if (!maleUrl || !femaleUrl) {
			try {
				const page = Math.floor(Math.random() * 10) + 1;
				const { data } = await axios.post<{
					data?: {
						Page?: {
							characters?: Array<{ gender?: string; image?: { large?: string } }>;
						};
					};
				}>(
					'https://graphql.anilist.co',
					{
						query: `query ($page: Int) { Page(page: $page, perPage: 20) { characters(sort: FAVOURITES_DESC) { gender image { large } } } }`,
						variables: { page },
					},
					{ timeout: 8_000 }
				);
				const chars = data?.data?.Page?.characters || [];
				maleUrl = maleUrl || chars.find((c) => c.gender === 'Male')?.image?.large || '';
				femaleUrl =
					femaleUrl || chars.find((c) => c.gender === 'Female')?.image?.large || '';
			} catch {
				// Handled below
			}
		}

		if (!maleUrl || !femaleUrl) {
			return void (await M.reply('Could not fetch couple profile pictures right now.'));
		}

		const [male, female] = await Promise.all([
			request.buffer(maleUrl).catch(() => null),
			request.buffer(femaleUrl).catch(() => null),
		]);

		if (male) {
			await M.reply(male, MessageType.image, undefined, undefined, '_*For him 👀😺*_').catch(
				() => M.reply(`Could not send image. URL: ${maleUrl}`)
			);
		}
		if (female) {
			await M.reply(
				female,
				MessageType.image,
				undefined,
				undefined,
				'_*For Her 👀🐱*_'
			).catch(() => M.reply(`Could not send image. URL: ${femaleUrl}`));
		}
	};
}
