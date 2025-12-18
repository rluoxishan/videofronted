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
        <!-- 内容管理（改成作品管理） -->
        <RouterLink 
          :class="{ active: $route.path === '/content-management' }" 
          to="/content-management"
        >
          <i class="fa fa-file-text mr-2"></i>作品管理
        </RouterLink>
        <!-- 个人中心 -->
        <RouterLink 
          :class="{ active: $route.path === '/profile' }" 
          to="/profile"
        >
          <i class="fa fa-user mr-2"></i>个人中心
        </RouterLink>
      </nav>
    </div>
    <div class="main-content">
      <header class="layout-header">
        <!-- 顶部标题+描述区域 -->
        <div class="page-title-area">
          <h1>{{ getPageTitle() }}</h1>
          <p class="page-desc">{{ getPageDesc() }}</p>
        </div>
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
import { RouterLink, useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';

const router = useRouter();
const route = useRoute();

// 根据当前路由获取页面标题
const getPageTitle = () => {
  switch (route.path) {
    case '/data-overview':
      return '数据概览';
    case '/user-management':
      return '用户管理';
    case '/content-management':
      return '作品管理';
    case '/profile':
      return '个人中心';
    default:
      return 'Admin管理系统';
  }
};

// 根据当前路由获取页面描述
const getPageDesc = () => {
  switch (route.path) {
    case '/data-overview':
      return '查看平台核心数据统计与趋势';
    case '/user-management':
      return '管理平台所有用户账号信息、权限及状态';
    case '/content-management':
      return '管理平台所有作品信息、状态及审核';
    case '/profile':
      return '管理个人账号信息与安全设置';
    default:
      return '';
  }
};

const handleLogout = async () => {
  try {
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    await router.push('/login');
    ElMessage.success('退出登录成功');
  } catch (error) {
    console.error('退出登录失败：', error);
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
  align-items: flex-start; /* 改为顶部对齐，避免标题和按钮错位 */
  margin-bottom: 20px;
}

/* 标题+描述区域样式 */
.page-title-area {
  line-height: 1.4;
}
.page-title-area h1 {
  margin: 0;
  font-size: 20px;
  font-weight: 600;
}
.page-desc {
  margin: 4px 0 0;
  color: #666;
  font-size: 14px;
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
  margin-top: 4px; /* 微调按钮位置，和标题对齐 */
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