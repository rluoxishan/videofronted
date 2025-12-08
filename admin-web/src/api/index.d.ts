// src/api/index.d.ts
import type { AxiosRequestConfig, AxiosPromise } from 'axios';

/**
 * 自定义请求函数类型
 * @param config Axios 请求配置
 * @returns 包含响应数据的 Promise
 */
declare function request<T = any>(config: AxiosRequestConfig): AxiosPromise<T>;

export default request;