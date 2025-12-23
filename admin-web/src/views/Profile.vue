<template>
  <div class="profile-page">
    <!-- 加载状态 -->
    <div class="loading" v-if="isLoading">
      <div class="spinner"></div>
      <p>加载个人信息中...</p>
    </div>

    <!-- 错误状态 -->
    <div class="error" v-else-if="hasError">
      <div class="error-icon">⚠️</div>
      <h3>获取信息失败</h3>
      <p>{{ errorMsg }}</p>
      <button class="error-btn" @click="fetchProfile">重新加载</button>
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
            <span class="tag-text">{{ profileData.gender === 0 ? '男' : '女' }}</span>
          </div>
        </div>
      </div>

      <!-- 内容容器 -->
      <div class="content-container">
        <!-- 个人简介卡片 -->
        <div class="profile-card intro-card">
          <div class="card-header">
            <h3 class="card-title">个人简介</h3>
          </div>
          <div class="card-body">
            <p class="intro-content">{{ profileData.intro || '暂无个人简介' }}</p>
          </div>
        </div>

        <!-- 基础信息卡片 -->
        <div class="profile-card info-card">
          <div class="card-header">
            <h3 class="card-title">基础信息</h3>
          </div>
          <div class="card-body">
            <div class="info-grid">
              <div class="info-item">
                <span class="item-label">昵称</span>
                <span class="item-value">{{ profileData.nickname }}</span>
              </div>
              <div class="info-item">
                <span class="item-label">性别</span>
                <span class="item-value">{{ profileData.gender === 0 ? '男' : '女' }}</span>
              </div>
            </div>
          </div>
        </div>

        <!-- 修改密码卡片（对接新接口） -->
        <div class="profile-card password-card">
          <div class="card-header">
            <h3 class="card-title">修改密码</h3>
          </div>
          <div class="card-body">
            <form @submit.prevent="handleModifyPassword" class="password-form">
              <div class="form-group">
                <label for="oldPwd">原密码</label>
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
                <label for="newPwd">新密码</label>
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
                <label for="confirmPwd">确认新密码</label>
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
                {{ isSubmitting ? '提交中...' : '确认修改' }}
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

// 3. 状态管理
const isLoading = ref(true);
const hasError = ref(false);
const errorMsg = ref('');
const isSubmitting = ref(false);

// 4. 个人信息数据
const profileData = reactive({
  nickname: '',
  gender: 0,
  intro: null,
  avatar_url: '',
  bg_image_url: ''
});

// 5. 修改密码参数（与接口Request完全对应）
const originpassword = ref(''); // 原密码
const modifypassword = ref(''); // 新密码
const confirmPassword = ref(''); // 确认新密码

// 6. 默认占位图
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

    // 2. 构造接口请求参数（与ModifyPwdRequest完全对应）
    const requestData: ModifyPwdRequest = {
      originpassword: originpassword.value,
      modifypassword: modifypassword.value
    };

    // 3. 调用修改密码接口
    const response = await fetch('/personal/privacy/modify', {
      method: 'POST', // 接口要求的POST方法
      headers: {
        'Authorization': token,
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestData), // 传递请求参数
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
/* 样式部分与之前版本一致，此处省略 */
/* 全局样式重置与基础配置 */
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
  font-size: 64px;
  color: #ef4444;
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
}
.error-btn:hover {
  background: #2563eb;
}

/* 顶部英雄区（背景+头像+昵称）- 核心调整：拉高背景图 + 头像左下角 */
.profile-hero {
  position: relative;
  height: 400px; /* 背景图高度从320px拉高到400px */
  overflow: hidden;
  margin-bottom: 40px; /* 增加底部间距，避免内容重叠 */
}
.hero-bg {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  z-index: 1; /* 背景图层级1 */
}
.bg-image {
  width: 100%;
  height: 100%;
  object-fit: cover; /* 保证背景图完整展示 */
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
/* 头像调整：移到背景图左下角，上移并保证在背景图之上 */
.hero-avatar {
  position: absolute;
  bottom: 40px; /* 从底部40px，不再超出背景图 */
  left: 40px; /* 左侧40px，左下角位置 */
  width: 120px;
  height: 120px;
  border-radius: 50%;
  overflow: hidden;
  border: 6px solid #ffffff;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  z-index: 3; /* 头像层级3，确保在背景图之上 */
}
.avatar {
  width: 100%;
  height: 100%;
  object-fit: cover; /* 保证头像完整展示 */
}
/* 昵称信息调整：跟随头像右侧 */
.hero-info {
  position: absolute;
  bottom: 70px; /* 与头像垂直居中对齐 */
  left: 180px; /* 头像右侧20px */
  z-index: 3; /* 信息层级3，确保在背景图之上 */
}
.nickname {
  font-size: 32px;
  font-weight: 700;
  color: #ffffff;
  margin-bottom: 8px;
  text-shadow: 0 2px 4px rgba(0, 0, 0, 0.2);
}
.gender-tag {
  display: inline-block;
  padding: 4px 16px;
  background: rgba(255, 255, 255, 0.2);
  border-radius: 20px;
  backdrop-filter: blur(4px);
}
.tag-text {
  font-size: 14px;
  color: #ffffff;
  font-weight: 500;
}

/* 内容容器（统一间距） */
.content-container {
  max-width: 1200px;
  margin: 0 auto 40px; /* 移除顶部margin，因为hero已加底部间距 */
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

/* 基础信息卡片 - 仅展示昵称和性别（移除图片链接） */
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
}
.submit-btn:disabled {
  background: #93c5fd;
  cursor: not-allowed;
}
.submit-btn:hover:not(:disabled) {
  background: #2563eb;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .profile-hero {
    height: 320px; /* 移动端背景图高度调整为320px */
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
    height: 280px; /* 小屏背景图高度调整为280px */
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