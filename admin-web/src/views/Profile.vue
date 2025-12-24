<template>
  <div class="profile-page">
    <!-- 加载状态 -->
    <div class="loading" v-if="isLoading">
      <div class="spinner"></div>
      <p>加载个人信息中...</p>
    </div>

    <!-- 错误状态 -->
    <div class="error" v-else-if="hasError">
      <div class="error-icon">
        <svg width="48" height="48" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
          <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M12 8V12L14 14" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M12 16H12.01" stroke="#ef4444" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
      </div>
      <h3>获取信息失败</h3>
      <p>{{ errorMsg }}</p>
      <button class="error-btn" @click="fetchProfile">
        <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="btn-icon">
          <path d="M21 12C21 13.1819 20.7672 14.3522 20.3149 15.4442C19.8626 16.5361 19.1997 17.5282 18.364 18.364C17.5282 19.1997 16.5361 19.8626 15.4442 20.3149C14.3522 20.7672 13.1819 21 12 21C10.8181 21 9.64778 20.7672 8.55585 20.3149C7.46392 19.8626 6.47177 19.1997 5.63604 18.364C4.80031 17.5282 4.13738 16.5361 3.68508 15.4442C3.23279 14.3522 3 13.1819 3 12C3 10.8181 3.23279 9.64778 3.68508 8.55585C4.13738 7.46392 4.80031 6.47177 5.63604 5.63604C6.47177 4.80031 7.46392 4.13738 8.55585 3.68508C9.64778 3.23279 10.8181 3 12 3C13.1819 3 14.3522 3.23279 15.4442 3.68508C16.5361 4.13738 17.5282 4.80031 18.364 5.63604C19.1997 6.47177 19.8626 7.46392 20.3149 8.55585C20.7672 9.64778 21 10.8181 21 12Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
          <path d="M12 8L12 12L16 14" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
        </svg>
        重新加载
      </button>
    </div>

    <!-- 个人信息主内容 -->
    <div class="profile-content" v-else>
      <!-- 顶部背景图+头像组合区域 -->
      <div class="profile-hero">
        <div class="hero-bg">
          <img 
            :src="profileData.bg_image_url || defaultBg" 
            alt="个人主页背景" 
            class="bg-image"
            @error="handleBgImageError"
          >
          <div class="bg-mask"></div>
        </div>
        <div class="hero-avatar">
          <img 
            :src="profileData.avatar_url || defaultAvatar" 
            alt="用户头像" 
            class="avatar"
            @error="handleAvatarError"
          >
        </div>
        <div class="hero-info">
          <h2 class="nickname">{{ profileData.nickname }}</h2>
          <div class="gender-tag">
            <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="gender-icon">
              <path v-if="profileData.gender === 0" d="M9 12C9 14.2091 10.7909 16 13 16C15.2091 16 17 14.2091 17 12C17 9.79086 15.2091 8 13 8C10.7909 8 9 9.79086 9 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path v-if="profileData.gender === 0" d="M13 2V6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path v-if="profileData.gender === 0" d="M22 12C22 14.2091 20.2091 16 18 16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path v-if="profileData.gender === 0" d="M6 12C6 14.2091 7.79086 16 10 16" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              
              <path v-if="profileData.gender === 1" d="M9 12C9 9.79086 10.7909 8 13 8C15.2091 8 17 9.79086 17 12C17 14.2091 15.2091 16 13 16C10.7909 16 9 14.2091 9 12Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path v-if="profileData.gender === 1" d="M13 18V22" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path v-if="profileData.gender === 1" d="M22 12C22 9.79086 20.2091 8 18 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path v-if="profileData.gender === 1" d="M6 12C6 9.79086 7.79086 8 10 8" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <span class="tag-text">{{ profileData.gender === 0 ? '男' : '女' }}</span>
          </div>
        </div>
      </div>

      <!-- 内容容器 -->
      <div class="content-container">
        <!-- 个人简介卡片 -->
        <div class="profile-card intro-card">
          <div class="card-header">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="card-icon">
              <path d="M14 2H6C4.93913 2 3.92172 2.42143 3.17157 3.17157C2.42143 3.92172 2 4.93913 2 6V20C2 21.0609 2.42143 22.0783 3.17157 22.8284C3.92172 23.5786 4.93913 24 6 24H18C19.0609 24 20.0783 23.5786 20.8284 22.8284C21.5786 22.0783 22 21.0609 22 20V8L14 2Z" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M14 2V8H20" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M16 13H8" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M16 17H8" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M10 9H14" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <h3 class="card-title">个人简介</h3>
          </div>
          <div class="card-body">
            <p class="intro-content">{{ profileData.intro || '暂无个人简介' }}</p>
          </div>
        </div>

        <!-- 基础信息卡片 -->
        <div class="profile-card info-card">
          <div class="card-header">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="card-icon">
              <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <h3 class="card-title">基础信息</h3>
          </div>
          <div class="card-body">
            <div class="info-grid">
              <div class="info-item">
                <div class="item-label-wrapper">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="item-icon">
                    <path d="M20 21V19C20 17.9391 19.5786 16.9217 18.8284 16.1716C18.0783 15.4214 17.0609 15 16 15H8C6.93913 15 5.92172 15.4214 5.17157 16.1716C4.42143 16.9217 4 17.9391 4 19V21" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M12 11C14.2091 11 16 9.20914 16 7C16 4.79086 14.2091 3 12 3C9.79086 3 8 4.79086 8 7C8 9.20914 9.79086 11 12 11Z" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <span class="item-label">昵称</span>
                </div>
                <span class="item-value">{{ profileData.nickname }}</span>
              </div>
              <div class="info-item">
                <div class="item-label-wrapper">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="item-icon">
                    <path d="M9 12C9 14.2091 10.7909 16 13 16C15.2091 16 17 14.2091 17 12C17 9.79086 15.2091 8 13 8C10.7909 8 9 9.79086 9 12Z" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M13 2V6" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M22 12C22 14.2091 20.2091 16 18 16" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M6 12C6 14.2091 7.79086 16 10 16" stroke="#94a3b8" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  <span class="item-label">性别</span>
                </div>
                <span class="item-value">{{ profileData.gender === 0 ? '男' : '女' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 修改密码卡片 -->
        <div class="profile-card password-card">
          <div class="card-header">
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="card-icon">
              <path d="M12 15V17" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M12 7V13" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
              <path d="M16 21H8C6.93913 21 5.92172 20.5786 5.17157 19.8284C4.42143 19.0783 4 18.0609 4 17V7C4 5.93913 4.42143 4.92172 5.17157 4.17157C5.92172 3.42143 6.93913 3 8 3H16C17.0609 3 18.0783 3.42143 18.8284 4.17157C19.5786 4.92172 20 5.93913 20 7V17C20 18.0609 19.5786 19.0783 18.8284 19.8284C18.0783 20.5786 17.0609 21 16 21Z" stroke="#3b82f6" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
            </svg>
            <h3 class="card-title">修改密码</h3>
          </div>
          <div class="card-body">
            <form @submit.prevent="handleModifyPassword" class="password-form">
              <div class="form-group">
                <label for="oldPwd">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="form-icon">
                    <path d="M12 15V17" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M12 7V13" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M16 21H8C6.93913 21 5.92172 20.5786 5.17157 19.8284C4.42143 19.0783 4 18.0609 4 17V7C4 5.93913 4.42143 4.92172 5.17157 4.17157C5.92172 3.42143 6.93913 3 8 3H16C17.0609 3 18.0783 3.42143 18.8284 4.17157C19.5786 4.92172 20 5.93913 20 7V17C20 18.0609 19.5786 19.0783 18.8284 19.8284C18.0783 20.5786 17.0609 21 16 21Z" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  原密码
                </label>
                <input 
                  type="password" 
                  id="oldPwd" 
                  v-model="originpassword" 
                  required
                  placeholder="请输入原密码"
                  class="form-input"
                >
              </div>
              <div class="form-group">
                <label for="newPwd">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="form-icon">
                    <path d="M12 5V19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                    <path d="M5 12H19" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  新密码
                </label>
                <input 
                  type="password" 
                  id="newPwd" 
                  v-model="modifypassword" 
                  required
                  placeholder="请输入6-20位新密码"
                  class="form-input"
                >
              </div>
              <div class="form-group">
                <label for="confirmPwd">
                  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="form-icon">
                    <path d="M20 6L9 17L4 12" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  </svg>
                  确认新密码
                </label>
                <input 
                  type="password" 
                  id="confirmPwd" 
                  v-model="confirmPassword" 
                  required
                  placeholder="请再次输入新密码"
                  class="form-input"
                >
              </div>
              <button 
                type="submit" 
                :disabled="isSubmitting"
                class="submit-btn"
              >
                <svg v-if="isSubmitting" width="16" height="16" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg" class="submit-icon spinner-icon">
                  <path d="M12 22C17.5228 22 22 17.5228 22 12C22 6.47715 17.5228 2 12 2C6.47715 2 2 6.47715 2 12C2 17.5228 6.47715 22 12 22Z" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                  <path d="M12 6V12L16 14" stroke="white" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/>
                </svg>
                <span>{{ isSubmitting ? '提交中...' : '确认修改' }}</span>
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import CryptoJS from 'crypto-js';

// 1. 个人信息接口类型
interface ProfileResponse {
  code: number;
  msg: string;
  data: {
    nickname: string;
    gender: 0 | 1;
    intro: string | null;
    avatar_url: string;
    bg_image_url: string;
  };
}

// 2. 修改密码接口请求/响应类型
interface ModifyPwdRequest {
  originpassword: string;
  modifypassword: string;
}
interface ModifyPwdResponse {
  code: number;
  msg: string;
}

// 3. MD5加密函数
const hashMD5 = (input: string): string => {
  return CryptoJS.MD5(input).toString();
};

// 4. 状态管理
const isLoading = ref(true);
const hasError = ref(false);
const errorMsg = ref('');
const isSubmitting = ref(false);

// 5. 个人信息数据
const profileData = reactive({
  nickname: '',
  gender: 0,
  intro: null,
  avatar_url: '',
  bg_image_url: ''
});

// 6. 修改密码参数（与接口Request完全对应）
const originpassword = ref(''); // 原密码
const modifypassword = ref(''); // 新密码
const confirmPassword = ref(''); // 确认新密码

// 7. 默认占位图
const defaultAvatar = 'https://picsum.photos/id/1005/200/200';
const defaultBg = 'https://picsum.photos/id/1035/1200/500';

/**
 * 处理头像加载失败
 */
const handleAvatarError = (e: Event) => {
  const img = e.target as HTMLImageElement;
  img.src = defaultAvatar;
};

/**
 * 处理背景图加载失败
 */
const handleBgImageError = (e: Event) => {
  const img = e.target as HTMLImageElement;
  img.src = defaultBg;
};

/**
 * 获取个人信息
 */
const fetchProfile = async () => {
  try {
    isLoading.value = true;
    hasError.value = false;

    const token = localStorage.getItem('token');
    if (!token) throw new Error('Token不存在，请先登录');

    const response = await fetch('/personal/info', {
      method: 'GET',
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json'
      },
      credentials: 'include',
      mode: 'cors'
    });

    const resData: ProfileResponse = await response.json();
    if (resData.code === 200) {
      Object.assign(profileData, resData.data);
      ElMessage.success('个人信息加载成功');
    } else {
      throw new Error(resData.msg || '获取个人信息失败');
    }
  } catch (err: any) {
    hasError.value = true;
    errorMsg.value = err.message || '网络异常，请检查后端服务';
    console.error('获取个人信息失败:', err);
  } finally {
    isLoading.value = false;
  }
};

/**
 * 处理修改密码（对接新接口/personal/privacy/modify）
 */
const handleModifyPassword = async () => {
  // 1. 前端参数验证
  if (!originpassword.value) {
    ElMessage.warning('请输入原密码');
    return;
  }
  if (!modifypassword.value || modifypassword.value.length < 6) {
    ElMessage.warning('新密码长度不能少于6位');
    return;
  }
  if (modifypassword.value !== confirmPassword.value) {
    ElMessage.error('两次输入的新密码不一致');
    return;
  }

  try {
    isSubmitting.value = true;
    const token = localStorage.getItem('token');
    if (!token) throw new Error('Token不存在，请先登录');

    // 2. 构造接口请求参数（密码进行MD5加密）
    const requestData: ModifyPwdRequest = {
      originpassword: hashMD5(originpassword.value), // 原密码加密
      modifypassword: hashMD5(modifypassword.value)   // 新密码加密
    };

    // 3. 调用修改密码接口
    const response = await fetch('/personal/privacy/modify', {
      method: 'POST', // 接口要求的POST方法
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestData), // 传递加密后的密码
      credentials: 'include',
      mode: 'cors'
    });

    // 4. 处理接口响应
    const resData: ModifyPwdResponse = await response.json();
    if (resData.code === 200) {
      ElMessage.success('密码修改成功，请重新登录');
      // 重置表单
      originpassword.value = '';
      modifypassword.value = '';
      confirmPassword.value = '';
      // 可选择跳转到登录页
      // setTimeout(() => window.location.href = '/login', 1500);
    } else {
      throw new Error(resData.msg || '密码修改失败');
    }
  } catch (err: any) {
    ElMessage.error(err.message || '网络异常，修改密码失败');
    console.error('修改密码失败:', err);
  } finally {
    isSubmitting.value = false;
  }
};

// 页面初始化
onMounted(() => {
  fetchProfile();
});
</script>

<style scoped>
/* 样式部分 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}
.profile-page {
  min-height: 100vh;
  background-color: #f8fafc;
  font-family: 'Inter', 'PingFang SC', 'Microsoft YaHei', sans-serif;
  color: #1e293b;
}

/* 加载状态优化 */
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 50vh;
  gap: 16px;
}
.spinner {
  width: 48px;
  height: 48px;
  border: 5px solid #e2e8f0;
  border-top: 5px solid #3b82f6;
  border-radius: 50%;
  animation: spin 1.2s linear infinite;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}
.loading p {
  font-size: 16px;
  color: #64748b;
  font-weight: 500;
}

/* 错误状态优化 */
.error {
  max-width: 500px;
  margin: 40px auto;
  padding: 48px 32px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  text-align: center;
}
.error-icon {
  margin-bottom: 24px;
}
.error h3 {
  font-size: 20px;
  font-weight: 600;
  color: #1e293b;
  margin-bottom: 12px;
}
.error p {
  font-size: 15px;
  color: #64748b;
  line-height: 1.6;
  margin-bottom: 24px;
}
.error-btn {
  padding: 12px 32px;
  background: #3b82f6;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 15px;
  font-weight: 500;
  transition: background-color 0.2s ease;
  display: inline-flex;
  align-items: center;
  gap: 8px;
}
.error-btn:hover {
  background: #2563eb;
}
.btn-icon {
  flex-shrink: 0;
}

/* 顶部英雄区 */
.profile-hero {
  position: relative;
  height: 400px;
  overflow: hidden;
  margin-bottom: 40px;
}
.hero-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1;
}
.bg-image {
  width: 100%;
  height: 100%;
  object-fit: cover;
  object-position: center;
  transition: opacity 0.3s ease;
}
.bg-mask {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  background: linear-gradient(to bottom, rgba(0,0,0,0.1), rgba(0,0,0,0.4));
  z-index: 1;
}
.hero-avatar {
  position: absolute;
  bottom: 40px;
  left: 40px;
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  border: 6px solid #ffffff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 3;
}
.avatar {
  width: 100%;
  height: 100%;
  object-fit: cover;
}
.hero-info {
  position: absolute;
  bottom: 70px;
  left: 180px;
  z-index: 3;
}
.nickname {
  font-size: 32px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 8px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}
.gender-tag {
  display: inline-flex;
  align-items: center;
  gap: 6px;
  padding: 4px 16px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  backdrop-filter: blur(4px);
}
.gender-icon {
  flex-shrink: 0;
  color: #ffffff;
}
.tag-text {
  font-size: 14px;
  color: #ffffff;
  font-weight: 500;
}

/* 内容容器 */
.content-container {
  max-width: 1200px;
  margin: 0 auto 40px;
  padding: 0 24px;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

/* 通用卡片样式 */
.profile-card {
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.05);
  overflow: hidden;
  transition: transform 0.2s ease, box-shadow 0.2s ease;
}
.profile-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 6px 24px rgba(0, 0, 0, 0.07);
}
.card-header {
  padding: 20px 24px;
  border-bottom: 1px solid #f1f5f9;
  display: flex;
  align-items: center;
  gap: 10px;
}
.card-icon {
  flex-shrink: 0;
}
.card-title {
  font-size: 18px;
  font-weight: 600;
  color: #1e293b;
}
.card-body {
  padding: 24px;
}

/* 个人简介卡片 */
.intro-card .card-body {
  padding: 32px 24px;
}
.intro-content {
  font-size: 16px;
  line-height: 1.8;
  color: #475569;
  white-space: pre-line;
}

/* 基础信息卡片 */
.info-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(280px, 1fr));
  gap: 20px;
}
.info-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}
.item-label-wrapper {
  display: flex;
  align-items: center;
  gap: 6px;
}
.item-icon {
  flex-shrink: 0;
}
.item-label {
  font-size: 14px;
  color: #94a3b8;
  font-weight: 500;
}
.item-value {
  font-size: 16px;
  color: #1e293b;
  font-weight: 500;
}

/* 密码修改卡片 */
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
.form-group label {
  font-size: 14px;
  color: #475569;
  font-weight: 500;
  display: flex;
  align-items: center;
  gap: 6px;
}
.form-icon {
  flex-shrink: 0;
}
.form-input {
  padding: 14px 16px;
  border: 1px solid #e2e8f0;
  border-radius: 8px;
  font-size: 15px;
  transition: border-color 0.2s ease;
}
.form-input:focus {
  outline: none;
  border-color: #3b82f6;
  box-shadow: 0 0 0 3px rgba(59, 130, 246, 0.1);
}
.submit-btn {
  padding: 14px 0;
  background: #3b82f6;
  color: #ffffff;
  border: none;
  border-radius: 8px;
  cursor: pointer;
  font-size: 16px;
  font-weight: 500;
  transition: background-color 0.2s ease;
  margin-top: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}
.submit-btn:disabled {
  background: #93c5fd;
  cursor: not-allowed;
}
.submit-btn:hover:not(:disabled) {
  background: #2563eb;
}
.submit-icon {
  flex-shrink: 0;
}
.spinner-icon {
  animation: spin 1s linear infinite;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .profile-hero {
    height: 320px;
  }
  .hero-avatar {
    width: 100px;
    height: 100px;
    left: 24px;
    bottom: 30px;
  }
  .hero-info {
    left: 140px;
    bottom: 50px;
  }
  .nickname {
    font-size: 24px;
  }
  .content-container {
    padding: 0 16px;
  }
  .info-grid {
    grid-template-columns: 1fr;
  }
  .card-body {
    padding: 20px 16px;
  }
  .intro-card .card-body {
    padding: 24px 16px;
  }
}

@media (max-width: 480px) {
  .profile-hero {
    height: 280px;
  }
  .hero-avatar {
    width: 80px;
    height: 80px;
    left: 16px;
    bottom: 20px;
  }
  .hero-info {
    left: 110px;
    bottom: 35px;
  }
  .nickname {
    font-size: 20px;
  }
  .gender-tag {
    padding: 2px 12px;
  }
  .tag-text {
    font-size: 12px;
  }
}
</style>