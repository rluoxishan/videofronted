<template>
  <div class="login-container">
    <!-- 登录卡片 -->
    <div class="login-card">
      <h1 class="login-title">管理员登录</h1>
      
      <!-- 登录表单：修改 label-width 为 100px（适配标签宽度） -->
      <el-form 
        ref="form" 
        :model="loginForm" 
        :rules="loginRules" 
        label-width="100px"  
        class="login-form"
      >
        <!-- 手机号输入框：添加 label 提示文字 -->
        <el-form-item prop="phone" label="手机号：">
          <el-input 
            v-model="loginForm.phone" 
            placeholder="请输入手机号" 
            prefix-icon="el-icon-user"
            size="large"
            class="form-input"
          ></el-input>
        </el-form-item>
        
        <!-- 密码输入框：添加 label 提示文字 -->
        <el-form-item prop="password" label="密码：">
          <el-input 
            type="password" 
            v-model="loginForm.password" 
            placeholder="请输入密码"  
            prefix-icon="el-icon-lock"
            size="large"
            class="form-input"
          ></el-input>
        </el-form-item>
        
        <!-- 登录按钮 -->
        <el-form-item label-width="0">  <!-- 按钮项隐藏标签宽度 -->
          <el-button 
            type="primary" 
            @click="handleLogin" 
            :loading="loading"
            :disabled="!loginForm.phone || !loginForm.password"
            class="login-btn"
            size="large"
          >
            登录
          </el-button>
        </el-form-item>
        
        <!-- 错误提示 -->
        <div v-if="errorMessage" class="error-message">
          <i class="el-icon-warning"></i> {{ errorMessage }}
        </div>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElLoading } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import CryptoJS from 'crypto-js';

// MD5加密函数
const encryptPassword = (password: string): string => {
  const SALT = 'admin-system-2025-salt'; 
  return CryptoJS.MD5(password).toString();
};

// 类型定义
interface LoginResponse {
  code: number;
  data: { 
    token: string; 
    userInfo: {
      id: number;
      phone: string;
      userType: string;
      username: string;
    } 
  };
  message: string;
}

// 表单相关
const form = ref<FormInstance | null>(null);
const loginForm = ref({ 
  phone: '', 
  password: '', 
  userType: 'admin' 
});
const errorMessage = ref('');
const loading = ref(false);
const router = useRouter();

// 表单验证规则
const loginRules = ref<FormRules>({
  phone: [
    { required: true, message: '请输入管理员手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '管理员手机号格式错误', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入管理员密码', trigger: 'blur' },
    { min: 6, message: '管理员密码至少6位', trigger: 'blur' }
  ]
});

// 登录逻辑
const handleLogin = async () => {
  if (!form.value) return;

  let loadingInstance: ReturnType<typeof ElLoading.service> | null = null;
  try {
    const valid = await form.value.validate();
    if (!valid) return;

    loginForm.value.userType = 'admin';
    loading.value = true;
    loadingInstance = ElLoading.service({ text: '登录验证中...' });

    const encryptedPwd = encryptPassword(loginForm.value.password);
    const response = await fetch('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: loginForm.value.phone,
        password: encryptedPwd,
        user_type: loginForm.value.userType
      })
    });

    const result: LoginResponse = await response.json();
    loading.value = false;
    loadingInstance?.close();

    if (response.ok) {
      if (result.code === 200) {
        const realUserType = result.data.userInfo.userType;
        if (realUserType !== 'admin') {
          errorMessage.value = '权限不足：该账号无管理员登录权限！';
          ElMessage.error(errorMessage.value);
          localStorage.removeItem('token');
          localStorage.removeItem('userInfo');
          return;
        }

        ElMessage.success('登录成功');
        localStorage.setItem('token', result.data.token);
        localStorage.setItem('userInfo', JSON.stringify(result.data.userInfo));
        router.push('/data-overview');
      } else {
        errorMessage.value = result.message || '登录失败，请检查账号密码';
      }
    } else {
      errorMessage.value = '登录请求失败，请联系管理员';
    }
  } catch (err) {
    loading.value = false;
    loadingInstance?.close();
    errorMessage.value = '网络错误，请检查后端服务';
    console.error('登录异常：', err);
  }
};

// 初始化
onMounted(() => { 
  errorMessage.value = '';
  loginForm.value.userType = 'admin';
});
</script>

<style scoped>
/* 全局容器 */
.login-container {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
  padding: 20px;
}

/* 登录卡片 - 放大尺寸 */
.login-card {
  width: 500px; /* 加宽卡片 */
  padding: 50px 60px; /* 增大内边距 */
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.08);
}

/* 标题样式 - 放大字体 */
.login-title {
  font-size: 32px; /* 放大标题 */
  font-weight: 600;
  color: #333;
  text-align: center;
  margin: 0 0 40px 0; /* 增大间距 */
}

/* 表单样式 */
.login-form {
  width: 100%;
}

/* 输入框 - 放大尺寸 */
.form-input {
  height: 60px; /* 加高输入框 */
  font-size: 18px; /* 放大输入字体 */
  border-radius: 8px;
  margin-bottom: 8px;
}

/* 登录按钮 - 放大尺寸 */
.login-btn {
  width: 100%;
  height: 60px; /* 加高按钮 */
  font-size: 18px; /* 放大按钮字体 */
  border-radius: 8px;
  background-color: #409eff;
  border: none;
}

/* 错误提示 */
.error-message {
  margin-top: 20px;
  padding: 15px;
  border-radius: 8px;
  background-color: #fef2f2;
  color: #f56c6c;
  font-size: 16px;
  text-align: center;
  display: flex;
  align-items: center;
  justify-content: center;
}

.error-message i {
  margin-right: 8px;
  font-size: 18px;
}

/* 表单项间距 */
.el-form-item {
  margin-bottom: 25px; /* 增大表单项间距 */
}

/* 表单标签样式（可选：自定义标签字体） */
:deep(.el-form-item__label) {
  font-size: 18px; /* 标签字体大小 */
  color: #333;     /* 标签颜色 */
  font-weight: 500;
}

/* 响应式适配 - 大屏保持大尺寸，小屏自适应 */
@media (max-width: 540px) {
  .login-card {
    width: 100%;
    padding: 40px 30px;
  }
  
  .login-title {
    font-size: 28px;
  }
  
  .form-input, .login-btn {
    height: 54px;
    font-size: 16px;
  }

  /* 小屏适配标签宽度 */
  :deep(.el-form-item__label) {
    font-size: 16px;
  }
}
</style>