import { exec } from 'child_process';
import { readdirSync, statSync } from 'fs';
import { readFile, unlink, writeFile } from 'fs/promises';
import getUrls from 'get-urls';
import { tmpdir } from 'os';
import { join } from 'path';
import { promisify } from 'util';
import { Categories, StickerTypes } from 'wa-sticker-formatter';

/** Parses sticker quality, categories, type, and custom pack/author metadata from flags and text. */
export const parseStickerOptions = (
	joined: string,
	flags: string[],
	defaults: { pack?: string; author: string }
): {
	pack: string;
	author: string;
	quality: number;
	type: StickerTypes;
	categories: Categories[];
	hasCustomPack: boolean;
} => {
	const qualityToken = flags.find((flag) => /^--\d+$/.test(flag));
	const qualityMatch = qualityToken || joined.match(/--(\d+)/)?.[0] || '';
	let quality = qualityMatch ? parseInt(qualityMatch.slice(2), 10) : 50;
	if (flags.includes('--broke')) quality = 1;
	else if (flags.includes('--low')) quality = 10;
	else if (flags.includes('--high')) quality = 100;
	if (Number.isNaN(quality) || quality > 100 || quality < 1) quality = 50;

	let cleaned = joined;
	for (const flag of flags) {
		cleaned = cleaned.replace(flag, '');
	}
	const parts = cleaned.split('|');
	const customPack = (parts[1] || '').trim();
	const customAuthor = (parts[2] || '').trim();

	const categories: Categories[] = [];
	for (const flag of flags) {
		switch (flag) {
			case '--angry':
				categories.push('💢');
				break;
			case '--love':
				categories.push('💕');
				break;
			case '--sad':
				categories.push('😭');
				break;
			case '--happy':
				categories.push('😂');
				break;
			case '--greet':
				categories.push('👋');
				break;
			case '--celebrate':
				categories.push('🎊');
				break;
		}
		if (categories.length === 2) break;
	}
	if (!categories.length) categories.push('❤', '🌹');

	const type =
		flags.includes('--crop') || flags.includes('--c')
			? StickerTypes.CROPPED
			: flags.includes('--stretch') || flags.includes('--s')
				? StickerTypes.DEFAULT
				: StickerTypes.FULL;

	return {
		pack: customPack || defaults.pack || '',
		author: customAuthor || defaults.author,
		quality,
		type,
		categories,
		hasCustomPack: Boolean(customPack),
	};
};

export default class Utils {
	exec = promisify(exec);

	GIFBufferToVideoBuffer = async (image: Buffer): Promise<Buffer> => {
		const id = Math.random().toString(36).slice(2);
		const gifPath = join(tmpdir(), `${id}.gif`);
		const mp4Path = join(tmpdir(), `${id}.mp4`);
		await writeFile(gifPath, image);
		try {
			await this.exec(
				`ffmpeg -y -f gif -i "${gifPath}" -movflags faststart -pix_fmt yuv420p -vf "scale=trunc(iw/2)*2:trunc(ih/2)*2" "${mp4Path}"`
			);
			return await readFile(mp4Path);
		} finally {
			await Promise.allSettled([unlink(mp4Path), unlink(gifPath)]);
		}
	};

	readdirRecursive = (directory: string): string[] => {
		const results: string[] = [];

		const read = (dirPath: string): void => {
			const files = readdirSync(dirPath);

			for (const file of files) {
				const dir = join(dirPath, file);
				if (statSync(dir).isDirectory()) read(dir);
				else results.push(dir);
			}
		};
		read(directory);
		return results;
	};

	capitalize = (text: string): string => `${text.charAt(0).toUpperCase()}${text.slice(1)}`;

	getUrls = (text: string): string[] => Array.from(getUrls(text));

	chunk = <T>(arr: T[], length: number): T[][] => {
		const result = [];
		for (let i = 0; i < arr.length / length; i++) {
			result.push(arr.slice(i * length, i * length + length));
		}
		return result;
	};
}
