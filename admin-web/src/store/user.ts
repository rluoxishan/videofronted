import { defineStore } from 'pinia';
import { ElMessage } from 'element-plus';
const mockLogin = async (username: string, password: string) => {
  await new Promise(resolve => setTimeout(resolve, 500));
  const validUsers = [
    { 
      username: 'admin', 
      password: '123456',
      // 模拟用户信息（与 Header 中用到的字段对应）
      userInfo: {
        id: '1',
        username: 'admin',
        nickname: '超级管理员',
        avatar: 'https://via.placeholder.com/40/165dff/fff?text=管'
      }
    }
  ];
  const user = validUsers.find(u => u.username === username && u.password === password);
  if (!user) throw new Error('账号或密码错误');
  return { 
    token: `token-${username}`,
    userInfo: user.userInfo // 登录成功返回用户信息
  };
};

const validateToken = async (token: string) => {
  // 模拟接口延迟
  await new Promise(resolve => setTimeout(resolve, 300));
  // 只允许我们模拟生成的 token（格式：token-用户名）
  return token.startsWith('token-');
};

export const useUserStore = defineStore('user', {
  state: () => ({
    token: localStorage.getItem('token'),
    isLogin: !!localStorage.getItem('token'),
    // 新增 userInfo 状态（初始为空对象）
    userInfo: JSON.parse(localStorage.getItem('userInfo') || '{}') 
  }),
  actions: {
    async login(username: string, password: string) {
      try {
        const res = await mockLogin(username, password);
        this.token = res.token;
        this.isLogin = true;
        this.userInfo = res.userInfo; // 存储用户信息到状态
        // 持久化存储（刷新页面不丢失）
        localStorage.setItem('token', res.token);
        localStorage.setItem('userInfo', JSON.stringify(res.userInfo));
        ElMessage.success('登录成功');
        return true;
      } catch (err: any) {
        ElMessage.error(err.message || '登录失败');
        return false;
      }
    },
    logout() {
      this.token = '';
      this.isLogin = false;
      this.userInfo = {}; // 退出时清空用户信息
      localStorage.removeItem('token');
      localStorage.removeItem('userInfo'); // 清除本地存储
      ElMessage.success('已退出登录');
    }
  }
});