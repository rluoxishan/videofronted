<template>
  <div class="profile-container">
    <div class="profile-header">
      <h2 class="page-title">个人中心</h2>
      <p class="page-desc">管理您的个人信息和账户设置</p>
    </div>

    <div class="profile-card">
      <!-- 个人信息表单 -->
      <form @submit.prevent="handleSave">
        <div class="form-row">
          <div class="form-group avatar-group">
            <label>头像</label>
            <div class="avatar-upload">
              <img :src="userInfo.avatar || defaultAvatar" alt="用户头像" class="avatar-img">
              <input type="file" class="avatar-input" accept="image/*" @change="handleAvatarUpload">
              <div class="avatar-upload-overlay">
                <i class="fa fa-camera"></i>
                <span>更换头像</span>
              </div>
            </div>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="username">用户名 <span class="required">*</span></label>
            <input type="text" id="username" v-model="userInfo.username" required>
          </div>
          <div class="form-group">
            <label for="email">邮箱 <span class="required">*</span></label>
            <input type="email" id="email" v-model="userInfo.email" required>
          </div>
        </div>

        <div class="form-row">
          <div class="form-group">
            <label for="realName">真实姓名</label>
            <input type="text" id="realName" v-model="userInfo.realName">
          </div>
          <div class="form-group">
            <label for="phone">手机号码</label>
            <input type="tel" id="phone" v-model="userInfo.phone">
          </div>
        </div>

        <div class="form-row">
          <div class="form-group full-width">
            <label for="bio">个人简介</label>
            <textarea id="bio" v-model="userInfo.bio" rows="4" placeholder="请输入个人简介（可选）"></textarea>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn-primary">保存修改</button>
          <button type="button" class="btn-secondary" @click="handleReset">重置</button>
        </div>
      </form>
    </div>

    <!-- 密码修改卡片 -->
    <div class="profile-card mt-6">
      <h3 class="card-title">修改密码</h3>
      <form @submit.prevent="handleChangePassword">
        <div class="form-row">
          <div class="form-group">
            <label for="oldPassword">原密码 <span class="required">*</span></label>
            <input type="password" id="oldPassword" v-model="passwordForm.oldPassword" required>
          </div>
        </div>
        <div class="form-row">
          <div class="form-group">
            <label for="newPassword">新密码 <span class="required">*</span></label>
            <input type="password" id="newPassword" v-model="passwordForm.newPassword" required>
            <p class="form-hint">密码长度至少8位，包含字母和数字</p>
          </div>
          <div class="form-group">
            <label for="confirmPassword">确认新密码 <span class="required">*</span></label>
            <input type="password" id="confirmPassword" v-model="passwordForm.confirmPassword" required>
          </div>
        </div>
        <div class="form-actions">
          <button type="submit" class="btn-primary">确认修改</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';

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

// 保存原始信息用于重置
let originalUserInfo: typeof userInfo;

onMounted(() => {
  // 初始化原始数据
  originalUserInfo = { ...userInfo };
});

// 处理头像上传
const handleAvatarUpload = (e: Event) => {
  const file = (e.target as HTMLInputElement).files?.[0];
  if (file) {
    // 模拟上传，实际项目中应调用接口
    const reader = new FileReader();
    reader.onload = (event) => {
      userInfo.avatar = event.target?.result as string;
      ElMessage.success('头像上传成功');
    };
    reader.readAsDataURL(file);
  }
};

// 保存个人信息
const handleSave = () => {
  // 模拟接口请求
  setTimeout(() => {
    ElMessage.success('个人信息保存成功');
    originalUserInfo = { ...userInfo };
  }, 500);
};

// 重置表单
const handleReset = () => {
  Object.assign(userInfo, originalUserInfo);
};

// 修改密码
const handleChangePassword = () => {
  if (passwordForm.newPassword !== passwordForm.confirmPassword) {
    ElMessage.error('两次输入的新密码不一致');
    return;
  }
  if (passwordForm.newPassword.length < 8) {
    ElMessage.error('密码长度至少8位');
    return;
  }
  // 模拟接口请求
  setTimeout(() => {
    ElMessage.success('密码修改成功，请重新登录');
    // 清空表单
    Object.keys(passwordForm).forEach(key => {
      passwordForm[key as keyof typeof passwordForm] = '';
    });
  }, 500);
};
</script>

<style scoped>
.profile-container {
  padding: 24px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.profile-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 24px;
  font-weight: 600;
  color: #1d2129;
  margin: 0 0 8px 0;
}

.page-desc {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

.profile-card {
  background-color: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0, 0, 0, 0.05);
  padding: 24px;
}

.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #1d2129;
  margin: 0 0 20px 0;
  padding-bottom: 12px;
  border-bottom: 1px solid #e5e7eb;
}

.form-row {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
  margin-bottom: 20px;
}

.form-group {
  flex: 1;
  min-width: 250px;
}

.form-group.full-width {
  flex: 100%;
}

label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  font-weight: 500;
  color: #1d2129;
}

.required {
  color: #f53f3f;
}

input, textarea {
  width: 100%;
  padding: 10px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 14px;
  transition: border-color 0.2s;
}

input:focus, textarea:focus {
  outline: none;
  border-color: #165dff;
  box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.1);
}

textarea {
  resize: vertical;
}

.form-hint {
  margin-top: 6px;
  font-size: 12px;
  color: #9aa5b1;
}

.avatar-group {
  min-width: 100%;
}

.avatar-upload {
  position: relative;
  display: inline-block;
}

.avatar-img {
  width: 120px;
  height: 120px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid #e5e7eb;
}

.avatar-input {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  opacity: 0;
  cursor: pointer;
}

.avatar-upload-overlay {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  opacity: 0;
  transition: opacity 0.2s;
}

.avatar-upload:hover .avatar-upload-overlay {
  opacity: 1;
}

.form-actions {
  display: flex;
  gap: 12px;
  margin-top: 30px;
}

.btn-primary {
  padding: 10px 20px;
  background-color: #165dff;
  color: white;
  border: none;
  border-radius: 6px;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-primary:hover {
  background-color: #0e42d2;
}

.btn-secondary {
  padding: 10px 20px;
  background-color: #f5f7fa;
  color: #1d2129;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background-color: #e5e7eb;
}
</style>