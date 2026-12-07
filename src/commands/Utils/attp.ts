import Canvas from 'canvas';
import GIFEncoder from 'gifencoder';
import { Sticker, StickerTypes } from 'wa-sticker-formatter';
import MessageHandler from '../../Handlers/MessageHandler';
import { MessageType, Mimetype } from '../../lib/BaileysCompat';
import BaseCommand from '../../lib/BaseCommand';
import WAClient from '../../lib/WAClient';
import { IParsedArgs, ISimplifiedMessage } from '../../typings';

const COLORS = [
	'#FF3B30',
	'#FF9500',
	'#FFCC00',
	'#34C759',
	'#00C7BE',
	'#007AFF',
	'#AF52DE',
	'#FF2D55',
];

const wrapLines = (
	ctx: Canvas.CanvasRenderingContext2D,
	text: string,
	maxWidth: number
): string[] => {
	const words = text.split(/\s+/);
	const lines: string[] = [];
	let current = '';
	for (const word of words) {
		const test = current ? `${current} ${word}` : word;
		if (ctx.measureText(test).width > maxWidth && current) {
			lines.push(current);
			current = word;
		} else {
			current = test;
		}
	}
	if (current) lines.push(current);
	return lines.slice(0, 6);
};

export default class Command extends BaseCommand {
	constructor(client: WAClient, handler: MessageHandler) {
		super(client, handler, {
			command: 'attp',
			aliases: ['ap'],
			description: 'Creates an animated rainbow text sticker from your text.',
			category: 'utils',
			dm: true,
			usage: `${client.config.prefix}attp [text]`,
		});
	}

	run = async (M: ISimplifiedMessage, { joined }: IParsedArgs): Promise<void> => {
		if (!joined) return void M.reply('Give me the text for the animated sticker 🐱');
		const text = joined.trim();
		const size = 512;
		const encoder = new GIFEncoder(size, size);
		encoder.start();
		encoder.setRepeat(0);
		encoder.setDelay(90);
		encoder.setQuality(10);
		encoder.setTransparent(0x000000);

		const canvas = Canvas.createCanvas(size, size);
		const ctx = canvas.getContext('2d');
		const fontSize = text.length > 35 ? 48 : text.length > 18 ? 60 : 76;
		ctx.font = `bold ${fontSize}px sans-serif`;
		ctx.textAlign = 'center';
		ctx.textBaseline = 'middle';
		const lines = wrapLines(ctx, text, size - 64);
		const lineHeight = fontSize * 1.2;
		const startY = size / 2 - ((lines.length - 1) * lineHeight) / 2;

		for (let i = 0; i < COLORS.length; i++) {
			ctx.clearRect(0, 0, size, size);
			ctx.lineWidth = 8;
			ctx.strokeStyle = '#111111';
			ctx.fillStyle = COLORS[i];
			lines.forEach((line, idx) => {
				const y = startY + idx * lineHeight;
				ctx.strokeText(line, size / 2, y);
				ctx.fillText(line, size / 2, y);
			});
			encoder.addFrame(ctx);
		}
		encoder.finish();

		const gifBuf = encoder.out.getData();
		const sticker = await new Sticker(gifBuf, {
			pack: "ᴵ'ᵐ ᴬ ᴳᵒᵈ",
			author: 'ʙʏ ᴛᴇɴɢᴇɴ',
			quality: 80,
			type: StickerTypes.FULL,
			categories: ['🎊'],
		})
			.build()
			.catch(() => null);

		if (!sticker) return void (await M.reply('Failed to build animated text sticker.'));
		await M.reply(sticker, MessageType.sticker, Mimetype.webp);
	};
}
