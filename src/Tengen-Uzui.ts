import { config } from 'dotenv';

config();

import chalk from 'chalk';
import mongoose from 'mongoose';
import cron from 'node-cron';
import AssetHandler from './Handlers/AssetHandler';
import CallHandler from './Handlers/CallHandler';
import EventHandler from './Handlers/EventHandler';
import MessageHandler from './Handlers/MessageHandler';
import Server from './lib/Server';
import WAClient from './lib/WAClient';

if (!process.env.MONGO_URI) throw new Error('MONGO URL IS NOT PROVIDED');

const mods = (process.env.MODS || '')
	.split(',')
	.map((number) => number.trim())
	.filter(Boolean)
	.map((number) => (number.includes('@') ? number : `${number}@s.whatsapp.net`));

const client = new WAClient({
	name: process.env.NAME || 'Tengen-Uzui',
	session: process.env.SESSION || 'Tengen-Uzui',
	prefix: process.env.PREFIX || ':',
	mods,
	gkey: process.env.GOOGLE_API_KEY || '',
	chatBotUrl: process.env.CHAT_BOT_URL || '',
	gifApi: process.env.TENOR_API_KEY || '',
	geniusKey: process.env.GENIUS_KEY || '',
});

client.log('Starting...');

const messageHandler = new MessageHandler(client);
const callHandler = new CallHandler(client);
const assetHandler = new AssetHandler(client);
const eventHandler = new EventHandler(client);
messageHandler.loadCommands();
assetHandler.loadAssets();
messageHandler.loadFeatures();

const db = mongoose.connection;

new Server(Number(process.env.PORT) || 4040, client);

const start = async () => {
	let cronScheduled = false;
	client.on('open', async () => {
		client.log(
			chalk.green(
				`Connected to WhatsApp as ${chalk.blueBright(
					client.user.notify ||
						client.user.vname ||
						client.user.name ||
						client.user.jid.split('@')[0]
				)}`
			)
		);
		if (!cronScheduled && process.env.CRON) {
			cronScheduled = true;
			if (!cron.validate(process.env.CRON)) {
				return void client.log(
					`Invalid Cron String: ${chalk.bgRedBright(process.env.CRON)}`,
					true
				);
			}
			client.log(
				`Cron Job for clearing all chats is set for ${chalk.bgGreen(process.env.CRON)}`
			);
			cron.schedule(process.env.CRON, async () => {
				client.log('Clearing All Chats...');
				await client.modifyAllChats('clear');
				client.log('Cleared all Chats!');
			});
		}
	});

	client.on('incoming-call', async (call: { id: string; from: string; rawFrom: string }) => {
		const callerName = client.contacts[call.from]?.notify || call.from;
		client.log(`${chalk.blue('CALL')} From ${callerName}`);
		await callHandler.rejectCall(call.from, call.id, call.rawFrom);
	});

	client.on('new-message', messageHandler.handleMessage);

	client.on('group-participants-update', eventHandler.handle);

	await client.connect();
};

mongoose.connect(process.env.MONGO_URI).catch((err) => {
	client.log(`MongoDB connection error: ${(err as Error).message}`, true);
	process.exit(1);
});

db.once('open', () => {
	client.log(chalk.green('Connected to Database!'));
	void start();
});
