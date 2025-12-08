// src/api/request.ts（修正后头部）
import axios from 'axios';
import type { AxiosRequestConfig, AxiosResponse, AxiosError } from 'axios';
import { ElMessage } from 'element-plus';
import { useUserStore } from '../store/user';



// 创建Axios实例
const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL, // 从环境变量获取基础地址
  timeout: 5000, // 请求超时时间
  headers: {
    'Content-Type': 'application/json;charset=utf-8'
  }
});

// 请求拦截器：添加Token（适配 Axios 1.x+ 的 InternalAxiosRequestConfig 类型）
service.interceptors.request.use(
  (config) => { // 无需显式声明类型，Axios 自动推导为 InternalAxiosRequestConfig
    const userStore = useUserStore();
    if (userStore.token) {
      // 确保 headers 存在（Axios 1.x+ 中 headers 默认为 AxiosHeaders 类型）
      config.headers = config.headers || axios.defaults.headers;
      config.headers.set('Authorization', `Bearer ${userStore.token}`); // 使用 set 方法设置头信息
    }
    return config;
  },
  (error: AxiosError) => {
    ElMessage.error('请求发送失败');
    return Promise.reject(error);
  }
);

// 响应拦截器：统一处理结果（适配 Axios 1.x+ 类型）
service.interceptors.response.use(
  (response: AxiosResponse) => {
    const res = response.data;
    // 假设后端返回格式：{ code: 200, data: ..., message: '' }
    if (res.code !== 200) {
      ElMessage.error(res.message || '请求失败');
      // Token过期：返回401时自动退出登录
      if (res.code === 401) {
        const userStore = useUserStore();
        userStore.logout();
      }
      return Promise.reject(res);
    }
    return res.data; // 直接返回data字段，简化使用
  },
  (error: AxiosError) => {
    ElMessage.error('网络错误或服务器异常');
    return Promise.reject(error);
  }
);

// 导出请求函数（支持泛型，指定返回数据类型）
const request = <T = any>(config: AxiosRequestConfig): Promise<T> => {
  return service(config) as Promise<T>;
};

export default request;