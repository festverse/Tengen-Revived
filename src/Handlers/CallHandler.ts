import { MessageType } from '../lib/BaileysCompat';
import WAClient from '../lib/WAClient';

export default class CallHandler {
	constructor(public client: WAClient) {}

	rejectCall = async (caller: string, callID: string, rawCaller?: string): Promise<void> => {
		try {
			await this.client.rejectCall(callID, rawCaller || caller);
		} catch (err) {
			this.client.log(`Failed to reject call: ${(err as Error).message}`, true);
		}
		await this.client
			.sendMessage(caller, `You'll be blocked for calling the bot, Baka!`, MessageType.text)
			.catch(() => null);
		await this.client.blockUser(caller).catch(() => null);
	};
}
