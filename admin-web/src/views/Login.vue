<template>
  <div class="login-page">
    <!-- 背景装饰 -->
    <div class="login-bg-decoration"></div>
    
    <!-- 登录卡片 -->
    <div class="login-card">
      <div class="login-logo">
        <div class="logo-icon">
          <svg width="40" height="40" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
            <path d="M12 2L4 7L12 12L20 7L12 2Z" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M4 15L12 20L20 15" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            <path d="M4 11L12 16L20 11" stroke="var(--primary)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          </svg>
        </div>
        <h1 class="logo-text">系统登录</h1>
      </div>
      
      <!-- 登录表单 -->
      <form class="login-form" @submit.prevent="handleLogin">
        <!-- 用户名输入 -->
        <div class="form-group">
          <label class="form-label" for="username">用户名</label>
          <div class="input-wrapper">
            <svg class="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M19 21V19C19 17.9391 18.5786 16.9217 17.8284 16.1716C17.0783 15.4214 16.0609 15 15 15H9C7.93913 15 6.92172 15.4214 6.17157 16.1716C5.42143 16.9217 5 17.9391 5 19V21" stroke="var(--dark-3)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="var(--dark-3)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <input 
              type="text" 
              id="username" 
              v-model="form.username" 
              class="form-input" 
              placeholder="请输入用户名" 
              required
            >
          </div>
        </div>
        
        <!-- 密码输入 -->
        <div class="form-group">
          <label class="form-label" for="password">密码</label>
          <div class="input-wrapper">
            <svg class="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
              <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="var(--dark-3)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M19 11C19 14.5376 16.3947 17.5663 13 18.65V21H11V18.65C7.60528 17.5663 5 14.5376 5 11" stroke="var(--dark-3)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <input 
              type="password" 
              id="password" 
              v-model="form.password" 
              class="form-input" 
              placeholder="请输入密码" 
              required
            >
          </div>
        </div>
        
        <!-- 验证码 -->
        <div class="form-group">
          <label class="form-label" for="captcha">验证码</label>
          <div class="captcha-container">
            <div class="input-wrapper captcha-input">
              <svg class="input-icon" width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                <path d="M12 15C13.6569 15 15 13.6569 15 12C15 10.3431 13.6569 9 12 9C10.3431 9 9 10.3431 9 12C9 13.6569 10.3431 15 12 15Z" stroke="var(--dark-3)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                <path d="M3 12H21" stroke="var(--dark-3)" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              </svg>
              <input 
                type="text" 
                id="captcha" 
                v-model="form.captcha" 
                class="form-input" 
                placeholder="请输入验证码" 
                maxlength="4"
                required
              >
            </div>
            <div class="captcha-image" @click="refreshCaptcha">
              {{ captchaCode }}
            </div>
          </div>
        </div>
        
        <!-- 错误提示 -->
        <div v-if="errorMessage" class="error-message">
          {{ errorMessage }}
        </div>
        
        <!-- 登录按钮 -->
        <button type="submit" class="login-button" :disabled="loading">
          <span v-if="loading" class="loading-spinner"></span>
          登录
        </button>
        
        <!-- 忘记密码链接 -->
        <div class="forgot-password">
          <a href="/forgot-password" class="link">忘记密码？</a>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '../store/user';

// 路由和状态管理
const router = useRouter();
const userStore = useUserStore();

// 表单数据
const form = reactive({
  username: '',
  password: '',
  captcha: ''
});

// 状态变量
const loading = ref(false);
const errorMessage = ref('');
const captchaCode = ref('');

// 生成随机验证码
const generateCaptcha = () => {
  const chars = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ';
  let code = '';
  for (let i = 0; i < 4; i++) {
    code += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  return code;
};

// 刷新验证码
const refreshCaptcha = () => {
  captchaCode.value = generateCaptcha();
  form.captcha = '';
};

// 登录处理
const handleLogin = async () => {
  // 1. 表单校验（含验证码）
  if (!form.username) {
    errorMessage.value = '请输入用户名';
    return;
  }
  if (!form.password) {
    errorMessage.value = '请输入密码';
    return;
  }
  if (!form.captcha || form.captcha.toUpperCase() !== captchaCode.value) {
    errorMessage.value = '验证码错误';
    refreshCaptcha();
    return;
  }

  try {
    loading.value = true;
    errorMessage.value = '';
    
    // 2. 调用 Pinia 的登录方法
    const loginSuccess = await userStore.login(form.username, form.password);
    
    // 3. 登录成功 → 跳转到首页（如 Dashboard）
    if (loginSuccess) {
      router.push('/dashboard'); // 跳转到你的目标页面（需确保路由存在）
    }
  } catch (error) {
    console.error('登录异常', error);
    errorMessage.value = '登录失败，请重试';
    refreshCaptcha();
  } finally {
    loading.value = false;
  }
};

// 初始化验证码
refreshCaptcha();
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--light-4);
  position: relative;
  padding: 20px;
}

.login-bg-decoration {
  position: absolute;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: radial-gradient(circle at 10% 20%, rgba(22, 93, 255, 0.05) 0%, transparent 40%),
              radial-gradient(circle at 90% 80%, rgba(0, 180, 42, 0.05) 0%, transparent 40%);
  pointer-events: none;
}

.login-card {
  width: 100%;
  max-width: 400px;
  background-color: var(--white);
  border-radius: var(--rounded-lg);
  box-shadow: var(--shadow-md);
  padding: 36px;
  z-index: 10;
}

.login-logo {
  display: flex;
  flex-direction: column;
  align-items: center;
  margin-bottom: 32px;
}

.logo-icon {
  margin-bottom: 16px;
}

.logo-text {
  font-size: 24px;
  font-weight: 600;
  color: var(--dark-1);
  margin: 0;
}

.login-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-label {
  font-size: 14px;
  color: var(--dark-1);
  font-weight: 500;
}

.input-wrapper {
  position: relative;
  width: 100%;
}

.form-input {
  width: 100%;
  padding: 12px 16px 12px 44px;
  border: 1px solid var(--light-2);
  border-radius: var(--rounded-md);
  font-size: 14px;
  color: var(--dark-1);
  transition: all 0.2s ease;
}

.form-input:focus {
  border-color: var(--primary);
  box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.1);
}

.input-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--dark-3);
}

.captcha-container {
  display: flex;
  gap: 12px;
}

.captcha-input {
  flex: 1;
}

.captcha-image {
  width: 100px;
  height: 44px;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: var(--light-1);
  border-radius: var(--rounded-md);
  font-size: 18px;
  font-weight: bold;
  letter-spacing: 3px;
  color: var(--primary);
  user-select: none;
  cursor: pointer;
  transition: all 0.2s ease;
}

.captcha-image:hover {
  background-color: var(--light-2);
}

.error-message {
  color: var(--danger);
  font-size: 14px;
  padding: 4px 0;
  min-height: 22px;
}

.login-button {
  width: 100%;
  padding: 12px;
  background-color: var(--primary);
  color: var(--white);
  border-radius: var(--rounded-md);
  font-size: 16px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.login-button:hover {
  background-color: var(--primary-dark);
}

.login-button:disabled {
  background-color: var(--light-3);
  cursor: not-allowed;
}

.forgot-password {
  text-align: right;
  margin-top: 8px;
}

.link {
  color: var(--primary);
  font-size: 14px;
  transition: color 0.2s ease;
}

.link:hover {
  color: var(--primary-dark);
  text-decoration: underline;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-radius: 50%;
  border-top-color: var(--white);
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to { transform: rotate(360deg); }
}

/* 响应式调整 */
@media (max-width: 480px) {
  .login-card {
    padding: 24px;
  }
  
  .captcha-image {
    width: 80px;
  }
}
</style>