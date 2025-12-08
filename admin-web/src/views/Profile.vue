<template>
  <div class="profile-container">
    <div class="profile-header">
      <h2>个人中心</h2>
      <p>管理您的个人信息和账户设置</p>
    </div>

    <div class="profile-content">
      <div class="profile-card">
        <!-- 头像上传区域 -->
        <div class="avatar-section">
          <div class="avatar-container">
            <img 
              :src="userInfo.avatar || defaultAvatar" 
              alt="用户头像" 
              class="avatar-img"
            >
            <button 
              class="avatar-upload-btn" 
              @click="handleAvatarUpload"
              :disabled="loading"
            >
              <i class="fa fa-camera"></i>
            </button>
            <input 
              type="file" 
              id="avatar-upload" 
              class="hidden" 
              accept="image/*" 
              @change="onAvatarChange"
            >
          </div>
          <div class="user-basic-info">
            <h3>{{ userInfo.nickname || userInfo.username }}</h3>
            <p>{{ roleText[userInfo.role] }}</p>
          </div>
        </div>

        <!-- 个人信息表单 -->
        <form @submit.prevent="handleSubmit" class="profile-form">
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">用户名</label>
              <input
                type="text"
                v-model="form.username"
                class="form-input"
                readonly
                placeholder="用户名"
              >
            </div>

            <div class="form-group">
              <label class="form-label">昵称</label>
              <input
                type="text"
                v-model="form.nickname"
                class="form-input"
                placeholder="请输入昵称"
                required
              >
            </div>

            <div class="form-group">
              <label class="form-label">邮箱</label>
              <input
                type="email"
                v-model="form.email"
                class="form-input"
                placeholder="请输入邮箱"
                required
              >
            </div>

            <div class="form-group">
              <label class="form-label">性别</label>
              <div class="gender-selector">
                <label class="gender-option">
                  <input 
                    type="radio" 
                    name="gender" 
                    value="male" 
                    v-model="form.gender"
                  >
                  <span>男</span>
                </label>
                <label class="gender-option">
                  <input 
                    type="radio" 
                    name="gender" 
                    value="female" 
                    v-model="form.gender"
                  >
                  <span>女</span>
                </label>
                <label class="gender-option">
                  <input 
                    type="radio" 
                    name="gender" 
                    value="unknown" 
                    v-model="form.gender"
                  >
                  <span>保密</span>
                </label>
              </div>
            </div>

            <div class="form-group">
              <label class="form-label">最近登录IP</label>
              <input
                type="text"
                v-model="userInfo.loginIp"
                class="form-input"
                readonly
                placeholder="未知"
              >
            </div>

            <div class="form-group">
              <label class="form-label">手机号码</label>
              <input
                type="tel"
                v-model="form.phone"
                class="form-input"
                placeholder="请输入手机号码"
              >
            </div>

            <div class="form-group">
              <label class="form-label">部门</label>
              <input
                type="text"
                v-model="form.department"
                class="form-input"
                placeholder="请输入部门"
              >
            </div>
          </div>

          <div class="form-group full-width">
            <label class="form-label">个人简介</label>
            <textarea
              v-model="form.intro"
              class="form-textarea"
              placeholder="请输入个人简介"
              rows="4"
            ></textarea>
          </div>

          <div class="form-actions">
            <button type="button" class="btn btn-default" @click="resetForm" :disabled="loading">重置</button>
            <button type="submit" class="btn btn-primary" :disabled="loading">保存修改</button>
          </div>
        </form>
      </div>

      <!-- 密码修改区域 -->
      <div class="profile-card password-card">
        <h3 class="section-title">修改密码</h3>
        <form @submit.prevent="handleChangePassword" class="password-form">
          <div class="form-group">
            <label class="form-label">当前密码</label>
            <input
              type="password"
              v-model="passwordForm.oldPassword"
              class="form-input"
              placeholder="请输入当前密码"
              required
            >
          </div>

          <div class="form-group">
            <label class="form-label">新密码</label>
            <input
              type="password"
              v-model="passwordForm.newPassword"
              class="form-input"
              placeholder="请输入新密码"
              required
              :title="passwordTips"
            >
            <p class="password-tip">密码长度至少8位，包含字母和数字</p>
          </div>

          <div class="form-group">
            <label class="form-label">确认新密码</label>
            <input
              type="password"
              v-model="passwordForm.confirmPassword"
              class="form-input"
              placeholder="请确认新密码"
              required
            >
          </div>

          <div class="form-actions">
            <button type="submit" class="btn btn-primary" :disabled="passwordLoading || !isPasswordValid">修改密码</button>
          </div>
        </form>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { getProfile, updateProfile, updateAvatar, changePassword } from '../api/profile';

// 类型定义
interface UserInfo {
  id: string;
  username: string;
  nickname?: string;
  email?: string;
  phone?: string;
  avatar?: string;
  role: 'admin' | 'editor' | 'user' | 'guest';
  department?: string;
  intro?: string;
  gender?: 'male' | 'female' | 'unknown';
  loginIp?: string;
}

interface FormData {
  username: string;
  nickname?: string;
  email?: string;
  phone?: string;
  department?: string;
  intro?: string;
  gender?: 'male' | 'female' | 'unknown';
}

interface PasswordForm {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}

// 常量和默认值
const defaultAvatar = 'https://via.placeholder.com/120/cccccc/666666?text=头像';
const roleText = { 
  admin: '管理员', 
  editor: '编辑', 
  user: '普通用户', 
  guest: '访客' 
};

// 响应式数据
const userInfo = ref<UserInfo>({ id: '', username: '', role: 'user' });
const form = ref<FormData>({ username: '' });
const passwordForm = reactive<PasswordForm>({
  oldPassword: '',
  newPassword: '',
  confirmPassword: ''
});
const loading = ref(false);
const passwordLoading = ref(false);

// 密码验证相关
const passwordTips = '密码长度至少8位，包含字母和数字';
const isPasswordValid = computed(() => {
  // 密码验证：至少8位，包含字母和数字
  const passwordRegex = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
  return passwordRegex.test(passwordForm.newPassword) && 
         passwordForm.newPassword === passwordForm.confirmPassword;
});

// 获取个人资料
const fetchProfile = async () => {
  try {
    loading.value = true;
    const data = await getProfile();
    userInfo.value = data;
    form.value = {
      username: data.username,
      email: data.email,
      phone: data.phone,
      department: data.department,
      intro: data.intro,
      gender: data.gender
    };
  } catch (error) {
    console.error('获取个人资料失败：', error);
    ElMessage.error('获取个人资料失败，请刷新重试！');
  } finally {
    loading.value = false;
  }
};

// 更换头像触发文件选择
const handleAvatarUpload = () => {
  document.getElementById('avatar-upload')?.click();
};

// 头像文件变化处理
const onAvatarChange = async (e: Event) => {
  const target = e.target as HTMLInputElement;
  const file = target.files?.[0];
  if (!file) return;

  // 验证文件类型和大小
  const isImage = file.type.startsWith('image/');
  const isLt2M = file.size / 1024 / 1024 < 2;
  
  if (!isImage) {
    ElMessage.error('请上传图片文件！');
    return;
  }
  
  if (!isLt2M) {
    ElMessage.error('图片大小不能超过2MB！');
    return;
  }

  try {
    loading.value = true;
    const formData = new FormData();
    formData.append('avatar', file);
    const res = await updateAvatar(formData);
    userInfo.value.avatar = res.avatar;
    ElMessage.success('头像上传成功！');
  } catch (error) {
    console.error('头像上传失败：', error);
    ElMessage.error('头像上传失败，请重试！');
  } finally {
    loading.value = false;
    // 重置文件输入
    target.value = '';
  }
};

// 提交表单
const handleSubmit = async () => {
  try {
    loading.value = true;
    await updateProfile(form.value);
    userInfo.value = { ...userInfo.value, ...form.value };
    ElMessage.success('个人资料修改成功！');
  } catch (error) {
    console.error('修改个人资料失败：', error);
    ElMessage.error('修改个人资料失败，请重试！');
  } finally {
    loading.value = false;
  }
};

// 重置表单
const resetForm = () => {
  form.value = {
    username: userInfo.value.username,
    nickname: userInfo.value.nickname,
    email: userInfo.value.email,
    phone: userInfo.value.phone,
    department: userInfo.value.department,
    intro: userInfo.value.intro,
    gender: userInfo.value.gender
  };
};

// 修改密码
const handleChangePassword = async () => {
  if (!isPasswordValid.value) {
    ElMessage.error('新密码不符合要求或两次输入不一致');
    return;
  }

  try {
    passwordLoading.value = true;
    await changePassword({
      oldPassword: passwordForm.oldPassword,
      newPassword: passwordForm.newPassword,
      confirmPassword: passwordForm.confirmPassword
    });
    ElMessage.success('密码修改成功！请重新登录');
    // 清空表单
    passwordForm.oldPassword = '';
    passwordForm.newPassword = '';
    passwordForm.confirmPassword = '';
  } catch (error) {
    console.error('修改密码失败：', error);
    ElMessage.error('修改密码失败，请检查当前密码是否正确');
  } finally {
    passwordLoading.value = false;
  }
};

// 页面挂载时获取数据
onMounted(() => {
  fetchProfile();
});
</script>

<style scoped>
.profile-container {
  padding: 24px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.profile-header {
  margin-bottom: 32px;
  text-align: center;
}

.profile-header h2 {
  font-size: 28px;
  color: #1d2129;
  font-weight: 600;
  margin: 0 0 8px 0;
}

.profile-header p {
  font-size: 16px;
  color: #9aa5b1;
  margin: 0;
}

.profile-content {
  max-width: 1000px;
  margin: 0 auto;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.profile-card {
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 32px;
  box-sizing: border-box;
}

.avatar-section {
  display: flex;
  align-items: center;
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid #f2f3f5;
}

.avatar-container {
  position: relative;
  margin-right: 24px;
}

.avatar-img {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 4px solid #f5f7fa;
}

.avatar-upload-btn {
  position: absolute;
  bottom: 0;
  right: 0;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background-color: #165dff;
  color: white;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.15);
  transition: background-color 0.2s;
}

.avatar-upload-btn:hover {
  background-color: #1565c0;
}

.avatar-upload-btn:disabled {
  background-color: #84adff;
  cursor: not-allowed;
}

.user-basic-info h3 {
  font-size: 20px;
  color: #1d2129;
  margin: 0 0 8px 0;
}

.user-basic-info p {
  font-size: 14px;
  color: #9aa5b1;
  margin: 0;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 24px;
  margin-bottom: 24px;
}

.full-width {
  grid-column: 1 / -1;
}

.form-group {
  margin-bottom: 16px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #4e5969;
  font-weight: 500;
}

.form-input, .form-textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e5e6eb;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.2s, box-shadow 0.2s;
}

.form-input:focus, .form-textarea:focus {
  outline: none;
  border-color: #165dff;
  box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.1);
}

.form-textarea {
  resize: vertical;
}

/* 性别选择样式 */
.gender-selector {
  display: flex;
  gap: 20px;
  padding: 8px 0;
}

.gender-option {
  display: flex;
  align-items: center;
  cursor: pointer;
  gap: 6px;
  color: #4e5969;
}

.gender-option input[type="radio"] {
  accent-color: #165dff;
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 24px;
}

.btn {
  padding: 10px 20px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
  border: none;
}

.btn-default {
  background-color: #f2f3f5;
  color: #4e5969;
}

.btn-default:hover {
  background-color: #e5e6eb;
}

.btn-default:disabled {
  background-color: #f2f3f5;
  color: #c9cdcf;
  cursor: not-allowed;
}

.btn-primary {
  background-color: #165dff;
  color: #ffffff;
}

.btn-primary:hover {
  background-color: #1565c0;
}

.btn-primary:disabled {
  background-color: #84adff;
  cursor: not-allowed;
}

.section-title {
  font-size: 18px;
  color: #1d2129;
  font-weight: 600;
  margin: 0 0 24px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #f2f3f5;
}

.password-form .form-group {
  margin-bottom: 24px;
}

.password-tip {
  margin: 6px 0 0 0;
  font-size: 12px;
  color: #9aa5b1;
}

.hidden {
  display: none;
}

@media (max-width: 768px) {
  .form-grid {
    grid-template-columns: 1fr;
  }
  
  .avatar-section {
    flex-direction: column;
    text-align: center;
  }
  
  .avatar-container {
    margin-right: 0;
    margin-bottom: 16px;
  }
}
</style>