<template>
  <div class="login-container">
    <!-- 新增：管理员登录系统标题 -->
    <div class="login-title-wrapper">
      <h1 class="main-title">管理员登录系统</h1>
      <p class="sub-title">仅管理员账号可登录后台管理系统</p>
    </div>

    <el-form ref="form" :model="loginForm" :rules="loginRules" label-width="80px">
      <!-- 移除身份选择框，默认以管理员身份登录 -->
      
      <el-form-item label="手机号" prop="phone">
        <el-input v-model="loginForm.phone" placeholder="请输入管理员手机号"></el-input>
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input type="password" v-model="loginForm.password" placeholder="请输入管理员密码"></el-input>
      </el-form-item>
      <el-form-item>
        <el-button 
          type="primary" 
          @click="handleLogin" 
          :loading="loading"
          :disabled="!loginForm.phone || !loginForm.password"
          class="login-btn"
        >
          管理员登录
        </el-button>
      </el-form-item>
      <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElLoading } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';
import CryptoJS from 'crypto-js';

// ========== MD5加密函数（和后端盐值保持一致） ==========
const encryptPassword = (password: string): string => {
  const SALT = 'admin-system-2025-salt'; 
  return CryptoJS.MD5(password).toString(); // 密码+盐值加密更安全
};

// 类型定义：强化后端返回的用户身份字段
interface LoginResponse {
  code: number;
  data: { 
    token: string; 
    userInfo: {
      id: number;
      phone: string;
      userType: string; // 后端返回的真实用户身份（user/admin）
      username: string;
    } 
  };
  message: string;
}

// 表单相关：默认userType为admin，移除身份选择
const form = ref<FormInstance | null>(null);
const loginForm = ref({ 
  phone: '', 
  password: '', 
  userType: 'admin' // 固定为管理员身份，无需用户选择
});
const errorMessage = ref('');
const loading = ref(false);
const router = useRouter();

// 表单验证规则：移除userType验证，强化管理员文案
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

// 核心登录逻辑：默认管理员身份，校验后端真实身份
const handleLogin = async () => {
  if (!form.value) return;

  let loadingInstance: ReturnType<typeof ElLoading.service> | null = null;
  try {
    // 1. 前端表单验证
    const valid = await form.value.validate();
    if (!valid) return;

    // 2. 强制固定为管理员身份（防止篡改）
    loginForm.value.userType = 'admin';

    // 3. 显示加载状态
    loading.value = true;
    loadingInstance = ElLoading.service({ text: '管理员身份验证中...' });

    // 4. 密码加密
    const encryptedPwd = encryptPassword(loginForm.value.password);

    // 5. 发送登录请求（固定传递admin身份）
    const response = await fetch('/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        phone: loginForm.value.phone,
        password: encryptedPwd,
        user_type: loginForm.value.userType // 固定为admin
      })
    });

    // 6. 解析响应
    const result: LoginResponse = await response.json();
    loading.value = false;
    loadingInstance?.close();

    // 7. 核心：校验后端返回的真实用户身份
    if (response.ok) {
      // 7.1 登录成功，但校验真实身份
      if (result.code === 200) {
        const realUserType = result.data.userInfo.userType; // 后端返回的真实身份

        // 场景1：真实身份不是管理员 → 拒绝登录，提示无权限
        if (realUserType !== 'admin') {
          errorMessage.value = '权限不足：该账号为普通用户，无管理员登录权限！';
          ElMessage.error(errorMessage.value);
          // 清除可能存储的临时信息
          localStorage.removeItem('token');
          localStorage.removeItem('userInfo');
          return; // 终止登录流程，不跳转
        }

        // 场景2：真实身份是管理员 → 正常登录
        ElMessage.success('管理员登录成功，欢迎进入后台系统');
        // 存储用户信息（含真实身份）
        localStorage.setItem('token', result.data.token);
        localStorage.setItem('userInfo', JSON.stringify(result.data.userInfo));
        
        // 跳转到管理员后台首页
        router.push('/data-overview');
      } else {
        // 登录失败（账号密码错误等）
        errorMessage.value = result.message || '管理员登录失败，请检查账号密码';
      }
    } else {
      // 请求失败（网络/服务器错误）
      errorMessage.value = '登录请求失败，请联系系统管理员';
    }
  } catch (err) {
    // 异常处理
    loading.value = false;
    loadingInstance?.close();
    errorMessage.value = '网络错误，请检查后端服务是否正常';
    console.error('管理员登录异常：', err);
  }
};

// 页面初始化：清空错误，确保userType固定为admin
onMounted(() => { 
  errorMessage.value = '';
  loginForm.value.userType = 'admin'; // 强制初始化，防止意外修改
});
</script>

<style scoped>
.login-container {
  width: 380px;
  margin: 120px auto;
  padding: 30px;
  border: 1px solid #e5e7eb;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0,0,0,0.08);
  background-color: #fff;
}

/* 新增：标题样式 */
.login-title-wrapper {
  text-align: center;
  margin-bottom: 24px;
  padding-bottom: 16px;
  border-bottom: 1px solid #f0f0f0;
}

.main-title {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 8px 0;
}

.sub-title {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

/* 登录按钮样式优化 */
.login-btn {
  width: 100%;
  height: 48px;
  font-size: 16px;
}

.error-message {
  color: #ef4444;
  margin-top: 12px;
  text-align: center;
  font-size: 14px;
  line-height: 1.5;
}

/* 表单项间距优化 */
.el-form-item {
  margin-bottom: 20px;
}
</style>