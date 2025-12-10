<template>
  <div class="login-container">
    <el-form ref="form" :model="loginForm" :rules="loginRules" label-width="80px">
      <el-form-item label="手机号" prop="phone">
        <el-input v-model="loginForm.phone" placeholder="请输入手机号"></el-input>
      </el-form-item>
      <el-form-item label="密码" prop="password">
        <el-input type="password" v-model="loginForm.password" placeholder="请输入密码"></el-input>
      </el-form-item>
      <el-form-item label="用户类型" prop="userType">
        <el-select v-model="loginForm.userType" placeholder="请选择用户类型">
          <el-option label="普通用户" value="user"></el-option>
          <el-option label="管理员" value="admin"></el-option>
        </el-select>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" @click="handleLogin" :loading="loading">登录</el-button>
      </el-form-item>
      <div v-if="errorMessage" class="error-message">{{ errorMessage }}</div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElLoading } from 'element-plus';
import type { FormInstance, FormRules } from 'element-plus';

// 导入请求响应类型定义
interface UserInfo {
  avatarUrl: null;
  gender: string;
  id: number;
  loginTime: string;
  phone: string;
  profile: null;
  registerTime: string;
  status: string;
  updateTime: string;
  username: string;
  userType: string;
  [property: string]: any;
}

interface Data {
  token: string;
  userInfo: UserInfo;
  [property: string]: any;
}

interface Request {
  code: number;
  data: Data;
  message: string;
  [property: string]: any;
}

// 登录表单数据类型
interface LoginFormData {
  phone: string;
  password: string;
  userType: string;
}

// 表单引用
const form = ref<FormInstance | null>(null);

// 登录表单数据
const loginForm = ref<LoginFormData>({
  phone: '',
  password: '',
  userType: 'user' // 默认普通用户
});

// 错误信息
const errorMessage = ref('');

// 加载状态
const loading = ref(false);

// 路由实例
const router = useRouter();

// 表单验证规则
const loginRules = ref<FormRules>({
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { pattern: /^1[3-9]\d{9}$/, message: '请输入正确的手机号格式', trigger: 'blur' }
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' }
  ],
  userType: [
    { required: true, message: '请选择用户类型', trigger: 'change' }
  ]
});

// 登录处理函数
const handleLogin = async () => {
  // 检查表单实例是否存在
  if (!form.value) {
    errorMessage.value = '表单初始化失败';
    return;
  }

  try {
    // 表单验证
    const valid = await form.value.validate();
    if (!valid) return;

    // 显示加载状态
    loading.value = true;
    const loadingInstance = ElLoading.service({ text: '登录中...' });

    // 发送登录请求
    const response = await fetch('http://localhost:8080/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        phone: loginForm.value.phone,
        password: loginForm.value.password,
        user_type: loginForm.value.userType // 注意参数名与后端保持一致
      })
    });

    // 解析响应数据并指定类型
    const result: Request = await response.json();

    // 关闭加载状态
    loading.value = false;
    loadingInstance.close();

    // 处理响应结果
    if (response.ok) {
      if (result.code === 200) { // 假设200为成功状态码
        ElMessage.success(result.message || '登录成功');
        
        // 保存token和用户信息到本地存储
        localStorage.setItem('token', result.data.token);
        localStorage.setItem('userInfo', JSON.stringify(result.data.userInfo));
        
        // 跳转到首页
        router.push('/dashboard');
      } else {
        // 后端返回业务错误
        errorMessage.value = result.message || '登录失败，请检查账号信息';
      }
    } else {
      // HTTP状态码错误
      errorMessage.value = `请求失败: ${response.status} ${response.statusText}`;
    }

  } catch (err) {
    // 捕获异常
    loading.value = false;
    ElLoading.service().close();
    
    if (err instanceof Error) {
      console.error('登录异常:', err);
      errorMessage.value = err.message.includes('拒绝连接') 
        ? '无法连接到服务器，请先启动后端服务' 
        : err.message.includes('超时')
          ? '连接超时，请检查网络'
          : '登录失败，请稍后再试';
    } else {
      errorMessage.value = '登录失败，请稍后再试';
    }
  }
};
</script>

<style scoped>
.login-container {
  width: 350px;
  margin: 150px auto;
  padding: 20px;
  border: 1px solid #eee;
  border-radius: 5px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.1);
}

.error-message {
  color: #f56c6c;
  margin-top: 10px;
  text-align: center;
  font-size: 14px;
}
</style>