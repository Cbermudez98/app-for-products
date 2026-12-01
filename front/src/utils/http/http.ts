import axios, { type InternalAxiosRequestConfig } from "axios";

const publicUrl: string[] = [];

axios.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  if (publicUrl.find((e) => e.includes(config?.url || ""))) return config;

  // TODO: Token
  return config;
});

interface IHttp {
  url: string;
  body?: Record<string, any> | Record<string, any>[];
  headers?: Record<string, any>;
}

export const getRequest = async <T>(request: IHttp): Promise<T> => {
  const { status, data } = await axios.get(request.url, {
    headers: request.headers,
  });

  if (status < 200 || status >= 300) {
    throw new Error();
  }
  return data;
};
