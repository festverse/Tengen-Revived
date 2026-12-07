import chalk from 'chalk';
import { readFileSync } from 'fs-extra';
import { join, parse } from 'path';
import WAClient from '../lib/WAClient';

export default class AssetHandler {
	path = join(__dirname, '..', '..', 'assets');

	constructor(public client: WAClient) {}

	loadAssets = (): void => {
		const files = this.client.util.readdirRecursive(this.path);
		this.client.log(chalk.green('Loading Assets...'));
		files.forEach((file) => {
			const buffer = readFileSync(file);
			const key = parse(file).name;
			this.client.assets.set(key, buffer);
			this.client.log(`Loaded: ${chalk.green(key)} from ${chalk.green(file)}`);
		});
		this.client.log(`Successfully Loaded ${chalk.greenBright(this.client.assets.size)} Assets`);
	};
}
