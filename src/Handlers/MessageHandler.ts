import chalk from 'chalk';
import { basename, join } from 'path';
import BaseCommand from '../lib/BaseCommand';
import { generateChatReply } from '../lib/ExternalFeeds';
import WAClient from '../lib/WAClient';
import { ICommand, IParsedArgs, ISimplifiedMessage } from '../typings';

export default class MessageHandler {
	commands = new Map<string, ICommand>();
	aliases = new Map<string, ICommand>();
	constructor(public client: WAClient) {}

	handleMessage = async (M: ISimplifiedMessage): Promise<void> => {
		if (M.WAMessage.key.fromMe && M.chat === 'dm') return void null;

		if (M.from.includes('status')) return void null;
		const { args, groupMetadata, sender } = M;
		if (M.chat === 'dm' && this.client.isFeature('chatbot')) {
			const prompt = (M.content || '').trim();
			if (prompt) {
				const replyText = await generateChatReply(
					prompt,
					M.sender.jid,
					this.client.config.chatBotUrl
				);
				return void (await M.reply(replyText));
			}
		}
		if (!M.groupMetadata && !(M.chat === 'dm')) return void null;

		if (
			M.chat === 'group' &&
			(await this.client.getGroupData(M.from)).mod &&
			this.client.isBotAdmin(M.groupMetadata)
		) {
			void this.moderate(M);
		}
		if (!args[0] || !args[0].startsWith(this.client.config.prefix)) {
			return void this.client.log(
				`${chalk.blueBright('MSG')} from ${chalk.green(sender.username)} in ${chalk.cyanBright(
					groupMetadata?.subject || ''
				)}`
			);
		}
		const cmd = args[0].slice(this.client.config.prefix.length).toLowerCase();
		const allowedCommands = ['activate', 'deactivate', 'act', 'deact'];
		if (
			M.chat === 'group' &&
			!(allowedCommands.includes(cmd) || (await this.client.getGroupData(M.from)).cmd)
		) {
			return void this.client.log(
				`${chalk.green('CMD')} ${chalk.yellow(`${args[0]}[${args.length - 1}]`)} from ${chalk.green(
					sender.username
				)} in ${chalk.cyanBright(groupMetadata?.subject || 'DM')}`
			);
		}
		const command = this.commands.get(cmd) || this.aliases.get(cmd);
		this.client.log(
			`${chalk.green('CMD')} ${chalk.yellow(`${args[0]}[${args.length - 1}]`)} from ${chalk.green(
				sender.username
			)} in ${chalk.cyanBright(groupMetadata?.subject || 'DM')}`
		);
		if (!command) {
			return void M.reply(
				`No such command, Baka! Have you never seen someone use the command *${this.client.config.prefix}help*.`
			);
		}
		const user = await this.client.getUser(M.sender.jid);
		if (user.ban) return void M.reply("You're Banned from using commands.");
		const state = await this.client.DB.disabledcommands.findOne({
			command: command.config.command,
		});
		if (state) {
			return void M.reply(
				`✖ This command is disabled${state.reason ? ` for ${state.reason}` : ''}`
			);
		}
		if (!command.config?.dm && M.chat === 'dm') {
			return void M.reply('This command can only be used in groups');
		}
		if (command.config?.modsOnly && !this.client.config.mods?.includes(M.sender.jid)) {
			return void M.reply(`Only MODS are allowed to use this command.`);
		}
		if (command.config?.adminOnly && !M.sender.isAdmin) {
			return void M.reply(`This command is only meant for the group admins, Baka!`);
		}
		try {
			await command.run(M, this.parseArgs(args));
			if (command.config.baseXp) {
				await this.client.setXp(M.sender.jid, command.config.baseXp || 10, 50);
			}
		} catch (err: unknown) {
			const message = err instanceof Error ? err.message : String(err);
			return void this.client.log(message, true);
		}
	};

	moderate = async (M: ISimplifiedMessage): Promise<void> => {
		if (M.sender.isAdmin) return void null;
		if (M.urls.length) {
			const groupinvites = M.urls.filter((url) => url.includes('chat.whatsapp.com'));
			if (groupinvites.length) {
				for (const invite of groupinvites) {
					const splitInvite = invite.split('/');
					const z = await this.client.groupInviteCode(M.from);
					if (z !== splitInvite[splitInvite.length - 1]) {
						this.client.log(
							`${chalk.blueBright('MOD')} ${chalk.green('Group Invite')} by ${chalk.yellow(
								M.sender.username
							)} in ${M.groupMetadata?.subject || ''}`
						);
						return void (await this.client.groupRemove(M.from, [M.sender.jid]));
					}
				}
			}
		}
	};

	loadCommands = (): void => {
		this.client.log(chalk.green('Loading Commands...'));
		const path = join(__dirname, '..', 'commands');
		const files = this.client.util.readdirRecursive(path);
		files.forEach((file) => {
			const filename = basename(file);
			if (
				filename.startsWith('_') ||
				filename.endsWith('.d.ts') ||
				filename.endsWith('.map') ||
				(!filename.endsWith('.js') && !filename.endsWith('.ts'))
			) {
				return;
			}
			const CommandClass = require(file).default;
			if (!CommandClass) return;
			const command: BaseCommand = new CommandClass(this.client, this);
			if (this.commands.has(command.config.command)) {
				this.client.log(
					`Duplicate command name "${command.config.command}" in ${file}`,
					true
				);
			}
			this.commands.set(command.config.command, command);
			if (command.config.aliases) {
				command.config.aliases.forEach((alias) => {
					if (this.aliases.has(alias) && alias !== command.config.command) {
						this.client.log(`Duplicate alias "${alias}" overwritten by ${file}`, true);
					}
					this.aliases.set(alias, command);
				});
			}
			this.client.log(
				`Loaded: ${chalk.green(command.config.command)} from ${chalk.green(file)}`
			);
		});
		this.client.log(`Successfully Loaded ${chalk.greenBright(this.commands.size)} Commands`);
	};

	loadFeatures = (): void => {
		this.client.log(chalk.green('Loading Features...'));
		this.client.setFeatures().then(() => {
			this.client.log(
				`Successfully Loaded ${chalk.greenBright(this.client.features.size)} Features`
			);
		});
	};

	parseArgs = (args: string[]): IParsedArgs => {
		const slicedArgs = args.slice(1);
		return {
			args: slicedArgs,
			flags: slicedArgs.filter((arg) => arg.startsWith('--')),
			joined: slicedArgs.join(' ').trim(),
		};
	};
}
