import axios from 'axios';
import Canvas from 'canvas';
import sharp from 'sharp';
import { MessageType, Mimetype } from './BaileysCompat';
import type WAClient from './WAClient';
import type { ISimplifiedMessage } from '../typings';

const BROWSER_UA =
	'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/131.0.0.0 Safari/537.36';
export const BOT_UA = 'TengenUzuiBot/4.0 (+https://github.com/festverse/Tengen-Revived)';

const COUNTRY_CODES: Record<string, string> = {
	india: 'IN',
	in: 'IN',
	us: 'US',
	usa: 'US',
	unitedstates: 'US',
	uk: 'GB',
	gb: 'GB',
	britain: 'GB',
	england: 'GB',
	japan: 'JP',
	jp: 'JP',
	indonesia: 'ID',
	id: 'ID',
	brazil: 'BR',
	br: 'BR',
	canada: 'CA',
	ca: 'CA',
	australia: 'AU',
	au: 'AU',
	germany: 'DE',
	de: 'DE',
	france: 'FR',
	fr: 'FR',
	korea: 'KR',
	kr: 'KR',
	philippines: 'PH',
	ph: 'PH',
	malaysia: 'MY',
	my: 'MY',
	singapore: 'SG',
	sg: 'SG',
	pakistan: 'PK',
	pk: 'PK',
	bangladesh: 'BD',
	bd: 'BD',
};

export const normalizeCountryCode = (input?: string, fallback = 'US'): string => {
	const raw = (input || '')
		.trim()
		.toLowerCase()
		.replace(/[^a-z]/g, '');
	if (!raw) return fallback;
	if (COUNTRY_CODES[raw]) return COUNTRY_CODES[raw];
	if (raw.length === 2) return raw.toUpperCase();
	return fallback;
};

export interface IDDGImageResult {
	title: string;
	image: string;
	thumbnail: string;
	url: string;
}

export const searchDDGImages = async (query: string): Promise<IDDGImageResult[]> => {
	const searchRes = await fetch(
		`https://duckduckgo.com/?q=${encodeURIComponent(query)}&iax=images&ia=images`,
		{ headers: { 'User-Agent': BROWSER_UA }, signal: AbortSignal.timeout(10_000) }
	);
	if (!searchRes.ok) throw new Error(`DuckDuckGo search failed (${searchRes.status})`);
	const html = await searchRes.text();
	const vqd = html.match(/vqd=([0-9a-zA-Z-]+)/)?.[1] || html.match(/vqd:'([^']+)'/)?.[1];
	if (!vqd) throw new Error('Could not obtain DuckDuckGo search token');

	const apiRes = await fetch(
		`https://duckduckgo.com/i.js?l=us-en&o=json&q=${encodeURIComponent(query)}&vqd=${encodeURIComponent(vqd)}&f=,,,&p=1`,
		{
			headers: {
				'User-Agent': BROWSER_UA,
				Referer: 'https://duckduckgo.com/',
			},
			signal: AbortSignal.timeout(10_000),
		}
	);
	if (!apiRes.ok) throw new Error(`DuckDuckGo image API failed (${apiRes.status})`);
	const data = (await apiRes.json()) as { results?: IDDGImageResult[] };
	return (data.results || []).filter((item) => Boolean(item.image));
};

const NEKOS_BEST_GIF_CATEGORIES = new Set([
	'baka',
	'bite',
	'blush',
	'bonk',
	'bored',
	'cry',
	'cuddle',
	'dance',
	'facepalm',
	'feed',
	'handhold',
	'handshake',
	'happy',
	'highfive',
	'hug',
	'kick',
	'kiss',
	'laugh',
	'lurk',
	'nod',
	'nom',
	'nope',
	'pat',
	'peck',
	'poke',
	'pout',
	'punch',
	'run',
	'shoot',
	'shrug',
	'slap',
	'sleep',
	'smile',
	'smug',
	'stare',
	'think',
	'thumbsup',
	'tickle',
	'wave',
	'wink',
	'yawn',
	'yeet',
]);

export interface IGifMediaResult {
	url: string;
	kind: 'mp4' | 'gif';
	source: 'klipy' | 'giphy' | 'nekos.best' | 'ddg';
}

export const searchGifMedia = async (
	query: string,
	keys: { klipyKey?: string; giphyKey?: string }
): Promise<IGifMediaResult | null> => {
	const klipyKey = keys.klipyKey?.trim();
	if (klipyKey) {
		try {
			const { data } = await axios.get<{
				results?: Array<{
					media_formats?: {
						mp4?: { url?: string };
						gif?: { url?: string };
					};
				}>;
			}>(
				`https://api.klipy.com/v2/search?q=${encodeURIComponent(query)}&key=${encodeURIComponent(klipyKey)}&limit=25&contentfilter=low`,
				{ timeout: 10_000 }
			);
			const results = data.results || [];
			if (results.length) {
				const pick = results[Math.floor(Math.random() * results.length)];
				const mp4 = pick.media_formats?.mp4?.url;
				const gif = pick.media_formats?.gif?.url;
				if (mp4) return { url: mp4, kind: 'mp4', source: 'klipy' };
				if (gif) return { url: gif, kind: 'gif', source: 'klipy' };
			}
		} catch {
			// Fall back to other configured providers
		}
	}

	const giphyKey = keys.giphyKey?.trim();
	if (giphyKey) {
		try {
			const { data } = await axios.get<{
				data?: Array<{
					images?: {
						original?: { mp4?: string; url?: string };
					};
				}>;
			}>(
				`https://api.giphy.com/v1/gifs/search?q=${encodeURIComponent(query)}&api_key=${encodeURIComponent(giphyKey)}&limit=25`,
				{ timeout: 10_000 }
			);
			const results = data.data || [];
			if (results.length) {
				const pick = results[Math.floor(Math.random() * results.length)];
				const mp4 = pick.images?.original?.mp4;
				const gif = pick.images?.original?.url;
				if (mp4) return { url: mp4, kind: 'mp4', source: 'giphy' };
				if (gif) return { url: gif, kind: 'gif', source: 'giphy' };
			}
		} catch {
			// Fall back to free endpoints
		}
	}

	const lower = query.trim().toLowerCase();
	if (NEKOS_BEST_GIF_CATEGORIES.has(lower)) {
		try {
			const { data } = await axios.get<{ results?: Array<{ url?: string }> }>(
				`https://nekos.best/api/v2/${lower}?amount=10`,
				{ timeout: 8_000 }
			);
			const results = (data.results || []).filter((r) => Boolean(r.url));
			if (results.length) {
				const pick = results[Math.floor(Math.random() * results.length)];
				return { url: pick.url!, kind: 'gif', source: 'nekos.best' };
			}
		} catch {
			// Continue to search fallback
		}
	}

	try {
		const { data } = await axios.get<{ results?: Array<{ url?: string }> }>(
			`https://nekos.best/api/v2/search?query=${encodeURIComponent(query)}&type=2&amount=10`,
			{ timeout: 8_000 }
		);
		const results = (data.results || []).filter((r) => Boolean(r.url));
		if (results.length) {
			const pick = results[Math.floor(Math.random() * results.length)];
			return { url: pick.url!, kind: 'gif', source: 'nekos.best' };
		}
	} catch {
		// Continue to DDG fallback
	}

	try {
		const imgs = await searchDDGImages(`${query} animated gif`);
		const gifPicks = imgs.filter((i) => /\.gif(\?|$)/i.test(i.image));
		if (gifPicks.length) {
			const pick = gifPicks[Math.floor(Math.random() * Math.min(gifPicks.length, 10))];
			return { url: pick.image, kind: 'gif', source: 'ddg' };
		}
	} catch {
		// Ignore
	}

	return null;
};

export interface IGoogleTrendItem {
	title: string;
	traffic: string;
	url: string;
	picture: string;
	newsTitle: string;
}

const decodeXmlEntities = (text: string): string =>
	text
		.replace(/&amp;/g, '&')
		.replace(/&lt;/g, '<')
		.replace(/&gt;/g, '>')
		.replace(/&quot;/g, '"')
		.replace(/&#39;/g, "'");

export const fetchGoogleTrendsRSS = async (countryInput?: string): Promise<IGoogleTrendItem[]> => {
	const geo = normalizeCountryCode(countryInput, 'US');
	const { data } = await axios.get<string>(
		`https://trends.google.com/trending/rss?geo=${encodeURIComponent(geo)}`,
		{ headers: { 'User-Agent': BROWSER_UA }, timeout: 10_000 }
	);

	const items: IGoogleTrendItem[] = [];
	const itemBlocks = data.match(/<item>[\s\S]*?<\/item>/g) || [];
	for (const block of itemBlocks) {
		const title = decodeXmlEntities(
			block.match(/<title>([\s\S]*?)<\/title>/)?.[1]?.trim() || ''
		);
		const traffic = decodeXmlEntities(
			block.match(/<ht:approx_traffic>([\s\S]*?)<\/ht:approx_traffic>/)?.[1]?.trim() || ''
		);
		const picture = decodeXmlEntities(
			block.match(/<ht:picture>([\s\S]*?)<\/ht:picture>/)?.[1]?.trim() || ''
		);
		const newsUrl = decodeXmlEntities(
			block.match(/<ht:news_item_url>([\s\S]*?)<\/ht:news_item_url>/)?.[1]?.trim() || ''
		);
		const itemLink = decodeXmlEntities(
			block.match(/<link>([\s\S]*?)<\/link>/)?.[1]?.trim() || ''
		);
		const newsTitle = decodeXmlEntities(
			block.match(/<ht:news_item_title>([\s\S]*?)<\/ht:news_item_title>/)?.[1]?.trim() || ''
		);
		if (title) {
			items.push({
				title,
				traffic,
				url:
					newsUrl ||
					itemLink ||
					`https://www.google.com/search?q=${encodeURIComponent(title)}`,
				picture,
				newsTitle,
			});
		}
	}
	return items;
};

export interface IEHentaiGallery {
	gid: number;
	token: string;
	title: string;
	title_jpn: string;
	category: string;
	thumb: string;
	uploader: string;
	posted: string;
	filecount: string;
	rating: string;
	tags: string[];
	url: string;
}

export const getEHentaiGalleryMeta = async (
	gid: number,
	token: string
): Promise<IEHentaiGallery | null> => {
	const { data } = await axios.post<{
		gmetadata?: Array<{
			gid: number;
			token: string;
			title: string;
			title_jpn: string;
			category: string;
			thumb: string;
			uploader: string;
			posted: string;
			filecount: string;
			rating: string;
			tags: string[];
			error?: string;
		}>;
	}>(
		'https://api.e-hentai.org/api.php',
		{ method: 'gdata', gidlist: [[gid, token]], namespace: 1 },
		{ headers: { 'Content-Type': 'application/json', 'User-Agent': BOT_UA }, timeout: 10_000 }
	);
	const item = data?.gmetadata?.[0];
	if (!item || item.error) return null;
	return {
		...item,
		url: `https://e-hentai.org/g/${item.gid}/${item.token}/`,
	};
};

export const searchEHentaiGalleries = async (
	query: string
): Promise<Array<{ gid: number; token: string }>> => {
	const ehUrlMatch = query.match(/e-hentai\.org\/g\/(\d+)\/([a-f0-9]+)/i);
	if (ehUrlMatch) {
		return [{ gid: Number(ehUrlMatch[1]), token: ehUrlMatch[2] }];
	}
	const gidTokenMatch = query.match(/^(\d+)\s*[/|:\s]\s*([a-f0-9]{8,})$/i);
	if (gidTokenMatch) {
		return [{ gid: Number(gidTokenMatch[1]), token: gidTokenMatch[2] }];
	}

	const { data: html } = await axios.get<string>(
		`https://e-hentai.org/?f_search=${encodeURIComponent(query)}`,
		{ headers: { 'User-Agent': BOT_UA }, timeout: 10_000 }
	);
	const seen = new Set<string>();
	const results: Array<{ gid: number; token: string }> = [];
	for (const m of html.matchAll(/https:\/\/e-hentai\.org\/g\/(\d+)\/([a-f0-9]+)\//g)) {
		const key = `${m[1]}/${m[2]}`;
		if (!seen.has(key)) {
			seen.add(key);
			results.push({ gid: Number(m[1]), token: m[2] });
		}
	}
	return results;
};

export const fetchEHentaiPageImages = async (
	gid: number,
	token: string,
	maxPages = 8
): Promise<Buffer[]> => {
	const { data: galleryHtml } = await axios.get<string>(
		`https://e-hentai.org/g/${gid}/${token}/`,
		{ headers: { 'User-Agent': BOT_UA }, timeout: 10_000 }
	);
	const pageUrls = [
		...new Set(
			[...galleryHtml.matchAll(/https:\/\/e-hentai\.org\/s\/[a-f0-9]+\/\d+-\d+/g)].map(
				(m) => m[0]
			)
		),
	].slice(0, maxPages);
	const buffers: Buffer[] = [];
	for (const pageUrl of pageUrls) {
		try {
			const { data: pageHtml } = await axios.get<string>(pageUrl, {
				headers: { 'User-Agent': BOT_UA },
				timeout: 10_000,
			});
			const imgSrc = pageHtml.match(/id="img"[^>]*src="([^"]+)"/)?.[1];
			if (!imgSrc) continue;
			const { data: imgBuf } = await axios.get<Buffer>(imgSrc, {
				responseType: 'arraybuffer',
				headers: { 'User-Agent': BOT_UA },
				timeout: 12_000,
			});
			buffers.push(Buffer.from(imgBuf));
		} catch {
			// Skip failed single page
		}
	}
	return buffers;
};

export const buildPdfFromImages = async (images: Buffer[]): Promise<Buffer> => {
	if (!images.length) throw new Error('No pages available to build PDF');
	const normalized: Buffer[] = [];
	for (const raw of images) {
		try {
			normalized.push(await sharp(raw).png().toBuffer());
		} catch {
			// Skip unreadable frame
		}
	}
	if (!normalized.length) throw new Error('No valid image pages available to build PDF');
	const firstImg = await Canvas.loadImage(normalized[0]);
	const canvas = Canvas.createCanvas(firstImg.width || 800, firstImg.height || 1100, 'pdf');
	const ctx = canvas.getContext('2d');
	ctx.drawImage(firstImg, 0, 0, canvas.width, canvas.height);

	for (let i = 1; i < normalized.length; i++) {
		const img = await Canvas.loadImage(normalized[i]);
		const w = img.width || 800;
		const h = img.height || 1100;
		ctx.addPage(w, h);
		ctx.drawImage(img, 0, 0, w, h);
	}
	return canvas.toBuffer();
};

export interface IInstagramMediaResult {
	urls: Array<{ url: string; type: 'image' | 'video' }>;
	caption?: string;
	error?: string;
}

export const extractInstagramShortcode = (rawUrl: string): string | null => {
	const match = rawUrl.match(/instagram\.com\/(?:p|reel|reels|tv)\/([A-Za-z0-9_-]+)/i);
	return match?.[1] || null;
};

export const fetchInstagramMedia = async (rawUrl: string): Promise<IInstagramMediaResult> => {
	const cobaltUrl = process.env.COBALT_API_URL?.trim();
	if (cobaltUrl) {
		try {
			const { data } = await axios.post<{
				status?: string;
				url?: string;
				filename?: string;
				picker?: Array<{ type?: string; url?: string }>;
			}>(
				cobaltUrl,
				{ url: rawUrl },
				{
					headers: {
						Accept: 'application/json',
						'Content-Type': 'application/json',
					},
					timeout: 15_000,
				}
			);
			if (data?.url) {
				const isImg =
					/\.(jpg|jpeg|png|webp)$/i.test(data.filename || '') ||
					/\.(jpg|jpeg|png|webp)(\?|$)/i.test(data.url);
				return { urls: [{ url: data.url, type: isImg ? 'image' : 'video' }] };
			}
			if (data?.picker?.length) {
				return {
					urls: data.picker
						.filter((p): p is { type?: string; url: string } => Boolean(p.url))
						.map((p) => ({
							url: p.url,
							type: p.type === 'photo' ? 'image' : 'video',
						})),
				};
			}
		} catch {
			// Fall through to embed/cookie path
		}
	}

	const shortcode = extractInstagramShortcode(rawUrl);
	if (!shortcode) {
		return {
			urls: [],
			error: 'Provide a valid Instagram post or reel URL (e.g. https://www.instagram.com/p/... or /reel/...).',
		};
	}

	const cookie = process.env.IG_COOKIE?.trim();
	const headers: Record<string, string> = {
		'User-Agent': BROWSER_UA,
		...(cookie ? { Cookie: cookie } : {}),
	};

	// Try Instagram public embed HTML
	try {
		const { data: html } = await axios.get<string>(
			`https://www.instagram.com/p/${shortcode}/embed/captioned/`,
			{ headers, timeout: 10_000 }
		);
		const videoMatches = [...html.matchAll(/"video_url":"([^"]+)"/g)].map((m) =>
			m[1].replace(/\\u0026/g, '&').replace(/\\\//g, '/')
		);
		const imgMatches = [...html.matchAll(/class="EmbeddedMediaImage"[^>]*src="([^"]+)"/g)].map(
			(m) => decodeXmlEntities(m[1])
		);
		const displayMatches = [...html.matchAll(/"display_url":"([^"]+)"/g)].map((m) =>
			m[1].replace(/\\u0026/g, '&').replace(/\\\//g, '/')
		);

		const urls: Array<{ url: string; type: 'image' | 'video' }> = [];
		const seen = new Set<string>();
		for (const u of videoMatches) {
			if (!seen.has(u)) {
				seen.add(u);
				urls.push({ url: u, type: 'video' });
			}
		}
		for (const u of [...imgMatches, ...displayMatches]) {
			if (!seen.has(u)) {
				seen.add(u);
				urls.push({ url: u, type: 'image' });
			}
		}
		if (urls.length) return { urls };
	} catch {
		// Continue to error hint
	}

	// If IG_COOKIE is set, also query web API v1 media info or GraphQL
	if (cookie) {
		try {
			const { data } = await axios.get<string>(`https://www.instagram.com/p/${shortcode}/`, {
				headers,
				timeout: 10_000,
			});
			const ogVideo = data.match(/property="og:video"\s+content="([^"]+)"/)?.[1];
			const ogImage = data.match(/property="og:image"\s+content="([^"]+)"/)?.[1];
			const urls: Array<{ url: string; type: 'image' | 'video' }> = [];
			if (ogVideo) urls.push({ url: decodeXmlEntities(ogVideo), type: 'video' });
			else if (ogImage) urls.push({ url: decodeXmlEntities(ogImage), type: 'image' });
			if (urls.length) return { urls };
		} catch {
			// Handled below
		}
	}

	return {
		urls: [],
		error: 'Instagram blocked anonymous extraction for this post. Set `COBALT_API_URL` (self-hosted Cobalt v10) or `IG_COOKIE` in `.env` to download Instagram media reliably.',
	};
};

export interface IInstagramUserProfile {
	username: string;
	full_name: string;
	biography: string;
	is_verified: boolean;
	is_private: boolean;
	posts_count: number;
	followers: number;
	following: number;
	profile_url: string;
}

export const fetchInstagramUser = async (
	username: string
): Promise<{ user?: IInstagramUserProfile; error?: string }> => {
	const clean = username.replace(/^@/, '').trim();
	const cookie = process.env.IG_COOKIE?.trim();
	try {
		const { data } = await axios.get<{
			data?: {
				user?: {
					username: string;
					full_name: string;
					biography: string;
					is_verified: boolean;
					is_private: boolean;
					edge_owner_to_timeline_media?: { count: number };
					edge_followed_by?: { count: number };
					edge_follow?: { count: number };
					profile_pic_url_hd?: string;
					profile_pic_url?: string;
				};
			};
		}>(
			`https://www.instagram.com/api/v1/users/web_profile_info/?username=${encodeURIComponent(clean)}`,
			{
				headers: {
					'User-Agent': BROWSER_UA,
					'x-ig-app-id': '936619743392459',
					...(cookie ? { Cookie: cookie } : {}),
				},
				timeout: 10_000,
			}
		);
		const u = data?.data?.user;
		if (!u) return { error: `Instagram user "${clean}" not found.` };
		return {
			user: {
				username: u.username,
				full_name: u.full_name,
				biography: u.biography || 'None',
				is_verified: Boolean(u.is_verified),
				is_private: Boolean(u.is_private),
				posts_count: u.edge_owner_to_timeline_media?.count ?? 0,
				followers: u.edge_followed_by?.count ?? 0,
				following: u.edge_follow?.count ?? 0,
				profile_url: u.profile_pic_url_hd || u.profile_pic_url || '',
			},
		};
	} catch (err) {
		const status = (err as { response?: { status?: number } }).response?.status;
		if (status === 404) return { error: `Instagram user "${clean}" not found.` };
		return {
			error:
				'Instagram rate-limited anonymous profile lookups (HTTP ' +
				(status || 'error') +
				'). Set `IG_COOKIE` in `.env` for reliable Instagram profile lookups.',
		};
	}
};

const OTAKUGIFS_REACTIONS = new Set([
	'airkiss',
	'angrystare',
	'bite',
	'bleh',
	'blush',
	'brofist',
	'celebrate',
	'cheers',
	'clap',
	'confused',
	'cool',
	'cry',
	'cuddle',
	'dance',
	'drool',
	'evillaugh',
	'facepalm',
	'handhold',
	'happy',
	'headbang',
	'hug',
	'huh',
	'kiss',
	'laugh',
	'lick',
	'love',
	'mad',
	'nervous',
	'no',
	'nom',
	'nosebleed',
	'nuzzle',
	'nyah',
	'pat',
	'peek',
	'pinch',
	'poke',
	'pout',
	'punch',
	'roll',
	'run',
	'sad',
	'scared',
	'shout',
	'shrug',
	'shy',
	'sigh',
	'sing',
	'sip',
	'slap',
	'sleep',
	'slowclap',
	'smack',
	'smile',
	'smug',
	'sneeze',
	'sorry',
	'stare',
	'stop',
	'surprised',
	'sweat',
	'thumbsup',
	'tickle',
	'tired',
	'wave',
	'wink',
	'woah',
	'yawn',
	'yay',
	'yes',
]);

const isWebpBuffer = (buf: Buffer): boolean =>
	buf.length >= 12 &&
	buf.subarray(0, 4).toString('ascii') === 'RIFF' &&
	buf.subarray(8, 12).toString('ascii') === 'WEBP';

const isGifBuffer = (buf: Buffer): boolean =>
	buf.length >= 6 &&
	(buf.subarray(0, 6).toString('ascii') === 'GIF87a' ||
		buf.subarray(0, 6).toString('ascii') === 'GIF89a');

export const capWhatsAppImage = async (buf: Buffer): Promise<Buffer> => {
	if (buf.length <= 4_500_000) return buf;
	try {
		return await sharp(buf)
			.resize({ width: 2048, height: 2048, fit: 'inside', withoutEnlargement: true })
			.jpeg({ quality: 86 })
			.toBuffer();
	} catch {
		return buf;
	}
};

const downloadNormalizedImage = async (url: string): Promise<Buffer | null> => {
	try {
		const { data } = await axios.get<ArrayBuffer>(url, {
			responseType: 'arraybuffer',
			headers: { 'User-Agent': BROWSER_UA },
			timeout: 12_000,
		});
		const buf = Buffer.from(data);
		if (!buf.length) return null;
		const pngOrRaw = isWebpBuffer(buf) ? await sharp(buf).png().toBuffer() : buf;
		return await capWhatsAppImage(pngOrRaw);
	} catch {
		return null;
	}
};

export const fetchReactionGif = async (
	reaction: string,
	keys: { klipyKey?: string; giphyKey?: string } = {}
): Promise<IGifMediaResult | null> => {
	const clean = reaction.trim().toLowerCase();
	if (NEKOS_BEST_GIF_CATEGORIES.has(clean)) {
		try {
			const { data } = await axios.get<{ results?: Array<{ url?: string }> }>(
				`https://nekos.best/api/v2/${clean}?amount=10`,
				{ timeout: 8_000 }
			);
			const list = (data.results || []).filter((r) => Boolean(r.url));
			if (list.length) {
				const pick = list[Math.floor(Math.random() * list.length)];
				return { url: pick.url!, kind: 'gif', source: 'nekos.best' };
			}
		} catch {
			// Fall back to otakugifs / GIF search
		}
	}

	if (OTAKUGIFS_REACTIONS.has(clean)) {
		try {
			const { data } = await axios.get<{ url?: string }>(
				`https://api.otakugifs.xyz/gif?reaction=${encodeURIComponent(clean)}`,
				{ timeout: 8_000 }
			);
			if (data?.url) return { url: data.url, kind: 'gif', source: 'nekos.best' };
		} catch {
			// Fall back to searchGifMedia
		}
	}

	return await searchGifMedia(`anime ${clean}`, keys);
};

export type SfwAnimeCategory =
	| 'waifu'
	| 'neko'
	| 'fox_girl'
	| 'holo'
	| 'kemonomimi'
	| 'feet'
	| 'wallpaper';

const fetchNekosBestImage = async (endpoint: string): Promise<string | null> => {
	const { data } = await axios.get<{ results?: Array<{ url?: string }> }>(
		`https://nekos.best/api/v2/${endpoint}`,
		{ timeout: 8_000 }
	);
	return data?.results?.[0]?.url || null;
};

const fetchNekobotUrl = async (type: string): Promise<string | null> => {
	const { data } = await axios.get<{ success?: boolean; message?: string }>(
		`https://nekobot.xyz/api/image?type=${encodeURIComponent(type)}`,
		{ timeout: 8_000 }
	);
	return data?.success && data?.message ? data.message : null;
};

const fetchNekosLifeUrl = async (endpoint: string): Promise<string | null> => {
	const { data } = await axios.get<{ url?: string }>(
		`https://nekos.life/api/v2/img/${encodeURIComponent(endpoint)}`,
		{ timeout: 8_000 }
	);
	return data?.url || null;
};

const fetchNekosApiUrl = async (options: {
	rating?: string;
	tag?: string;
}): Promise<string | null> => {
	const params = new URLSearchParams({ limit: '5' });
	if (options.rating) params.set('rating', options.rating);
	if (options.tag) params.set('tags', options.tag);
	const { data } = await axios.get<Array<{ url?: string }>>(
		`https://api.nekosapi.com/v4/images/random?${params.toString()}`,
		{ timeout: 8_000 }
	);
	const list = (Array.isArray(data) ? data : []).filter((i) => Boolean(i?.url));
	if (!list.length) return null;
	return list[Math.floor(Math.random() * list.length)].url || null;
};

export const fetchSfwAnimeImage = async (
	category: SfwAnimeCategory
): Promise<{ url: string; buffer: Buffer } | null> => {
	const providers: Array<() => Promise<string | null>> = [];
	if (category === 'waifu') {
		providers.push(
			() => fetchNekosBestImage('waifu'),
			() => fetchNekosLifeUrl('waifu')
		);
	} else if (category === 'neko') {
		providers.push(
			() => fetchNekosBestImage('neko'),
			() => fetchNekosLifeUrl('neko'),
			() => fetchNekobotUrl('neko')
		);
	} else if (category === 'fox_girl') {
		providers.push(
			() => fetchNekosBestImage('kitsune'),
			() => fetchNekosLifeUrl('fox_girl')
		);
	} else if (category === 'holo') {
		providers.push(
			() => fetchNekobotUrl('holo'),
			() => fetchNekosBestImage('waifu')
		);
	} else if (category === 'kemonomimi') {
		providers.push(
			() => fetchNekobotUrl('kemonomimi'),
			() => fetchNekosBestImage('neko')
		);
	} else if (category === 'feet') {
		providers.push(() => fetchNekobotUrl('feet'));
	} else if (category === 'wallpaper') {
		providers.push(
			async () => {
				const walls = await searchAnimeWallpapers('anime', 10);
				if (!walls.length) return null;
				return walls[Math.floor(Math.random() * walls.length)];
			},
			() => fetchNekosLifeUrl('wallpaper')
		);
	}

	for (const getUrl of providers) {
		try {
			const url = await getUrl();
			if (!url) continue;
			const buffer = await downloadNormalizedImage(url);
			if (buffer) return { url, buffer };
		} catch {
			// Try next provider
		}
	}
	return null;
};

export type NsfwAnimeCategory =
	| 'maid'
	| 'masturbation'
	| 'pussy'
	| 'thighs'
	| 'anal'
	| 'blowjob'
	| 'nsfwkitsune'
	| 'nsfwneko'
	| 'nsfwwaifu'
	| 'yuri'
	| 'lewdkemo'
	| 'hentai'
	| 'erofeet'
	| 'tits'
	| 'trap';

const NSFW_PROVIDER_MAP: Record<NsfwAnimeCategory, Array<() => Promise<string | null>>> = {
	maid: [
		() => fetchNekosApiUrl({ rating: 'explicit', tag: 'maid' }),
		() => fetchNekobotUrl('hentai'),
	],
	masturbation: [() => fetchNekobotUrl('pgif'), () => fetchNekosApiUrl({ rating: 'explicit' })],
	pussy: [
		() => fetchNekosApiUrl({ rating: 'explicit', tag: 'pussy' }),
		() => fetchNekobotUrl('hentai'),
	],
	thighs: [
		() => fetchNekobotUrl('hthigh'),
		() => fetchNekobotUrl('thigh'),
		() => fetchNekosApiUrl({ rating: 'explicit' }),
	],
	anal: [
		() => fetchNekobotUrl('anal'),
		() => fetchNekosApiUrl({ rating: 'explicit', tag: 'anal' }),
	],
	blowjob: [() => fetchNekobotUrl('blowjob'), () => fetchNekobotUrl('hentai')],
	nsfwkitsune: [
		() => fetchNekobotUrl('hkitsune'),
		() => fetchNekosApiUrl({ rating: 'explicit' }),
	],
	nsfwneko: [
		() => fetchNekobotUrl('hneko'),
		() => fetchNekobotUrl('lewdneko'),
		() => fetchNekosApiUrl({ rating: 'explicit' }),
	],
	nsfwwaifu: [
		() => fetchNekobotUrl('hentai'),
		() => fetchNekobotUrl('hmidriff'),
		() => fetchNekosApiUrl({ rating: 'explicit' }),
	],
	yuri: [() => fetchNekosApiUrl({ rating: 'explicit' }), () => fetchNekobotUrl('hentai')],
	lewdkemo: [() => fetchNekobotUrl('hkitsune'), () => fetchNekobotUrl('hneko')],
	hentai: [() => fetchNekobotUrl('hentai'), () => fetchNekosApiUrl({ rating: 'explicit' })],
	erofeet: [() => fetchNekobotUrl('feet'), () => fetchNekobotUrl('hthigh')],
	tits: [() => fetchNekobotUrl('boobs'), () => fetchNekobotUrl('paizuri')],
	trap: [() => fetchNekosApiUrl({ rating: 'explicit' }), () => fetchNekobotUrl('hentai')],
};

export const fetchNsfwAnimeMedia = async (
	category: NsfwAnimeCategory
): Promise<{ url: string; buffer: Buffer; isAnimated: boolean } | null> => {
	const providers = NSFW_PROVIDER_MAP[category] || [];
	for (const getUrl of providers) {
		try {
			const url = await getUrl();
			if (!url) continue;
			const { data } = await axios.get<ArrayBuffer>(url, {
				responseType: 'arraybuffer',
				headers: { 'User-Agent': BROWSER_UA },
				timeout: 12_000,
			});
			const raw = Buffer.from(data);
			if (!raw.length) continue;
			if (isGifBuffer(raw) || /\.gif(\?|$)/i.test(url)) {
				return { url, buffer: raw, isAnimated: true };
			}
			const buffer = isWebpBuffer(raw) ? await sharp(raw).png().toBuffer() : raw;
			return { url, buffer, isAnimated: false };
		} catch {
			// Try next provider
		}
	}
	return null;
};

export const searchAnimeWallpapers = async (query: string, limit = 20): Promise<string[]> => {
	try {
		const { data } = await axios.get<{ data?: Array<{ path?: string }> }>(
			`https://wallhaven.cc/api/v1/search?q=${encodeURIComponent(query)}&categories=010&purity=100`,
			{ headers: { 'User-Agent': BOT_UA }, timeout: 10_000 }
		);
		const urls = (data?.data || []).map((i) => i.path).filter((u): u is string => Boolean(u));
		if (urls.length) return urls.slice(0, limit);
	} catch {
		// Fall back to DDG images
	}
	const ddg = await searchDDGImages(`${query} anime wallpaper`).catch(() => []);
	return ddg.map((i) => i.image).slice(0, limit);
};

export interface IAniListCharacterProfile {
	name: string;
	nativeName: string;
	gender: string;
	age: string;
	bloodType: string;
	favourites: number;
	sourceTitle: string;
	description: string;
	siteUrl: string;
	imageUrl: string;
}

export const fetchRandomAnimeCharacter = async (): Promise<IAniListCharacterProfile | null> => {
	// AniList caps paginated lookups at 5,000 entries (500 pages at perPage=10)
	const page = Math.floor(Math.random() * 450) + 1;
	const { data } = await axios.post<{
		data?: {
			Page?: {
				characters?: Array<{
					name?: { full?: string; native?: string };
					gender?: string;
					age?: string;
					bloodType?: string;
					favourites?: number;
					description?: string;
					siteUrl?: string;
					image?: { large?: string };
					media?: { nodes?: Array<{ title?: { romaji?: string; english?: string } }> };
				}>;
			};
		};
	}>(
		'https://graphql.anilist.co',
		{
			query: `query ($page: Int) {
				Page(page: $page, perPage: 10) {
					characters(sort: FAVOURITES_DESC) {
						name { full native }
						gender
						age
						bloodType
						favourites
						description(asHtml: false)
						siteUrl
						image { large }
						media(perPage: 1, sort: POPULARITY_DESC) {
							nodes { title { romaji english } }
						}
					}
				}
			}`,
			variables: { page },
		},
		{ timeout: 10_000 }
	);
	const list = (data?.data?.Page?.characters || []).filter((c) =>
		Boolean(c.name?.full && c.image?.large)
	);
	if (!list.length) return null;
	const c = list[Math.floor(Math.random() * list.length)];
	const mediaTitle =
		c.media?.nodes?.[0]?.title?.english || c.media?.nodes?.[0]?.title?.romaji || 'Anime';
	return {
		name: c.name?.full || 'Unknown',
		nativeName: c.name?.native || '',
		gender: c.gender || 'Unknown',
		age: c.age || 'Unknown',
		bloodType: c.bloodType || 'Unknown',
		favourites: c.favourites || 0,
		sourceTitle: mediaTitle,
		description: (c.description || 'No description available.')
			.replace(/~![\s\S]*?!~/g, '')
			.slice(0, 700),
		siteUrl: c.siteUrl || '',
		imageUrl: c.image?.large || '',
	};
};

export interface IAiringAnimeRecommendation {
	title: string;
	airedOn: string;
	episodes: string;
	score: string;
	description: string;
	url: string;
	thumbnail: string;
}

export const fetchAiringAnimeRecommendations = async (): Promise<IAiringAnimeRecommendation[]> => {
	try {
		const { data } = await axios.post<{
			data?: {
				Page?: {
					media?: Array<{
						title?: { romaji?: string; english?: string };
						episodes?: number | null;
						averageScore?: number | null;
						description?: string | null;
						siteUrl?: string;
						coverImage?: { extraLarge?: string; large?: string };
						startDate?: { year?: number; month?: number; day?: number };
					}>;
				};
			};
		}>(
			'https://graphql.anilist.co',
			{
				query: `query {
					Page(page: 1, perPage: 20) {
						media(type: ANIME, status: RELEASING, sort: POPULARITY_DESC) {
							title { romaji english }
							episodes
							averageScore
							description(asHtml: false)
							siteUrl
							coverImage { extraLarge large }
							startDate { year month day }
						}
					}
				}`,
			},
			{ timeout: 10_000 }
		);
		const list = data?.data?.Page?.media || [];
		if (list.length) {
			return list.map((m) => {
				const sd = m.startDate;
				const aired = sd?.year
					? [sd.year, sd.month, sd.day].filter(Boolean).join('-')
					: 'Currently Airing';
				return {
					title: m.title?.english || m.title?.romaji || 'Unknown',
					airedOn: aired,
					episodes: m.episodes ? String(m.episodes) : 'Ongoing',
					score: m.averageScore ? `${(m.averageScore / 10).toFixed(1)}/10` : 'N/A',
					description: (m.description || 'No synopsis available.')
						.replace(/<[^>]+>/g, '')
						.slice(0, 700),
					url: m.siteUrl || '',
					thumbnail: m.coverImage?.extraLarge || m.coverImage?.large || '',
				};
			});
		}
	} catch {
		// Fall back to Kitsu
	}

	const { data: kitsu } = await axios.get<{
		data?: Array<{
			id: string;
			attributes?: {
				canonicalTitle?: string;
				startDate?: string;
				episodeCount?: number | null;
				averageRating?: string | null;
				synopsis?: string | null;
				posterImage?: { large?: string; original?: string };
			};
		}>;
	}>('https://kitsu.io/api/edge/anime?filter[status]=current&page[limit]=20', {
		headers: { Accept: 'application/vnd.api+json' },
		timeout: 10_000,
	});
	return (kitsu?.data || []).map((k) => ({
		title: k.attributes?.canonicalTitle || 'Unknown',
		airedOn: k.attributes?.startDate || 'Currently Airing',
		episodes: k.attributes?.episodeCount ? String(k.attributes.episodeCount) : 'Ongoing',
		score: k.attributes?.averageRating || 'N/A',
		description: (k.attributes?.synopsis || 'No synopsis available.').slice(0, 700),
		url: `https://kitsu.io/anime/${k.id}`,
		thumbnail: k.attributes?.posterImage?.large || k.attributes?.posterImage?.original || '',
	}));
};

const isDisallowedScreenshotHost = (hostname: string): boolean => {
	const host = hostname
		.trim()
		.toLowerCase()
		.replace(/^\[|\]$/g, '');
	if (
		!host ||
		host === 'localhost' ||
		host === '::1' ||
		host === '0.0.0.0' ||
		host.endsWith('.local') ||
		host.endsWith('.internal') ||
		host.startsWith('127.') ||
		host.startsWith('10.') ||
		host.startsWith('192.168.') ||
		host.startsWith('169.254.') ||
		host.startsWith('fc') ||
		host.startsWith('fd') ||
		host.startsWith('fe80')
	) {
		return true;
	}
	const octets = host.split('.').map(Number);
	if (octets.length === 4 && octets[0] === 172 && octets[1] >= 16 && octets[1] <= 31) {
		return true;
	}
	return false;
};

export const captureSafeScreenshot = async (rawInput: string): Promise<Buffer> => {
	const normalized = /^https?:\/\//i.test(rawInput.trim())
		? rawInput.trim()
		: `https://${rawInput.trim()}`;
	const parsed = new URL(normalized);
	if (parsed.protocol !== 'http:' && parsed.protocol !== 'https:') {
		throw new Error('Only http and https URLs are supported.');
	}
	if (isDisallowedScreenshotHost(parsed.hostname)) {
		throw new Error('Private or local network URLs cannot be screenshotted.');
	}

	const thumUrl = `https://image.thum.io/get/width/1280/crop/800/noanimate/${parsed.toString()}`;
	try {
		const { data, headers } = await axios.get<ArrayBuffer>(thumUrl, {
			responseType: 'arraybuffer',
			headers: { 'User-Agent': BROWSER_UA },
			timeout: 18_000,
		});
		const ct = String(headers['content-type'] || '');
		const buf = Buffer.from(data);
		if (ct.includes('image') && buf.length > 512) return buf;
	} catch {
		// Fall back to Microlink screenshot endpoint
	}

	const { data: micro } = await axios.get<{
		data?: { screenshot?: { url?: string } };
	}>(
		`https://api.microlink.io/?url=${encodeURIComponent(parsed.toString())}&screenshot=true&meta=false`,
		{ timeout: 15_000 }
	);
	const shotUrl = micro?.data?.screenshot?.url;
	if (!shotUrl) throw new Error('Screenshot service returned no image.');
	const imgBuf = await downloadNormalizedImage(shotUrl);
	if (!imgBuf) throw new Error('Failed to download generated screenshot.');
	return imgBuf;
};

const OFFLINE_CHAT_REPLIES = [
	'_*Flamboyant! Tell me more—I am listening! 🌸*_',
	'_*Haha! Now that has real flashiness to it! ✨*_',
	'_*Stay sharp, shinobi—ask me anything anytime! 🔥*_',
	'_*Intriguing... let us handle it with pure style! 💎*_',
];

const GEMINI_CHAT_MODELS = [
	'gemini-3.5-flash-lite',
	'gemini-flash-lite-latest',
	'gemini-3.8-flash',
] as const;

export const generateGeminiReply = async (prompt: string): Promise<string | null> => {
	const geminiKey = process.env.GEMINI_API_KEY?.trim();
	if (!geminiKey) return null;

	const customModel = process.env.GEMINI_MODEL?.trim();
	const models = customModel
		? [customModel, ...GEMINI_CHAT_MODELS.filter((m) => m !== customModel)]
		: [...GEMINI_CHAT_MODELS];

	const instruction = `Reply concisely (1-2 sentences) in character as Tengen Uzui from Demon Slayer (flamboyant, flashy, confident) to: ${prompt}`;

	for (const model of models) {
		try {
			const { data } = await axios.post<{
				candidates?: Array<{
					content?: { parts?: Array<{ text?: string; thought?: boolean }> };
				}>;
			}>(
				`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(
					model
				)}:generateContent`,
				{
					contents: [{ parts: [{ text: instruction }] }],
				},
				{
					headers: {
						'Content-Type': 'application/json',
						'x-goog-api-key': geminiKey,
					},
					timeout: 12_000,
				}
			);
			const parts = data?.candidates?.[0]?.content?.parts || [];
			const text = parts
				.filter((p) => !p.thought && typeof p.text === 'string')
				.map((p) => p.text)
				.join('')
				.trim();
			if (text) return text;
		} catch {
			// Try next active Gemini model
		}
	}

	return null;
};

export const generateChatReply = async (
	input: string,
	uid: string,
	chatBotUrl?: string
): Promise<string> => {
	const prompt = input.trim();
	if (!prompt) return '_*Flamboyant 🌸*_';

	const geminiText = await generateGeminiReply(prompt);
	if (geminiText) return geminiText;

	if (chatBotUrl) {
		try {
			const parsed = new URL(chatBotUrl);
			const params = parsed.searchParams;
			const targetUrl =
				params.has('bid') && params.has('key')
					? `http://api.brainshop.ai/get?bid=${encodeURIComponent(
							params.get('bid') || ''
						)}&key=${encodeURIComponent(params.get('key') || '')}&uid=${encodeURIComponent(
							uid
						)}&msg=${encodeURIComponent(prompt)}`
					: chatBotUrl
							.replace(/\{msg\}/g, encodeURIComponent(prompt))
							.replace(/\{uid\}/g, encodeURIComponent(uid));
			const res = await axios.get<{ cnt?: string; reply?: string; response?: string }>(
				targetUrl,
				{
					timeout: 8_000,
				}
			);
			const reply = res.data?.cnt || res.data?.reply || res.data?.response;
			if (reply) return reply;
		} catch {
			// Fall back cleanly
		}
	}

	return OFFLINE_CHAT_REPLIES[Math.floor(Math.random() * OFFLINE_CHAT_REPLIES.length)];
};

export const resolveImageOrAvatarBuffer = async (
	client: WAClient,
	M: ISimplifiedMessage,
	preferTarget = true
): Promise<{ buffer: Buffer | null; usedFallback: boolean }> => {
	if (M.WAMessage?.message?.imageMessage) {
		return { buffer: await client.downloadMediaMessage(M.WAMessage), usedFallback: false };
	}
	if (M.quoted?.message?.message?.imageMessage) {
		return { buffer: await client.downloadMediaMessage(M.quoted.message), usedFallback: false };
	}
	if (preferTarget) {
		const target = M.mentioned[0] || M.quoted?.sender || M.sender.jid;
		try {
			const url = await client.getProfilePicture(target);
			const buf = await downloadNormalizedImage(url);
			if (buf) return { buffer: buf, usedFallback: false };
		} catch {
			// PFP unavailable due to privacy settings
		}
	}
	const localFallback = client.assets.get('404') || client.assets.get('supp') || null;
	return { buffer: localFallback, usedFallback: true };
};

export const fetchMarriageGif = async (client: WAClient): Promise<string> => {
	const tags = ['hug', 'kiss', 'cuddle'] as const;
	const picked = tags[Math.floor(Math.random() * tags.length)];
	try {
		const { data } = await axios.get<{ results?: Array<{ url?: string }> }>(
			`https://nekos.best/api/v2/${picked}?amount=5`,
			{ timeout: 8_000 }
		);
		const list = (data?.results || []).filter((r) => Boolean(r.url));
		if (list.length) return list[Math.floor(Math.random() * list.length)].url!;
	} catch {
		// Fall back to existing ship asset
	}

	const rawShip = client.assets.get('ship');
	if (rawShip) {
		const parsed = JSON.parse(rawShip.toString()) as {
			shipJson?: Array<{ gifLink: string }>;
		};
		const list = parsed.shipJson || [];
		if (list.length) return list[Math.floor(Math.random() * list.length)].gifLink;
	}
	throw new Error('Could not resolve wedding GIF.');
};

export const sendNsfwCategoryReply = async (
	client: WAClient,
	M: ISimplifiedMessage,
	category: NsfwAnimeCategory,
	caption: string
): Promise<void> => {
	if (!(await client.getGroupData(M.from)).nsfw) {
		return void (await M.reply(
			`This is not a NSFW group, Type ${client.config.prefix}act nsfw to enable it 🎈`
		));
	}
	const media = await fetchNsfwAnimeMedia(category);
	if (!media) {
		return void (await M.reply('✖️ Could not fetch image right now. Please try again later.'));
	}
	if (media.isAnimated) {
		const videoBuf = await client.util.GIFBufferToVideoBuffer(media.buffer).catch(() => null);
		if (!videoBuf) {
			return void (await M.reply('✖️ Failed to convert animated GIF to video.'));
		}
		return void (await M.reply(videoBuf, MessageType.video, Mimetype.gif, undefined, caption));
	}
	await M.reply(media.buffer, MessageType.image, undefined, undefined, caption);
};

export interface IWebSearchResult {
	title: string;
	link: string;
	snippet: string;
}

interface IDDGTopicItem {
	Text?: string;
	FirstURL?: string;
	Result?: string;
	Topics?: IDDGTopicItem[];
}

const stripHtml = (input: string): string =>
	decodeXmlEntities(
		input
			.replace(/<[^>]+>/g, ' ')
			.replace(/\s+/g, ' ')
			.trim()
	);

export const searchDuckDuckGoWeb = async (
	query: string,
	limit = 5
): Promise<IWebSearchResult[]> => {
	const results: IWebSearchResult[] = [];
	const seenLinks = new Set<string>();
	const pushResult = (title: string, link: string, snippet: string): void => {
		if (!link || seenLinks.has(link) || results.length >= limit) return;
		seenLinks.add(link);
		results.push({ title: title || link, link, snippet });
	};

	try {
		const { data: ddg } = await axios.get<{
			Heading?: string;
			AbstractText?: string;
			AbstractURL?: string;
			Answer?: string;
			Results?: IDDGTopicItem[];
			RelatedTopics?: IDDGTopicItem[];
		}>(
			`https://api.duckduckgo.com/?q=${encodeURIComponent(query)}&format=json&no_html=1&skip_disambig=1`,
			{ headers: { 'User-Agent': BOT_UA }, timeout: 8_000 }
		);

		for (const item of ddg.Results || []) {
			if (item.FirstURL && item.Text) {
				pushResult(ddg.Heading || query, item.FirstURL, item.Text);
			}
		}

		if (ddg.AbstractText && ddg.AbstractURL) {
			pushResult(ddg.Heading || query, ddg.AbstractURL, ddg.AbstractText);
		} else if (ddg.Answer) {
			pushResult(
				ddg.Heading || query,
				`https://duckduckgo.com/?q=${encodeURIComponent(query)}`,
				ddg.Answer
			);
		}

		const flatTopics: IDDGTopicItem[] = [];
		for (const entry of ddg.RelatedTopics || []) {
			if (entry.Topics?.length) flatTopics.push(...entry.Topics);
			else flatTopics.push(entry);
		}

		for (const topic of flatTopics) {
			if (results.length >= limit) break;
			if (!topic.FirstURL || !topic.Text) continue;
			if (/duckduckgo\.com\/c\//i.test(topic.FirstURL)) continue;
			const anchorMatch = topic.Result?.match(/<a[^>]*>([\s\S]*?)<\/a>/i)?.[1];
			const anchorTitle = anchorMatch ? stripHtml(anchorMatch) : '';
			const splitIdx = topic.Text.indexOf(' - ');
			let title = anchorTitle;
			let snippet = topic.Text;
			if (!title && splitIdx > 0) {
				title = topic.Text.slice(0, splitIdx).trim();
				snippet = topic.Text.slice(splitIdx + 3).trim();
			} else if (title && snippet.startsWith(title)) {
				snippet =
					snippet
						.slice(title.length)
						.replace(/^\s*[-,:]\s*/, '')
						.trim() || topic.Text;
			}
			pushResult(title || query, topic.FirstURL, snippet);
		}
	} catch {
		// Fall through to Wikipedia Search API
	}

	if (results.length < limit) {
		try {
			const { data: wiki } = await axios.get<{
				query?: { search?: Array<{ title: string; snippet?: string }> };
			}>(
				`https://en.wikipedia.org/w/api.php?action=query&list=search&srsearch=${encodeURIComponent(query)}&srlimit=${limit}&format=json`,
				{ headers: { 'User-Agent': BOT_UA }, timeout: 8_000 }
			);
			for (const entry of wiki.query?.search || []) {
				if (results.length >= limit) break;
				const url = `https://en.wikipedia.org/wiki/${encodeURIComponent(entry.title.replace(/\s+/g, '_'))}`;
				pushResult(entry.title, url, stripHtml(entry.snippet || 'Wikipedia article'));
			}
		} catch {
			// Return whatever was collected
		}
	}

	return results.slice(0, limit);
};

export interface ISongLyricsResult {
	title: string;
	artist: string;
	url: string;
	image: string;
	lyrics: string;
}

const cleanLrcTimestamps = (raw: string): string =>
	raw
		.replace(/\r\n/g, '\n')
		.split('\n')
		.map((line) => line.replace(/^\[\d{1,2}:\d{2}(?:\.\d+)?\]\s*/g, '').trimEnd())
		.join('\n')
		.replace(/\n{3,}/g, '\n\n')
		.trim();

export const fetchSongLyrics = async (
	query: string,
	geniusKey?: string
): Promise<ISongLyricsResult | null> => {
	const term = query.trim();
	if (!term) return null;

	let title = '';
	let artist = '';
	let url = '';
	let image = '';

	const key = geniusKey?.trim();
	if (key) {
		try {
			const { data } = await axios.get<{
				response?: {
					hits?: Array<{
						type?: string;
						result?: {
							title?: string;
							url?: string;
							song_art_image_url?: string;
							header_image_thumbnail_url?: string;
							primary_artist?: { name?: string };
						};
					}>;
				};
			}>(`https://api.genius.com/search?q=${encodeURIComponent(term)}`, {
				headers: {
					Authorization: `Bearer ${key}`,
					'User-Agent': BOT_UA,
				},
				timeout: 10_000,
			});
			const hits = data?.response?.hits || [];
			const hit = hits.find((h) => h.type === 'song')?.result || hits[0]?.result;
			if (hit?.title) {
				title = hit.title.trim();
				artist = hit.primary_artist?.name?.trim() || '';
				url = hit.url || '';
				image = hit.song_art_image_url || hit.header_image_thumbnail_url || '';
			}
		} catch {
			// Fall back to keyless LRCLIB search
		}
	}

	let lyrics = '';

	if (artist && title) {
		try {
			const { data } = await axios.get<{ lyrics?: string }>(
				`https://api.lyrics.ovh/v1/${encodeURIComponent(artist)}/${encodeURIComponent(title)}`,
				{ headers: { 'User-Agent': BOT_UA }, timeout: 8_000 }
			);
			if (data?.lyrics?.trim()) {
				lyrics = cleanLrcTimestamps(data.lyrics);
			}
		} catch {
			// Fall through to LRCLIB
		}

		if (!lyrics) {
			try {
				const { data } = await axios.get<{
					plainLyrics?: string;
					syncedLyrics?: string;
				}>(
					`https://lrclib.net/api/get?track_name=${encodeURIComponent(title)}&artist_name=${encodeURIComponent(artist)}`,
					{ headers: { 'User-Agent': BOT_UA }, timeout: 8_000 }
				);
				const raw = data?.plainLyrics || data?.syncedLyrics || '';
				if (raw.trim()) lyrics = cleanLrcTimestamps(raw);
			} catch {
				// Fall through to LRCLIB search
			}
		}
	}

	if (!lyrics) {
		try {
			const { data } = await axios.get<
				Array<{
					trackName?: string;
					artistName?: string;
					plainLyrics?: string;
					syncedLyrics?: string;
				}>
			>(`https://lrclib.net/api/search?q=${encodeURIComponent(term)}`, {
				headers: { 'User-Agent': BOT_UA },
				timeout: 8_000,
			});
			const cleanArtist = artist.replace(/\s*\([^)]*\)/g, '').trim();
			const cleanTitle = title.replace(/\s*\([^)]*\)/g, '').trim();
			const withLyrics = (data || []).filter((entry) =>
				Boolean((entry.plainLyrics || entry.syncedLyrics || '').trim())
			);
			let match = withLyrics[0];
			let bestScore = -1;
			for (const entry of withLyrics) {
				const combined = `${entry.trackName || ''} ${entry.artistName || ''}`;
				let score = scoreCandidateMatch([entry.trackName, combined], cleanTitle || term);
				if (cleanArtist) {
					score += scoreCandidateMatch([entry.artistName], cleanArtist);
				} else {
					score += scoreCandidateMatch([entry.artistName, combined], term);
				}
				if (entry.plainLyrics?.trim()) score += 5;
				if (score > bestScore) {
					bestScore = score;
					match = entry;
				}
			}
			if (match) {
				lyrics = cleanLrcTimestamps(match.plainLyrics || match.syncedLyrics || '');
				if (!title) title = match.trackName || term;
				if (!artist) artist = match.artistName || '';
				if (!url) url = 'https://lrclib.net/';
			}
		} catch {
			// Handled below
		}
	}

	if (!title && !lyrics) return null;
	return { title: title || term, artist, url, image, lyrics };
};

export interface IAniListTitleLike {
	title?: {
		romaji?: string;
		english?: string;
		userPreferred?: string;
	};
	format?: string;
	meanScore?: number | null;
	averageScore?: number | null;
}

export interface IAniListCharacterLike {
	name?: {
		full?: string;
		native?: string;
	};
}

const normalizeSearchText = (value?: string): string =>
	(value || '')
		.toLowerCase()
		.replace(/[^\p{L}\p{N}\s]/gu, ' ')
		.replace(/\s+/g, ' ')
		.trim();

const scoreCandidateMatch = (candidates: Array<string | undefined>, query: string): number => {
	const normQuery = normalizeSearchText(query);
	if (!normQuery) return 0;
	const queryWords = normQuery.split(' ').filter(Boolean);
	let best = 0;

	for (const raw of candidates) {
		const normCand = normalizeSearchText(raw);
		if (!normCand) continue;

		let score = 0;
		if (normCand === normQuery) {
			score = 120;
		} else if (normCand.startsWith(normQuery)) {
			score = 80 + Math.max(0, 20 - Math.floor((normCand.length - normQuery.length) / 3));
		} else if (normCand.includes(normQuery)) {
			score = 50 + Math.max(0, 15 - Math.floor((normCand.length - normQuery.length) / 4));
		} else if (queryWords.length) {
			const candWords = new Set(normCand.split(' '));
			const hits = queryWords.filter((w) => candWords.has(w)).length;
			score = Math.round((hits / queryWords.length) * 35);
		}
		if (score > best) best = score;
	}

	return best;
};

export const pickBestAniListMedia = <T extends IAniListTitleLike>(
	items: T[],
	query: string,
	preferredFormat?: string
): T | null => {
	if (!items.length) return null;
	let bestItem = items[0];
	let bestScore = -1;

	for (const item of items) {
		let score = scoreCandidateMatch(
			[item.title?.english, item.title?.romaji, item.title?.userPreferred],
			query
		);
		if (score > 0 && preferredFormat && item.format === preferredFormat) {
			score += 15;
		}
		if (score > 0) {
			score += (item.meanScore || item.averageScore || 0) * 0.1;
		}
		if (score > bestScore) {
			bestScore = score;
			bestItem = item;
		}
	}

	return bestItem;
};

export const pickBestAniListCharacter = <T extends IAniListCharacterLike>(
	items: T[],
	query: string
): T | null => {
	if (!items.length) return null;
	let bestItem = items[0];
	let bestScore = -1;

	for (const item of items) {
		const score = scoreCandidateMatch([item.name?.full, item.name?.native], query);
		if (score > bestScore) {
			bestScore = score;
			bestItem = item;
		}
	}

	return bestItem;
};
