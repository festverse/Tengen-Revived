import yts from 'yt-search';
import type * as YtdlModule from '@distube/ytdl-core';
import type { VideoInfo } from '@distube/ytdl-core';
import request from './request';

export interface IYTSearchItem {
	id: string;
	url: string;
	title: string;
	author: string;
	durationSeconds: number;
	timestamp: string;
	ago: string;
	views: number;
	thumbnail: string;
}

const formatSeconds = (totalSeconds?: number): string => {
	if (!totalSeconds || totalSeconds <= 0) return '0:00';
	const hrs = Math.floor(totalSeconds / 3600);
	const mins = Math.floor((totalSeconds % 3600) / 60);
	const secs = Math.floor(totalSeconds % 60);
	if (hrs > 0) {
		return `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
	}
	return `${mins}:${String(secs).padStart(2, '0')}`;
};

type YtdlNamespace = typeof YtdlModule;

const importESM = new Function('specifier', 'return import(specifier)') as <T>(
	specifier: string
) => Promise<T>;

let ytdlPromise: Promise<{ ytdl: InstanceType<YtdlNamespace['Ytdl']>; mod: YtdlNamespace }> | null =
	null;

const getYtdl = async () => {
	if (!ytdlPromise) {
		ytdlPromise = importESM<YtdlNamespace>('@distube/ytdl-core').then((mod) => ({
			ytdl: new mod.Ytdl(),
			mod,
		}));
	}
	return ytdlPromise;
};

export default class YT {
	id: string;

	constructor(
		public url: string,
		public type: 'audio' | 'video'
	) {
		this.id = this.parseId();
	}

	validateURL = (): boolean => {
		if (!this.id) return false;
		return /^(https?:\/\/)?(www\.|m\.|music\.)?(youtube\.com|youtu\.be)\//i.test(this.url);
	};

	static search = async (query: string, limit = 5): Promise<IYTSearchItem[]> => {
		try {
			const { ytdl, mod } = await getYtdl();
			const results = await ytdl.search(query, {
				limit,
				type: mod.SearchType.Video,
			});
			if (results?.length) {
				return results.slice(0, limit).map((v) => ({
					id: v.id,
					url: v.url,
					title: v.title,
					author: v.author?.name || 'YouTube',
					durationSeconds: v.lengthSeconds || 0,
					timestamp: formatSeconds(v.lengthSeconds),
					ago: '',
					views: v.viewCount || 0,
					thumbnail:
						v.thumbnails?.[v.thumbnails.length - 1]?.url ||
						`https://i.ytimg.com/vi/${v.id}/hqdefault.jpg`,
				}));
			}
		} catch {
			// Fall back to yt-search if @distube/ytdl-core search fails
		}

		try {
			const { videos } = await yts(query);
			return (videos || []).slice(0, limit).map((v) => ({
				id: v.videoId,
				url: v.url,
				title: v.title,
				author: v.author?.name || 'YouTube',
				durationSeconds: v.seconds || 0,
				timestamp: v.timestamp || formatSeconds(v.seconds),
				ago: v.ago || '',
				views: v.views || 0,
				thumbnail: v.thumbnail || `https://i.ytimg.com/vi/${v.videoId}/hqdefault.jpg`,
			}));
		} catch {
			return [];
		}
	};

	getInfo = async (): Promise<VideoInfo> => {
		const { ytdl } = await getYtdl();
		return await ytdl.getInfo(this.url);
	};

	getBuffer = async (): Promise<Buffer> => {
		const { ytdl, mod } = await getYtdl();
		const info = await ytdl.getInfo(this.url);
		const stream = ytdl.download(
			info,
			this.type === 'audio'
				? { quality: mod.Quality.HighestAudio, filter: { hasAudio: true, hasVideo: false } }
				: { quality: mod.Quality.Highest }
		);
		const chunks: Buffer[] = [];
		return await new Promise<Buffer>((resolve, reject) => {
			stream.on('data', (chunk: Buffer | Uint8Array) => chunks.push(Buffer.from(chunk)));
			stream.on('end', () => resolve(Buffer.concat(chunks)));
			stream.on('error', (err) => reject(err));
		});
	};

	getThumbnail = async (): Promise<Buffer> =>
		await request.buffer(`https://i.ytimg.com/vi/${this.id}/hqdefault.jpg`);

	parseId = (): string => {
		try {
			const parsed = new URL(this.url);
			if (parsed.hostname.includes('youtu.be')) {
				return parsed.pathname.replace(/^\/+/, '').split('/')[0] || '';
			}
			const v = parsed.searchParams.get('v');
			if (v) return v;
			const parts = parsed.pathname.split('/').filter(Boolean);
			if (parts[0] === 'shorts' || parts[0] === 'embed' || parts[0] === 'live') {
				return parts[1] || '';
			}
		} catch {
			// ignore invalid URL
		}
		return '';
	};
}
