import axios from 'axios';
import SpotifyWebApi from 'spotify-web-api-node';
import YT from './YT';

const getConfiguredSpotifyApi = () => {
	const clientId = process.env.SPOTIFY_CLIENT_ID?.trim();
	const clientSecret = process.env.SPOTIFY_CLIENT_SECRET?.trim();
	if (!clientId || !clientSecret) return null;
	return new SpotifyWebApi({ clientId, clientSecret });
};

export interface ISpotifyTrackInfo {
	name?: string;
	artists?: string[];
	album_name?: string;
	release_date?: string;
	cover_url?: string;
	error?: string;
}

export default class Spotify {
	private cachedInfo: ISpotifyTrackInfo | null = null;

	constructor(public url: string) {}

	private extractTrackId = (): string | null => {
		const match = this.url.match(/track\/([a-zA-Z0-9]+)/);
		return match?.[1] || null;
	};

	getInfo = async (): Promise<ISpotifyTrackInfo> => {
		if (this.cachedInfo) return this.cachedInfo;
		const trackId = this.extractTrackId();
		const spotifyApi = trackId ? getConfiguredSpotifyApi() : null;
		if (trackId && spotifyApi) {
			try {
				const tokenRes = await spotifyApi.clientCredentialsGrant();
				spotifyApi.setAccessToken(tokenRes.body.access_token);
				const trackRes = await spotifyApi.getTrack(trackId);
				const track = trackRes.body;
				this.cachedInfo = {
					name: track.name,
					artists: track.artists.map((a: { name: string }) => a.name),
					album_name: track.album.name,
					release_date: track.album.release_date,
					cover_url: track.album.images[0]?.url,
				};
				return this.cachedInfo;
			} catch {
				// Fall through to Spotify oEmbed fallback
			}
		}

		try {
			const { data } = await axios.get<{
				title?: string;
				thumbnail_url?: string;
			}>(`https://open.spotify.com/oembed?url=${encodeURIComponent(this.url)}`, {
				timeout: 8_000,
			});
			if (!data?.title) return { error: `Error Fetching ${this.url}` };

			let artists: string[] = [];
			let releaseDate = '';
			if (trackId) {
				try {
					const { data: html } = await axios.get<string>(
						`https://open.spotify.com/track/${trackId}`,
						{ timeout: 8_000 }
					);
					const decodeHtml = (s: string) =>
						s
							.replace(/&amp;/g, '&')
							.replace(/&#0*39;|&#x27;/g, "'")
							.replace(/&quot;/g, '"')
							.trim();
					const desc = html.match(/name="description"\s+content="([^"]+)"/i)?.[1];
					const descMatch = desc?.match(/\bSong\s*·\s*([^·]+?)\s*·\s*(\d{4})\b/i);
					if (descMatch) {
						artists = descMatch[1]
							.split(/\s*,\s*/)
							.map(decodeHtml)
							.filter(Boolean);
						releaseDate = descMatch[2];
					} else {
						const title = html.match(/<title>([^<]+)<\/title>/i)?.[1];
						const titleArtist = title?.match(
							/(?:song and lyrics|Song, Lyrics, and Music Video) by ([^|]+?)\s*\|\s*Spotify/i
						)?.[1];
						if (titleArtist) artists = [decodeHtml(titleArtist)];
					}
				} catch {
					// Keep oEmbed fields when track page is unavailable
				}
			}

			this.cachedInfo = {
				name: data.title,
				artists,
				album_name: 'Spotify',
				release_date: releaseDate,
				cover_url: data.thumbnail_url,
			};
			return this.cachedInfo;
		} catch {
			return { error: `Error Fetching ${this.url}` };
		}
	};

	getAudio = async (): Promise<Buffer> => {
		const info = await this.getInfo();
		if (info.error || !info.name) {
			throw new Error(info.error || 'Could not resolve Spotify track');
		}
		const query = [info.name, ...(info.artists || [])].join(' ').trim();
		const videos = await YT.search(query, 1);
		if (!videos.length) throw new Error(`No YouTube audio match found for "${query}"`);
		return await new YT(videos[0].url, 'audio').getBuffer();
	};
}
