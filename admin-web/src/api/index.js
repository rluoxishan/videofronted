import axios from 'axios';
import { useUserStore } from '../store/user'; // 后续创建

// 创建Axios实例
const service = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL, // 后端接口基础地址（从.env文件读取）
  timeout: 5000 // 请求超时时间
});

// 请求拦截器：给所有请求添加Authorization请求头（携带token）
service.interceptors.request.use(
  (config) => {
    const userStore = useUserStore();
    if (userStore.token) {
      config.headers.Authorization = `Bearer ${userStore.token}`; // token格式按后端要求调整
    }
    return config;
  },
  (error) => Promise.reject(error)
);

// 响应拦截器：统一处理成功/失败
service.interceptors.response.use(
  (response) => {
    // 假设后端响应格式：{ code: 200, data: {}, msg: '' }
    const res = response.data;
    if (res.code !== 200) { // 非200均视为失败
      alert(res.msg || '请求失败');
      return Promise.reject(res);
    }
    return res.data; // 成功则返回data部分
  },
  (error) => {
    alert(error.message || '网络错误');
    return Promise.reject(error);
  }
);

export default service;