import axios from 'axios';

const request = {
	json: async <T>(url: string): Promise<T> => (await axios.get<T>(url)).data,
	buffer: async (url: string): Promise<Buffer> =>
		(await axios.get<Buffer>(url, { responseType: 'arraybuffer' })).data,
};

export default request;
