import { defineConfig } from 'vite';
import vue from '@vitejs/plugin-vue';

export default defineConfig({
  plugins: [vue()],
  server: {
    proxy: {
      // 登录接口（无/admin）
      '/login': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      },
      // 用户管理等接口（有/admin）
      '/admin': {
        target: 'http://localhost:8080',
        changeOrigin: true,
        secure: false
      }
    }
  }
});