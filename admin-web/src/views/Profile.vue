<template>
  <div class="profile-container">
    <!-- 移除个人中心标题，优化整体布局 -->
    <div class="profile-card main-card">
      <!-- 个人信息展示区域 -->
      <div class="info-header">
        <div class="avatar-wrapper">
          <img :src="userInfo.avatar || defaultAvatar" alt="用户头像" class="avatar-img">
        </div>
        <div class="user-basic-info">
          <h3 class="username">{{ userInfo.username }}</h3>
          <p class="user-email">{{ userInfo.email }}</p>
        </div>
      </div>

      <div class="info-detail">
        <div class="info-row">
          <span class="info-label">真实姓名：</span>
          <span class="info-value">{{ userInfo.realName }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">手机号码：</span>
          <span class="info-value">{{ userInfo.phone }}</span>
        </div>
        <div class="info-row">
          <span class="info-label">个人简介：</span>
          <span class="info-value bio-value">{{ userInfo.bio || '暂无简介' }}</span>
        </div>
      </div>
    </div>

    <!-- 密码修改卡片 -->
    <div class="profile-card password-card">
      <div class="card-header">
        <h3 class="card-title">修改密码</h3>
        <div class="card-divider"></div>
      </div>
      
      <!-- 禁用提示 -->
      <div v-if="isModifyForbidden" class="forbidden-tip">
        <p class="text-danger">
          {{ forbiddenTipText }}
        </p>
      </div>
      
      <form @submit.prevent="handleChangePassword" v-if="!isModifyForbidden && !hasModifiedToday" class="password-form">
        <div class="form-group">
          <label for="oldPassword" class="form-label">原密码 <span class="required">*</span></label>
          <input type="password" id="oldPassword" v-model="passwordForm.oldPassword" class="form-input" required>
          <p v-if="oldPwdErrorCount > 0" class="form-hint text-danger">
            原密码错误{{ oldPwdErrorCount }}次，剩余{{ 3 - oldPwdErrorCount }}次机会
          </p>
        </div>
        
        <div class="form-row">
          <div class="form-group">
            <label for="newPassword" class="form-label">新密码 <span class="required">*</span></label>
            <input type="password" id="newPassword" v-model="passwordForm.newPassword" class="form-input" required>
          </div>
          <div class="form-group">
            <label for="confirmPassword" class="form-label">确认新密码 <span class="required">*</span></label>
            <input type="password" id="confirmPassword" v-model="passwordForm.confirmPassword" class="form-input" required>
          </div>
        </div>
        
        <div class="form-actions">
          <button type="submit" class="btn-primary" :disabled="isSubmitting">
            <span v-if="isSubmitting">提交中...</span>
            <span v-else>确认修改</span>
          </button>
        </div>
      </form>
      
      <!-- 当日已修改提示 -->
      <div v-if="hasModifiedToday" class="success-tip">
        <p class="text-success">
          您今日已成功修改密码，如需再次修改请于次日操作
        </p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { ElMessage } from 'element-plus';
// 仅导入基础 axios，不依赖高版本类型
import axios from 'axios';

// 接口类型定义
interface PasswordModifyRequest {
  modifypassword: string;
  originpassword: string;
  [property: string]: any;
}

interface PasswordModifyResponse {
  code: number;
  msg: string;
  [property: string]: any;
}

// 模拟用户信息
const defaultAvatar = 'https://picsum.photos/id/1005/200/200';
const userInfo = reactive({
  username: 'admin',
  email: 'admin@example.com',
  realName: '系统管理员',
  phone: '13800138000',
  avatar: '',
  bio: '负责系统日常管理和内容审核'
});

// 密码修改表单
const passwordForm = reactive({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
});

// 提交状态（防止重复提交）
const isSubmitting = ref(false);

// 从本地存储读取状态
interface PasswordLimitState {
  oldPwdErrorCount: number;
  forbiddenUntil: number; // 禁用截止时间戳
  lastModifyDate: string; // 最后修改日期
}

// 初始化状态
const getPasswordLimitState = (): PasswordLimitState => {
  const stored = localStorage.getItem('passwordLimitState');
  return stored ? JSON.parse(stored) : {
    oldPwdErrorCount: 0,
    forbiddenUntil: 0,
    lastModifyDate: ''
  };
};

// 保存状态到本地存储
const savePasswordLimitState = (state: PasswordLimitState) => {
  localStorage.setItem('passwordLimitState', JSON.stringify(state));
};

// 状态变量
const passwordLimitState = reactive(getPasswordLimitState());

// 计算属性 - 原密码错误次数
const oldPwdErrorCount = computed(() => passwordLimitState.oldPwdErrorCount);

// 计算属性 - 是否被禁用（错误3次后30分钟）
const isModifyForbidden = computed(() => {
  const now = Date.now();
  return passwordLimitState.forbiddenUntil > now;
});

// 计算属性 - 禁用提示文本
const forbiddenTipText = computed(() => {
  const remaining = Math.ceil((passwordLimitState.forbiddenUntil - Date.now()) / 60000);
  return `原密码错误次数过多，已临时禁用密码修改功能，${remaining}分钟后可重试`;
});

// 计算属性 - 当日是否已修改
const hasModifiedToday = computed(() => {
  const today = new Date().toLocaleDateString();
  return passwordLimitState.lastModifyDate === today;
});

onMounted(() => {
  // 页面加载时检查禁用状态，若已过期则重置错误次数
  if (isModifyForbidden.value === false && oldPwdErrorCount.value > 0) {
    passwordLimitState.oldPwdErrorCount = 0;
    savePasswordLimitState({ ...passwordLimitState });
  }
});

/**
 * 自定义判断是否为 axios 错误（兼容低版本）
 * @param error 错误对象
 * @returns 是否为 axios 错误
 */
const isAxiosError = (error: any): boolean => {
  return error && error.isAxiosError === true;
};

/**
 * 调用修改密码接口
 * @param originPassword 原密码
 * @param newPassword 新密码
 * @returns 接口响应结果
 */
const modifyPasswordApi = async (
  originPassword: string,
  newPassword: string
): Promise<PasswordModifyResponse> => {
  try {
    // 构造请求参数（匹配接口定义）
    const requestData: PasswordModifyRequest = {
      originpassword: originPassword,
      modifypassword: newPassword
    };

    // 替换为你的真实接口地址
    const response = await axios.post(
      '/api/admin/modify-password', 
      requestData,
      {
        timeout: 10000, // 10秒超时
        headers: {
          'Content-Type': 'application/json'
        }
      }
    );

    return response.data as PasswordModifyResponse;
  } catch (error: unknown) {
    // 兼容低版本 axios 的错误处理
    const err = error as any;
    // 判断超时/响应错误/网络错误
    if (isAxiosError(err)) {
      if (err.code === 'ECONNABORTED') { // 超时错误码
        throw new Error('请求超时，请稍后重试');
      } else if (err.response) { // 有响应但状态码非2xx
        throw new Error(`请求失败：${err.response.statusText}`);
      } else { // 网络错误
        throw new Error('网络异常，请检查网络连接');
      }
    } else {
      throw new Error('修改密码失败，请稍后重试');
    }
  }
};

// 修改密码核心逻辑
const handleChangePassword = async () => {
  // 防止重复提交
  if (isSubmitting.value) return;

  // 1. 基础校验（仅必填项和两次密码一致性）
  if (!passwordForm.oldPassword) {
    ElMessage.warning('请输入原密码');
    return;
  }
  if (!passwordForm.newPassword || !passwordForm.confirmPassword) {
    ElMessage.warning('请完整输入新密码和确认密码');
    return;
  }
  
  // 2. 仅校验新密码一致性，移除长度校验
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    ElMessage.error('两次输入的新密码不一致');
    return;
  }

  try {
    isSubmitting.value = true;

    // 3. 调用真实接口修改密码
    const response = await modifyPasswordApi(
      passwordForm.oldPassword,
      passwordForm.newPassword
    );

    // 4. 处理接口响应
    if (response.code === 0 || response.code === 200) { // 假设0/200为成功码，根据实际接口调整
      // 接口返回成功
      ElMessage.success(response.msg || '密码修改成功，请重新登录');
      
      // 重置错误次数，记录修改日期
      passwordLimitState.oldPwdErrorCount = 0;
      passwordLimitState.lastModifyDate = new Date().toLocaleDateString();
      savePasswordLimitState({ ...passwordLimitState });
      
      // 清空表单
      Object.keys(passwordForm).forEach(key => {
        passwordForm[key as keyof typeof passwordForm] = '';
      });
    } else {
      // 接口返回失败（如原密码错误）
      ElMessage.error(response.msg || '密码修改失败');
      
      // 更新错误次数
      passwordLimitState.oldPwdErrorCount += 1;
      savePasswordLimitState({ ...passwordLimitState });
      
      // 错误次数达到3次，禁用30分钟
      if (passwordLimitState.oldPwdErrorCount >= 3) {
        passwordLimitState.forbiddenUntil = Date.now() + 30 * 60 * 1000; // 30分钟后解禁
        savePasswordLimitState({ ...passwordLimitState });
        ElMessage.error('原密码错误3次，30分钟内禁止修改密码');
      } else {
        ElMessage.error(`原密码错误，剩余${3 - passwordLimitState.oldPwdErrorCount}次机会`);
      }
    }
  } catch (error: unknown) {
    // 处理异常
    const errMsg = (error instanceof Error) ? error.message : '密码修改失败，请稍后重试';
    ElMessage.error(errMsg);
    console.error('修改密码出错：', error);
  } finally {
    // 重置提交状态
    isSubmitting.value = false;
  }
};
</script>

<style scoped>
/* 全局容器样式优化 */
.profile-container {
  padding: 24px 16px;
  background-color: #f5f7fa;
  min-height: 100vh;
  max-width: 1200px;
  margin: 0 auto;
}

/* 卡片通用样式 */
.profile-card {
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  padding: 24px;
  margin-bottom: 20px;
  transition: box-shadow 0.3s ease;
}

.profile-card:hover {
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

/* 个人信息卡片样式 */
.main-card {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.info-header {
  display: flex;
  align-items: center;
  gap: 20px;
  padding-bottom: 20px;
  border-bottom: 1px solid #f0f0f0;
}

.avatar-wrapper {
  width: 80px;
  height: 80px;
  border-radius: 50%;
  overflow: hidden;
  border: 3px solid #f5f5f5;
}

.avatar-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.user-basic-info {
  flex: 1;
}

.username {
  font-size: 20px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 8px 0;
}

.user-email {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.info-detail {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.info-row {
  display: flex;
  align-items: flex-start;
  gap: 8px;
}

.info-label {
  font-size: 14px;
  color: #4b5563;
  font-weight: 500;
  min-width: 80px;
}

.info-value {
  font-size: 14px;
  color: #1f2937;
  flex: 1;
}

.bio-value {
  line-height: 1.5;
  word-break: break-all;
}

/* 密码修改卡片样式 */
.password-card {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.card-header {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
}

.card-divider {
  height: 2px;
  width: 40px;
  background-color: #165dff;
  border-radius: 1px;
}

/* 表单样式优化 */
.password-form {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.form-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-row {
  display: flex;
  gap: 20px;
}

@media (max-width: 768px) {
  .form-row {
    flex-direction: column;
    gap: 20px;
  }
}

.form-label {
  font-size: 14px;
  font-weight: 500;
  color: #4b5563;
}

.form-input {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  transition: border-color 0.2s ease, box-shadow 0.2s ease;
}

.form-input:focus {
  outline: none;
  border-color: #165dff;
  box-shadow: 0 0 0 4px rgba(22, 93, 255, 0.1);
}

.form-hint {
  font-size: 12px;
  margin: 0;
}

/* 按钮样式优化 */
.form-actions {
  display: flex;
  justify-content: flex-end;
  padding-top: 8px;
}

.btn-primary {
  padding: 12px 24px;
  background-color: #165dff;
  color: white;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.2s ease;
}

.btn-primary:hover {
  background-color: #0e42d2;
}

.btn-primary:disabled {
  background-color: #85a5ff;
  cursor: not-allowed;
}

/* 提示信息样式优化 */
.forbidden-tip, .success-tip {
  padding: 16px;
  border-radius: 8px;
  margin: 0;
}

.forbidden-tip {
  background-color: #fef2f2;
  border: 1px solid #fee2e2;
}

.success-tip {
  background-color: #f0fdf4;
  border: 1px solid #dcfce7;
}

.text-danger {
  color: #dc2626 !important;
  margin: 0;
}

.text-success {
  color: #059669 !important;
  margin: 0;
}

.required {
  color: #dc2626;
}
</style>