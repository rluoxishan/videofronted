import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    port: 5173, // 可选：指定前端运行端口，避免端口冲突
    open: true, // 可选：启动时自动打开浏览器
    proxy: {
      // 登录接口（无/admin）
      '/login': {
        target: 'http://localhost:8080',
        changeOrigin: true, // 关键：开启跨域代理
        secure: false, // 允许代理HTTP接口（非HTTPS）
        timeout: 5000 // 可选：增加超时时间，避免请求超时
      },
      // 用户管理等接口（有/admin）
      '/admin': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      },
      // 新增personal前缀代理（用户信息接口）
      '/personal': { 
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      }
    }
  }
});