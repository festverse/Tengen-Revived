import { Boom } from '@hapi/boom';
import chalk from 'chalk';
import { EventEmitter } from 'events';
import moment from 'moment';
import { join } from 'path';
import pino from 'pino';
import qrImage from 'qr-image';
import qrcodeTerminal from 'qrcode-terminal';
import axios from 'axios';
import DatabaseHandler from '../Handlers/DatabaseHandler';
import {
	IConfig,
	IExtendedGroupMetadata,
	IExtendedGroupParticipant,
	IFeatureModel,
	IGroupModel,
	ISimplifiedMessage,
	IUserModel,
} from '../typings';
import {
	AnyMessageContent,
	BaileysNamespace,
	GroupMetadata,
	GroupParticipant,
	GroupSettingChange,
	MessageType,
	Mimetype,
	MiscMessageGenerationOptions,
	WAMessage,
	WAMessageKey,
	WASocket,
	loadBaileys,
	proto,
} from './BaileysCompat';
import Utils from './Utils';

export interface IContactEntry {
	notify?: string;
	vname?: string;
	name?: string;
	lid?: string;
	phoneNumber?: string;
}

export interface IChatSummary {
	jid: string;
	read_only?: boolean;
	archive?: boolean;
}

export default class WAClient extends EventEmitter {
	public assets = new Map<string, Buffer>();
	public sock: WASocket | null = null;
	public state: 'connecting' | 'open' | 'close' = 'close';
	public QR: Buffer | null = null;
	public DB = new DatabaseHandler();
	public util = new Utils();
	public features = new Map<string, boolean>();
	public contacts: Record<string, IContactEntry> = {};

	private baileys: BaileysNamespace | null = null;
	private chatsMap = new Map<string, IChatSummary>();
	private groupCache = new Map<string, { data: IExtendedGroupMetadata; expiresAt: number }>();
	private lidToPnMap = new Map<string, string>();
	private sentMessageIds = new Set<string>();
	private reconnectTimer: NodeJS.Timeout | null = null;
	private reconnectAttempts = 0;
	private isConnecting = false;
	private readonly authDir: string;

	public chats = {
		all: (): IChatSummary[] => Array.from(this.chatsMap.values()),
	};

	constructor(public config: IConfig) {
		super();
		this.setMaxListeners(50);
		this.authDir = join(process.cwd(), 'sessions', this.config.session);
	}

	get user(): {
		jid: string;
		lid: string;
		name: string;
		notify: string;
		vname: string;
		short: string;
	} {
		const rawId = this.sock?.user?.id || '';
		const rawLid = this.sock?.user?.lid || '';
		return {
			jid: this.normalizeJid(rawId),
			lid: this.normalizeJid(rawLid),
			name: this.sock?.user?.name || '',
			notify: this.sock?.user?.notify || '',
			vname: this.sock?.user?.verifiedName || '',
			short: this.sock?.user?.name || '',
		};
	}

	private normalizeJid = (jid?: string | null): string => {
		if (!jid) return '';
		if (this.baileys) return this.baileys.jidNormalizedUser(jid);
		return jid.replace(/:\d+(?=@)/, '');
	};

	private trackSentId = (id?: string | null): void => {
		if (!id) return;
		this.sentMessageIds.add(id);
		setTimeout(() => this.sentMessageIds.delete(id), 60_000);
	};

	private rememberLidMapping = (lid?: string | null, pn?: string | null): void => {
		if (!lid || !pn) return;
		const normLid = this.normalizeJid(lid);
		const normPn = this.normalizeJid(pn);
		if (normLid.endsWith('@lid') && normPn.endsWith('@s.whatsapp.net')) {
			this.lidToPnMap.set(normLid, normPn);
		}
	};

	public resolveJidString = (
		rawJid?: string | null,
		groupMeta?: IExtendedGroupMetadata | GroupMetadata | null
	): string => {
		if (!rawJid) return '';
		const normalized = this.normalizeJid(rawJid);
		if (!normalized.endsWith('@lid')) return normalized;

		const mapped = this.lidToPnMap.get(normalized);
		if (mapped) return mapped;

		const contactPn = this.contacts[normalized]?.phoneNumber;
		if (contactPn) {
			const clean = this.normalizeJid(contactPn);
			this.rememberLidMapping(normalized, clean);
			return clean;
		}

		if (groupMeta?.participants) {
			const found = groupMeta.participants.find(
				(p) =>
					this.normalizeJid(p.id) === normalized ||
					this.normalizeJid(p.lid) === normalized
			);
			if (found?.phoneNumber) {
				const clean = this.normalizeJid(found.phoneNumber);
				this.rememberLidMapping(normalized, clean);
				return clean;
			}
		}

		return normalized;
	};

	private resolveParticipantJid = (
		participant: Partial<GroupParticipant> & { jid?: string }
	): string => {
		if (participant.phoneNumber) {
			const cleanPn = this.normalizeJid(participant.phoneNumber);
			this.rememberLidMapping(participant.lid || participant.id, cleanPn);
			return cleanPn;
		}
		if (participant.jid) {
			const clean = this.resolveJidString(participant.jid);
			this.rememberLidMapping(participant.lid || participant.id, clean);
			return clean;
		}
		return this.resolveJidString(participant.id);
	};

	private enrichGroupMetadata = (meta: GroupMetadata): IExtendedGroupMetadata => {
		const participants: IExtendedGroupParticipant[] = (meta.participants || []).map((p) => {
			const resolvedJid = this.resolveParticipantJid(p);
			const isAdmin = p.admin === 'admin' || p.admin === 'superadmin' || Boolean(p.isAdmin);
			return {
				...p,
				jid: resolvedJid,
				isAdmin,
			};
		});
		const admins = participants.filter((p) => p.isAdmin).map((p) => p.jid);
		const owner = meta.ownerPn
			? this.normalizeJid(meta.ownerPn)
			: meta.owner
				? this.resolveJidString(meta.owner, meta)
				: '';
		return {
			...meta,
			owner,
			participants,
			admins,
		};
	};

	private syncGroups = async (): Promise<void> => {
		if (!this.sock) return;
		try {
			const groups = await this.sock.groupFetchAllParticipating();
			const now = Date.now();
			for (const [jid, meta] of Object.entries(groups)) {
				this.chatsMap.set(jid, { jid, read_only: false, archive: false });
				this.groupCache.set(jid, {
					data: this.enrichGroupMetadata(meta),
					expiresAt: now + 60_000,
				});
			}
		} catch (err) {
			this.log(`Failed to sync participating groups: ${(err as Error).message}`, true);
		}
	};

	public connect = async (): Promise<void> => {
		if (this.isConnecting) return;
		this.isConnecting = true;
		try {
			const baileys = await loadBaileys();
			this.baileys = baileys;
			const { state, saveCreds } = await baileys.useMultiFileAuthState(this.authDir);
			const versionInfo = await baileys.fetchLatestBaileysVersion().catch(() => null);

			const sock = baileys.default({
				...(versionInfo && !versionInfo.error ? { version: versionInfo.version } : {}),
				auth: state,
				logger: pino({ level: 'fatal' }) as unknown as Parameters<
					typeof baileys.default
				>[0]['logger'],
				browser: baileys.Browsers.macOS('Safari'),
				markOnlineOnConnect: true,
				syncFullHistory: false,
				cachedGroupMetadata: async (jid: string) => {
					const cached = this.groupCache.get(jid);
					if (cached && cached.expiresAt > Date.now()) return cached.data;
					return undefined;
				},
			});

			this.sock = sock;
			this.registerSocketEvents(sock, baileys, saveCreds);
		} finally {
			this.isConnecting = false;
		}
	};

	private registerSocketEvents = (
		sock: WASocket,
		baileys: BaileysNamespace,
		saveCreds: () => Promise<void>
	): void => {
		sock.ev.on('creds.update', async () => {
			await saveCreds();
		});

		sock.ev.on('connection.update', async (update) => {
			const { connection, lastDisconnect, qr } = update;
			if (qr) {
				this.QR = qrImage.imageSync(qr);
				qrcodeTerminal.generate(qr, { small: true });
				this.log(
					chalk.redBright(
						`Scan the QR code above to continue | You can also authenticate at http://localhost:${
							process.env.PORT || 4040
						}`
					)
				);
			}

			if (connection === 'connecting') {
				this.state = 'connecting';
			} else if (connection === 'open') {
				this.state = 'open';
				this.QR = null;
				this.reconnectAttempts = 0;
				if (sock.user?.lid && sock.user?.id) {
					this.rememberLidMapping(sock.user.lid, sock.user.id);
				}
				await this.syncGroups();
				this.emit('open');
			} else if (connection === 'close') {
				this.state = 'close';
				const statusCode = (lastDisconnect?.error as Boom | undefined)?.output?.statusCode;
				const loggedOut = statusCode === baileys.DisconnectReason.loggedOut;
				if (loggedOut) {
					this.log(
						chalk.red(
							`Session logged out. Delete "${this.authDir}" and restart to scan a new QR code.`
						),
						true
					);
					return;
				}
				if (!this.reconnectTimer) {
					const delayMs = Math.min(3000 * Math.max(1, ++this.reconnectAttempts), 30_000);
					this.log(
						`Connection closed (${statusCode ?? 'unknown'}). Reconnecting in ${delayMs / 1000}s...`,
						true
					);
					this.reconnectTimer = setTimeout(() => {
						this.reconnectTimer = null;
						void this.connect();
					}, delayMs);
				}
			}
		});

		sock.ev.on('lid-mapping.update', ({ lid, pn }) => {
			this.rememberLidMapping(lid, pn);
		});

		sock.ev.on('messaging-history.set', ({ chats, contacts, lidPnMappings }) => {
			if (lidPnMappings) {
				for (const pair of lidPnMappings) {
					this.rememberLidMapping(pair.lid, pair.pn);
				}
			}
			for (const c of contacts || []) {
				this.rememberLidMapping(c.lid || c.id, c.phoneNumber);
				const key = this.resolveJidString(c.phoneNumber || c.id);
				this.contacts[key] = {
					...this.contacts[key],
					notify: c.notify || this.contacts[key]?.notify,
					name: c.name || this.contacts[key]?.name,
					vname: c.verifiedName || this.contacts[key]?.vname,
					lid: c.lid || this.contacts[key]?.lid,
					phoneNumber: c.phoneNumber || this.contacts[key]?.phoneNumber,
				};
			}
			for (const chat of chats || []) {
				if (chat.id) {
					this.chatsMap.set(chat.id, {
						jid: chat.id,
						read_only: Boolean(chat.readOnly),
						archive: Boolean(chat.archived),
					});
				}
			}
		});

		sock.ev.on('contacts.upsert', (contacts) => {
			for (const c of contacts) {
				this.rememberLidMapping(c.lid || c.id, c.phoneNumber);
				const key = this.resolveJidString(c.phoneNumber || c.id);
				this.contacts[key] = {
					...this.contacts[key],
					notify: c.notify || this.contacts[key]?.notify,
					name: c.name || this.contacts[key]?.name,
					vname: c.verifiedName || this.contacts[key]?.vname,
					lid: c.lid || this.contacts[key]?.lid,
					phoneNumber: c.phoneNumber || this.contacts[key]?.phoneNumber,
				};
			}
		});

		sock.ev.on('contacts.update', (updates) => {
			for (const c of updates) {
				if (!c.id) continue;
				this.rememberLidMapping(c.lid || c.id, c.phoneNumber);
				const key = this.resolveJidString(c.phoneNumber || c.id);
				this.contacts[key] = {
					...this.contacts[key],
					...(c.notify ? { notify: c.notify } : {}),
					...(c.name ? { name: c.name } : {}),
					...(c.verifiedName ? { vname: c.verifiedName } : {}),
					...(c.lid ? { lid: c.lid } : {}),
					...(c.phoneNumber ? { phoneNumber: c.phoneNumber } : {}),
				};
			}
		});

		sock.ev.on('chats.upsert', (chats) => {
			for (const chat of chats) {
				if (chat.id) {
					this.chatsMap.set(chat.id, {
						jid: chat.id,
						read_only: Boolean(chat.readOnly),
						archive: Boolean(chat.archived),
					});
				}
			}
		});

		sock.ev.on('chats.update', (updates) => {
			for (const u of updates) {
				if (!u.id) continue;
				const prev = this.chatsMap.get(u.id) || { jid: u.id };
				this.chatsMap.set(u.id, {
					jid: u.id,
					read_only: u.readOnly ?? prev.read_only,
					archive: u.archived ?? prev.archive,
				});
			}
		});

		sock.ev.on('chats.delete', (jids) => {
			for (const jid of jids) {
				this.chatsMap.delete(jid);
			}
		});

		sock.ev.on('groups.upsert', (groups) => {
			const now = Date.now();
			for (const g of groups) {
				this.chatsMap.set(g.id, { jid: g.id, read_only: false, archive: false });
				this.groupCache.set(g.id, {
					data: this.enrichGroupMetadata(g),
					expiresAt: now + 60_000,
				});
			}
		});

		sock.ev.on('groups.update', (updates) => {
			for (const u of updates) {
				if (u.id) this.groupCache.delete(u.id);
			}
		});

		sock.ev.on('group-participants.update', (event) => {
			this.groupCache.delete(event.id);
			const participants = (event.participants || []).map((p) =>
				typeof p === 'string' ? this.resolveJidString(p) : this.resolveParticipantJid(p)
			);
			const actor = event.authorPn
				? this.normalizeJid(event.authorPn)
				: event.author
					? this.resolveJidString(event.author)
					: undefined;
			this.emit('group-participants-update', {
				jid: event.id,
				participants,
				actor,
				action: event.action,
			});
		});

		sock.ev.on('call', (calls) => {
			for (const call of calls) {
				if (call.status !== 'offer') continue;
				const caller = call.callerPn
					? this.normalizeJid(call.callerPn)
					: this.resolveJidString(call.from);
				this.emit('incoming-call', {
					id: call.id,
					from: caller,
					rawFrom: call.from,
				});
			}
		});

		sock.ev.on('messages.upsert', async ({ messages, type }) => {
			if (type !== 'notify') return;
			for (const msg of messages) {
				if (!msg.message) continue;
				if (msg.key.id && this.sentMessageIds.has(msg.key.id)) continue;
				if (msg.key.remoteJid) {
					if (!this.chatsMap.has(msg.key.remoteJid)) {
						this.chatsMap.set(msg.key.remoteJid, { jid: msg.key.remoteJid });
					}
				}
				const rawSender =
					msg.key.participantAlt ||
					msg.key.participant ||
					msg.key.remoteJidAlt ||
					msg.key.remoteJid;
				if (rawSender) {
					const resolved = this.resolveJidString(rawSender);
					if (msg.pushName) {
						this.contacts[resolved] = {
							...this.contacts[resolved],
							notify: msg.pushName,
						};
					}
				}
				try {
					await this.emitNewMessage(this.simplifyMessage(msg));
				} catch (err) {
					this.log(`Error processing message: ${(err as Error).message}`, true);
				}
			}
		});
	};

	emitNewMessage = async (M: Promise<ISimplifiedMessage>): Promise<void> =>
		void this.emit('new-message', await M);

	supportedMediaMessages: string[] = [MessageType.image, MessageType.video];

	private unwrapMessage = (msg?: proto.IMessage | null): proto.IMessage | undefined => {
		let current = msg ?? undefined;
		for (let depth = 0; depth < 5 && current; depth++) {
			if (current.ephemeralMessage?.message) {
				current = current.ephemeralMessage.message;
			} else if (current.documentWithCaptionMessage?.message) {
				current = current.documentWithCaptionMessage.message;
			} else if (current.editedMessage?.message?.protocolMessage?.editedMessage) {
				current = current.editedMessage.message.protocolMessage.editedMessage;
			} else {
				break;
			}
		}
		return current;
	};

	simplifyMessage = async (M: WAMessage): Promise<ISimplifiedMessage> => {
		const unwrapped = this.unwrapMessage(M.message);
		if (unwrapped) {
			M.message = unwrapped;
		}
		const jid = M.key.remoteJid || '';
		const chat: 'group' | 'dm' = jid.endsWith('g.us') ? 'group' : 'dm';
		const baileys = this.baileys || (await loadBaileys());
		const type = (baileys.getContentType(M.message || undefined) || '') as MessageType | string;
		const groupMetadata: IExtendedGroupMetadata | null =
			chat === 'group' ? await this.groupMetadata(jid).catch(() => null) : null;

		const rawParticipant =
			chat === 'group'
				? M.key.participantAlt || M.key.participant || M.participant || jid
				: M.key.remoteJidAlt || jid;
		const user = M.key.fromMe
			? this.user.jid
			: this.resolveJidString(rawParticipant, groupMetadata);
		if (M.key.participant && M.key.participantAlt) {
			this.rememberLidMapping(M.key.participant, M.key.participantAlt);
		}
		if (M.key.remoteJid && M.key.remoteJidAlt) {
			this.rememberLidMapping(M.key.remoteJid, M.key.remoteJidAlt);
		}

		const info = this.getContact(user);
		const sender = {
			jid: user,
			username:
				M.pushName ||
				info.notify ||
				info.vname ||
				info.name ||
				user.split('@')[0] ||
				'User',
			isAdmin: Boolean(groupMetadata?.admins?.includes(user)),
		};

		const msgContent = M.message as Record<string, any> | undefined;
		const activePayload = type && msgContent ? msgContent[type] : undefined;

		let content: string | null = null;
		if (type === MessageType.text && M.message?.conversation) {
			content = M.message.conversation;
		} else if (this.supportedMediaMessages.includes(type)) {
			content = (M.message?.imageMessage?.caption ?? M.message?.videoMessage?.caption) || '';
		} else if (type === MessageType.extendedText && M.message?.extendedTextMessage?.text) {
			content = M.message.extendedTextMessage.text;
		} else if (type === MessageType.document && M.message?.documentMessage?.caption) {
			content = M.message.documentMessage.caption;
		} else if (M.message?.buttonsResponseMessage?.selectedButtonId) {
			content = M.message.buttonsResponseMessage.selectedButtonId;
		} else if (M.message?.listResponseMessage?.singleSelectReply?.selectedRowId) {
			content = M.message.listResponseMessage.singleSelectReply.selectedRowId;
		}

		const contextInfo = (activePayload?.contextInfo ||
			M.message?.extendedTextMessage?.contextInfo ||
			M.message?.imageMessage?.contextInfo ||
			M.message?.videoMessage?.contextInfo) as proto.IContextInfo | undefined;

		const quoted: NonNullable<ISimplifiedMessage['quoted']> = {};
		if (contextInfo?.quotedMessage) {
			const quotedSender = contextInfo.participant
				? this.resolveJidString(contextInfo.participant, groupMetadata)
				: null;
			quoted.sender = quotedSender;
			quoted.message = {
				key: {
					remoteJid: jid,
					fromMe: quotedSender ? quotedSender === this.user.jid : false,
					id: contextInfo.stanzaId || '',
					participant:
						chat === 'group' ? contextInfo.participant || undefined : undefined,
				},
				message: contextInfo.quotedMessage,
				stanzaId: contextInfo.stanzaId || undefined,
			};
		} else {
			quoted.message = null;
			quoted.sender = null;
		}

		const mentioned = (contextInfo?.mentionedJid || [])
			.filter((v): v is string => Boolean(v))
			.map((m) => this.resolveJidString(m, groupMetadata));

		return {
			type,
			content,
			chat,
			sender,
			quoted,
			args: content?.split(' ') || [],
			reply: async (
				replyContent: string | Buffer,
				replyType?: MessageType,
				mime?: Mimetype | string,
				mention?: string[],
				caption?: string,
				thumbnail?: Buffer
			) => {
				const options: Record<string, unknown> = {
					quoted: M,
					caption,
					mimetype: mime,
					contextInfo: mention ? { mentionedJid: mention } : undefined,
				};
				if (thumbnail) options.thumbnail = thumbnail;
				return await this.sendMessage(
					jid,
					replyContent,
					replyType || MessageType.text,
					options
				);
			},
			mentioned,
			from: jid,
			groupMetadata,
			WAMessage: M,
			urls: this.util.getUrls(content || ''),
		};
	};

	public sendMessage = async (
		jid: string,
		content: string | Buffer | { url: string } | Record<string, any>,
		type?: MessageType | string,
		options: Record<string, any> = {}
	): Promise<WAMessage | undefined> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');

		const sendOptions: MiscMessageGenerationOptions = {};
		if (options.quoted) sendOptions.quoted = options.quoted;
		if (options.backgroundColor) sendOptions.backgroundColor = options.backgroundColor;
		if (options.font !== undefined) sendOptions.font = options.font;
		if (jid === 'status@broadcast') {
			const statusList = new Set<string>([
				...Object.keys(this.contacts).filter((k) => k.endsWith('@s.whatsapp.net')),
				...this.config.mods.filter((k) => k.endsWith('@s.whatsapp.net')),
			]);
			if (this.user.jid) statusList.add(this.user.jid);
			sendOptions.statusJidList = Array.from(statusList);
		}

		// Direct modern payload passthrough (e.g. { delete: key })
		if (
			typeof content === 'object' &&
			!Buffer.isBuffer(content) &&
			!('url' in content) &&
			!('text' in content && (type === MessageType.text || type === MessageType.extendedText))
		) {
			const sent = await this.sock.sendMessage(
				jid,
				content as AnyMessageContent,
				sendOptions
			);
			this.trackSentId(sent?.key?.id);
			return sent;
		}

		const rawContext = options.contextInfo as proto.IContextInfo | undefined;
		const mentions = (rawContext?.mentionedJid || []).filter((v): v is string => Boolean(v));
		const hasExtraContext = Boolean(rawContext?.externalAdReply);
		const contextInfo = hasExtraContext ? rawContext : undefined;

		let payload: AnyMessageContent;
		const resolvedType = type || MessageType.text;

		if (resolvedType === MessageType.image) {
			payload = {
				image: content as Buffer | { url: string },
				caption: options.caption,
				...(mentions.length ? { mentions } : {}),
				...(contextInfo ? { contextInfo } : {}),
			};
		} else if (resolvedType === MessageType.video) {
			const isGif = options.mimetype === Mimetype.gif || options.gifPlayback === true;
			payload = {
				video: content as Buffer | { url: string },
				caption: options.caption,
				gifPlayback: isGif,
				...(options.mimetype && !isGif ? { mimetype: options.mimetype } : {}),
				...(mentions.length ? { mentions } : {}),
				...(contextInfo ? { contextInfo } : {}),
			};
		} else if (resolvedType === MessageType.sticker) {
			payload = {
				sticker: content as Buffer | { url: string },
				...(mentions.length ? { mentions } : {}),
				...(contextInfo ? { contextInfo } : {}),
			};
		} else if (resolvedType === MessageType.audio) {
			payload = {
				audio: content as Buffer | { url: string },
				mimetype: options.mimetype || 'audio/mp4',
				ptt: Boolean(options.ptt),
				...(contextInfo ? { contextInfo } : {}),
			} as AnyMessageContent;
		} else if (resolvedType === MessageType.document) {
			payload = {
				document: content as Buffer | { url: string },
				mimetype: options.mimetype || 'application/octet-stream',
				fileName: options.filename || options.fileName || 'file',
				caption: options.caption,
				...(contextInfo ? { contextInfo } : {}),
			};
		} else {
			const textValue =
				typeof content === 'string'
					? content
					: typeof content === 'object' && 'text' in content
						? String(content.text)
						: String(content);
			if (
				typeof content === 'object' &&
				!Buffer.isBuffer(content) &&
				'backgroundArgb' in content &&
				typeof content.backgroundArgb === 'number'
			) {
				sendOptions.backgroundColor = `#${content.backgroundArgb.toString(16).padStart(8, '0').slice(2)}`;
			}
			payload = {
				text: textValue,
				...(mentions.length ? { mentions } : {}),
				...(contextInfo ? { contextInfo } : {}),
			};
		}

		const sent = await this.sock.sendMessage(jid, payload, sendOptions);
		this.trackSentId(sent?.key?.id);
		return sent;
	};

	public downloadMediaMessage = async (msg: WAMessage): Promise<Buffer> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		return await this.sock.downloadMediaMessage(msg, 'buffer', {});
	};

	public getProfilePicture = async (jid: string): Promise<string> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		const url = await this.sock.profilePictureUrl(jid, 'image');
		if (!url) throw new Error('Profile picture not accessible');
		return url;
	};

	public getStatus = async (jid: string): Promise<{ status: string }> => {
		if (!this.sock) return { status: '' };
		try {
			const result = await this.sock.fetchStatus(jid);
			const entry = result?.[0] as { status?: { status?: string | null } } | undefined;
			return { status: entry?.status?.status || '' };
		} catch {
			return { status: '' };
		}
	};

	public groupMetadata = async (jid: string): Promise<IExtendedGroupMetadata> => {
		const cached = this.groupCache.get(jid);
		if (cached && cached.expiresAt > Date.now()) {
			return cached.data;
		}
		return await this.fetchGroupMetadataFromWA(jid);
	};

	public fetchGroupMetadataFromWA = async (jid: string): Promise<IExtendedGroupMetadata> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		const meta = await this.sock.groupMetadata(jid);
		const enriched = this.enrichGroupMetadata(meta);
		this.groupCache.set(jid, { data: enriched, expiresAt: Date.now() + 60_000 });
		return enriched;
	};

	public groupMakeAdmin = async (jid: string, participants: string[]): Promise<unknown> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		this.groupCache.delete(jid);
		return await this.sock.groupParticipantsUpdate(jid, participants, 'promote');
	};

	public groupDemoteAdmin = async (jid: string, participants: string[]): Promise<unknown> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		this.groupCache.delete(jid);
		return await this.sock.groupParticipantsUpdate(jid, participants, 'demote');
	};

	public groupAdd = async (jid: string, participants: string[]): Promise<unknown> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		this.groupCache.delete(jid);
		return await this.sock.groupParticipantsUpdate(jid, participants, 'add');
	};

	public groupRemove = async (jid: string, participants: string[]): Promise<unknown> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		this.groupCache.delete(jid);
		return await this.sock.groupParticipantsUpdate(jid, participants, 'remove');
	};

	public groupLeave = async (jid: string): Promise<void> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		this.groupCache.delete(jid);
		this.chatsMap.delete(jid);
		await this.sock.groupLeave(jid);
	};

	public groupUpdateSubject = async (jid: string, subject: string): Promise<void> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		this.groupCache.delete(jid);
		await this.sock.groupUpdateSubject(jid, subject);
	};

	public groupUpdateDescription = async (jid: string, description: string): Promise<void> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		this.groupCache.delete(jid);
		await this.sock.groupUpdateDescription(jid, description);
	};

	public groupInviteCode = async (jid: string): Promise<string> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		return (await this.sock.groupInviteCode(jid)) || '';
	};

	public revokeInvite = async (jid: string): Promise<string | undefined> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		return await this.sock.groupRevokeInvite(jid);
	};

	public acceptInvite = async (code: string): Promise<{ status: number; gid: string }> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		const gid = await this.sock.groupAcceptInvite(code);
		if (!gid) return { status: 401, gid: '' };
		return { status: 200, gid };
	};

	public groupSettingChange = async (
		jid: string,
		setting: GroupSettingChange | string,
		value: boolean
	): Promise<void> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		this.groupCache.delete(jid);
		if (setting === GroupSettingChange.settingsChange) {
			await this.sock.groupSettingUpdate(jid, value ? 'locked' : 'unlocked');
			return;
		}
		await this.sock.groupSettingUpdate(jid, value ? 'announcement' : 'not_announcement');
	};

	public deleteMessage = async (jid: string, key: WAMessageKey): Promise<unknown> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		return await this.sock.sendMessage(jid, { delete: key });
	};

	public blockUser = async (jid: string): Promise<void> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		await this.sock.updateBlockStatus(jid, 'block');
	};

	public isOnWhatsApp = async (
		jid: string
	): Promise<{ jid: string; exists: boolean } | undefined> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		const res = await this.sock.onWhatsApp(jid);
		return res?.[0];
	};

	public rejectCall = async (callId: string, callFrom: string): Promise<void> => {
		if (!this.sock) throw new Error('WhatsApp socket is not connected');
		await this.sock.rejectCall(callId, callFrom);
	};

	log = (text: string, error?: boolean): void => {
		console.log(
			chalk[error ? 'red' : 'green']('[Tengen-Uzui]'),
			chalk.blue(moment(Date.now()).format('DD/MM HH:mm:ss')),
			chalk.yellowBright(text)
		);
	};

	getContact = (jid: string): IContactEntry => {
		return this.contacts[jid] || {};
	};

	/** Checks whether a JID matches either this bot's PN JID or LID. */
	isSelfJid = (jid?: string | null): boolean =>
		Boolean(jid && (jid === this.user.jid || jid === this.user.lid));

	isBotAdmin = (groupMetadata?: IExtendedGroupMetadata | null): boolean => {
		const admins = groupMetadata?.admins || [];
		if (!admins.length) return false;
		const ownJid = this.user.jid;
		const ownLid = this.user.lid;
		return Boolean((ownJid && admins.includes(ownJid)) || (ownLid && admins.includes(ownLid)));
	};

	getUser = async (jid: string): Promise<IUserModel> => {
		let user = await this.DB.user.findOne({ jid });
		if (!user) {
			user = await new this.DB.user({ jid }).save();
		}
		return user;
	};

	getBuffer = async (url: string): Promise<Buffer> =>
		(await axios.get<Buffer>(url, { responseType: 'arraybuffer' })).data;

	fetch = async <T>(url: string): Promise<T> => (await axios.get<T>(url)).data;

	banUser = async (jid: string): Promise<void> => {
		const result = await this.DB.user.updateOne({ jid }, { $set: { ban: true } });
		if (!result.matchedCount) {
			await new this.DB.user({ jid, ban: true }).save();
		}
	};

	unbanUser = async (jid: string): Promise<void> => {
		const result = await this.DB.user.updateOne({ jid }, { $set: { ban: false } });
		if (!result.matchedCount) {
			await new this.DB.user({ jid, ban: false }).save();
		}
	};

	setXp = async (jid: string, min: number, max: number): Promise<void> => {
		const Xp = Math.floor(Math.random() * max) + min;
		const result = await this.DB.user.updateOne({ jid }, { $inc: { Xp } });
		if (!result.matchedCount) {
			await new this.DB.user({ jid, Xp }).save();
		}
	};

	modifyAllChats = async (
		action: 'archive' | 'unarchive' | 'pin' | 'unpin' | 'mute' | 'unmute' | 'delete' | 'clear'
	): Promise<{ status: 200 | 500 }> => {
		if (!this.sock) return { status: 500 };
		const chats = this.chats.all();
		try {
			for (const chat of chats) {
				if (action === 'archive') {
					await this.sock.chatModify({ archive: true, lastMessages: [] }, chat.jid);
				} else if (action === 'unarchive') {
					await this.sock.chatModify({ archive: false, lastMessages: [] }, chat.jid);
				} else if (action === 'pin') {
					await this.sock.chatModify({ pin: true }, chat.jid);
				} else if (action === 'unpin') {
					await this.sock.chatModify({ pin: false }, chat.jid);
				} else if (action === 'mute') {
					await this.sock.chatModify({ mute: Date.now() + 8 * 60 * 60 * 1000 }, chat.jid);
				} else if (action === 'unmute') {
					await this.sock.chatModify({ mute: null }, chat.jid);
				} else if (action === 'clear') {
					await this.sock.chatModify({ clear: true, lastMessages: [] }, chat.jid);
				} else if (action === 'delete') {
					await this.sock.chatModify({ delete: true, lastMessages: [] }, chat.jid);
				}
			}
			return { status: 200 };
		} catch {
			return { status: 500 };
		}
	};

	getGroupData = async (jid: string): Promise<IGroupModel> =>
		(await this.DB.group.findOne({ jid })) || (await new this.DB.group({ jid }).save());

	getFeatures = async (feature: string): Promise<IFeatureModel> =>
		(await this.DB.feature.findOne({ feature })) ||
		(await new this.DB.feature({ feature }).save());

	setFeatures = async (): Promise<void> => {
		const dbfeatures = await this.DB.feature.find();
		for (const feature of dbfeatures) {
			this.features.set(feature.feature.toString(), feature.state);
		}
	};

	isFeature = (feature: string): boolean => this.features.get(feature) || false;

	setFeature = (feature: string, value: boolean): void => {
		this.features.set(feature, value);
	};
}

export enum toggleableGroupActions {
	events = 'events',
	NSFW = 'nsfw',
	safe = 'safe',
	mod = 'mod',
	cmd = 'cmd',
	invitelink = 'invitelink',
}
