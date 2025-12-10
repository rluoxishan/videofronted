import { defineStore } from 'pinia';
import { ElMessage } from 'element-plus';

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token'),
    isLogin: !!localStorage.getItem('token'),
    userInfo: JSON.parse(localStorage.getItem('userInfo') || '{}')
  }),
  actions: {
    // 移除静态登录逻辑，改为依赖接口返回结果
    setLoginStatus(token: string, userInfo: any) {
      this.token = token;
      this.isLogin = true;
      this.userInfo = userInfo;
      localStorage.setItem('token', token);
      localStorage.setItem('userInfo', JSON.stringify(userInfo));
      ElMessage.success('登录成功');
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