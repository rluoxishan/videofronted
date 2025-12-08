<!-- src/layouts/MainLayout.vue -->
<template>
  <div class="app-main-layout">
    <!-- 侧边栏 -->
    <Sidebar />
    <!-- 主内容区（关键：添加 margin-left 避开侧边栏） -->
    <div class="main-content" :class="{ 'sidebar-collapsed': sidebarCollapsed }">
      <div class="layout-header">
        <h1 class="header-title">{{ $route.name }}</h1>
        <button @click="handleLogout" class="logout-btn">退出登录</button>
      </div>
      <div class="page-container">
        <router-view /> <!-- 二级路由内容在这里显示 -->
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import Sidebar from '../components/Sidebar.vue';
import { useUserStore } from '../store/user';
import { useRouter } from 'vue-router';
import { ref } from 'vue';


// 接收侧边栏折叠状态（从 Sidebar 组件传递，或用 Pinia 共享）
const sidebarCollapsed = ref(false);

// 监听侧边栏折叠状态（如果 Sidebar 组件有折叠事件）
const handleSidebarCollapse = (collapsed: boolean) => {
  sidebarCollapsed.value = collapsed;
};

const userStore = useUserStore();
const router = useRouter();

const handleLogout = () => {
  userStore.logout();
  router.push('/login');
};
</script>

<style scoped>
.app-main-layout {
  display: flex;
  height: 100vh;
  overflow: hidden; /* 避免页面整体滚动 */
}

/* 主内容区：左边距 = 侧边栏宽度（220px），折叠后 60px */
.main-content {
  flex: 1;
  margin-left: 220px; /* 与侧边栏宽度一致 */
  display: flex;
  flex-direction: column;
  overflow-y: auto; /* 主内容区滚动，侧边栏固定 */
  background-color: #f5f7fa;
  transition: margin-left 0.3s ease; /* 折叠动画 */
}

/* 侧边栏折叠时，主内容区左边距缩小 */
.main-content.sidebar-collapsed {
  margin-left: 60px; /* 与折叠后的侧边栏宽度一致 */
}

.layout-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 0 20px;
  height: 60px;
  background-color: #fff;
  border-bottom: 1px solid #e5e7eb;
  position: sticky;
  top: 0;
  z-index: 10; /* 头部固定在顶部 */
}

.header-title {
  font-size: 18px;
  font-weight: 600;
  color: #165dff;
}

.logout-btn {
  padding: 6px 12px;
  background-color: #f44336;
  color: #fff;
  border: none;
  border-radius: 4px;
  cursor: pointer;
}

.logout-btn:hover {
  background-color: #d32f2f;
}

.page-container {
  padding: 20px;
  flex: 1;
}

/* 响应式：小屏幕下侧边栏隐藏，主内容区无左边距 */
@media (max-width: 768px) {
  .main-content {
    margin-left: 0;
  }
}
</style>