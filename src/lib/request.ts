import axios, { AxiosRequestConfig, AxiosResponse } from 'axios';

const request = {
	json: async <T>(url: string): Promise<T> => (await axios.get<T>(url)).data,
	buffer: async (url: string): Promise<Buffer> =>
		(await axios.get<Buffer>(url, { responseType: 'arraybuffer' })).data,
};

export const post = async <T>(
	url: string,
	data?: unknown,
	config?: AxiosRequestConfig
): Promise<AxiosResponse<T>> => await axios.post<T>(url, data, config);

export default request;
