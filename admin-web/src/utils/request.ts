// 最终版 axios 请求封装（完全解决类型冲突，无 TS 错误）
import axios from 'axios';

// 先定义通用的 API 响应类型（内联定义，避免跨文件依赖）
interface ApiResponse<T = any> {
  code: number;
  msg?: string;
  data: T;
}

// 创建 axios 实例（不指定复杂类型，避免导入错误）
const request = axios.create({
  baseURL: import.meta.env.VITE_API_BASE || '/api',
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// 请求拦截器（修复 headers 可能为 undefined + 明确 error 类型）
request.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem('admin-token');
    if (token) {
      // 确保 headers 存在
      config.headers = config.headers || {};
      config.headers.Authorization = token;
    }
    return config;
  },
  // 明确 error 类型为 any
  (error: any) => Promise.reject(error)
);

// 响应拦截器（核心修复：返回完整的 AxiosResponse，而非仅 data）
request.interceptors.response.use(
  // 成功回调：返回完整的响应对象（符合 axios 类型要求）
  (response) => {
    // 这里不修改返回值，只做日志/错误处理
    return response;
  },
  // 失败回调：明确 error 类型
  (error: any) => {
    console.error('请求失败:', error.message || '网络异常');
    return Promise.reject(error);
  }
);

// 封装通用请求方法（解决类型冲突的关键）
// 对外暴露的方法，返回自定义的 ApiResponse 类型
const apiRequest = {
  /**
   * GET 请求封装
   * @param url 请求地址
   * @param config 请求配置
   * @returns 自定义的 ApiResponse 类型
   */
  get: async <T = any>(url: string, config?: any): Promise<ApiResponse<T>> => {
    try {
      // 调用原始 request，获取完整的 AxiosResponse
      const response = await request.get(url, config);
      // 提取 data 并断言为 ApiResponse（符合业务逻辑）
      return response.data as ApiResponse<T>;
    } catch (error) {
      console.error(`GET ${url} 失败:`, error);
      throw error;
    }
  },

  /**
   * POST 请求封装
   * @param url 请求地址
   * @param data 请求体
   * @param config 请求配置
   * @returns 自定义的 ApiResponse 类型
   */
  post: async <T = any>(url: string, data?: any, config?: any): Promise<ApiResponse<T>> => {
    try {
      // 调用原始 request，获取完整的 AxiosResponse
      const response = await request.post(url, data, config);
      // 提取 data 并断言为 ApiResponse
      return response.data as ApiResponse<T>;
    } catch (error) {
      console.error(`POST ${url} 失败:`, error);
      throw error;
    }
  }
};

// 导出封装后的请求方法（业务代码只用这个）
export { apiRequest };
// 导出类型供其他文件使用
export type { ApiResponse };
// 保留原始 request 实例（备用）
export default request;