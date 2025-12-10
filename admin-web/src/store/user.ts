import { defineStore } from 'pinia';
import { ElMessage } from 'element-plus';

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token'),
    isLogin: !!localStorage.getItem('token'),
    userInfo: JSON.parse(localStorage.getItem('userInfo') || '{}')
  }),
  actions: {
    // 静态登录（无需API）
    login(username: string, password: string) {
      if (username === 'admin' && password === '123456') {
        this.token = 'static-token';
        this.isLogin = true;
        this.userInfo = {
          id: '1',
          username: 'admin',
          nickname: '超级管理员',
          avatar: 'https://picsum.photos/id/1005/40/40'
        };
        localStorage.setItem('token', 'static-token');
        localStorage.setItem('userInfo', JSON.stringify(this.userInfo));
        ElMessage.success('登录成功（静态）');
        return true;
      } else {
        ElMessage.error('账号或密码错误（静态验证）');
        return false;
      }
    },
    logout() {
      this.token = '';
      this.isLogin = false;
      this.userInfo = {};
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo');
      ElMessage.success('已退出登录');
    }
  }
});