<template>
  <div class="app-main-layout">
    <div class="sidebar">
      <div class="sidebar-logo">Admin管理系统</div>
      <nav class="sidebar-nav">
        <!-- 数据概览（原仪表盘） -->
        <RouterLink 
          :class="{ active: $route.path === '/data-overview' }" 
          to="/data-overview"
        >
          <i class="fa fa-dashboard mr-2"></i>数据概览
        </RouterLink>
        <!-- 用户管理 -->
        <RouterLink 
          :class="{ active: $route.path === '/user-management' }" 
          to="/user-management"
        >
          <i class="fa fa-users mr-2"></i>用户管理
        </RouterLink>
        <!-- 内容管理 -->
        <RouterLink 
          :class="{ active: $route.path === '/content-management' }" 
          to="/content-management"
        >
          <i class="fa fa-file-text mr-2"></i>内容管理
        </RouterLink>
        <!-- 个人中心 -->
        <RouterLink 
          :class="{ active: $route.path === '/profile' }" 
          to="/profile"
        >
          <i class="fa fa-user mr-2"></i>个人中心
        </RouterLink>
        <!-- 移除系统设置导航项 -->
      </nav>
    </div>
    <div class="main-content">
      <header class="layout-header">
        <h1>{{ $route.name === 'DataOverview' ? '数据概览' : $route.name }}</h1>
        <!-- 红色大尺寸退出登录按钮 -->
        <button class="logout-btn" @click="handleLogout">
          <i class="fa fa-sign-out mr-1"></i>退出登录
        </button>
      </header>
      <div class="page-container">
        <router-view />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { RouterLink, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus'; // 引入消息提示

// 获取路由实例（关键：用Vue Router跳转而非页面刷新）
const router = useRouter();

const handleLogout = async () => {
  try {
    // 1. 清除所有登录相关存储（不止token，还有用户信息）
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    
    // 2. 可选：如果有Pinia/Vuex状态，清空用户状态
    // if (userStore) userStore.clearUser();
    
    // 3. 使用Vue Router跳转（核心修改：避免页面刷新）
    await router.push('/login');
    
    // 4. 提示退出成功（提升用户体验）
    ElMessage.success('退出登录成功');
    
  } catch (error) {
    console.error('退出登录失败：', error);
    // 兜底：即使路由跳转失败，仍强制跳转
    router.replace('/login');
  }
};
</script>

<style scoped>
.app-main-layout {
  display: flex;
  height: 100vh;
}

.sidebar {
  width: 220px;
  background: #1d2129;
  color: white;
  height: 100%;
}

.sidebar-logo {
  padding: 20px;
  font-size: 18px;
  font-weight: bold;
  border-bottom: 1px solid #333;
}

.sidebar-nav {
  padding-top: 20px;
}

.sidebar-nav a, .sidebar-nav RouterLink {
  display: block;
  padding: 12px 20px;
  color: #ccc;
  text-decoration: none;
  transition: all 0.2s;
}

.sidebar-nav a.active,
.sidebar-nav RouterLink.active,
.sidebar-nav a:hover,
.sidebar-nav RouterLink:hover {
  background: #165dff;
  color: white;
}

.main-content {
  flex: 1;
  padding: 20px;
  background: #f5f7fa;
  overflow-y: auto;
}

.layout-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

/* 红色大尺寸退出登录按钮样式 */
.logout-btn {
  padding: 10px 24px;
  background: #f53f3f;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.logout-btn:hover {
  background: #d92d2d;
}

.page-container {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 10px rgba(0,0,0,0.1);
  min-height: calc(100% - 60px);
}
</style>