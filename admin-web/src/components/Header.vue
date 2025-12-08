<template>
  <header class="bg-white h-16 border-b border-light-2 flex items-center justify-between px-6 z-10">
    <!-- 左侧：面包屑导航 + 侧边栏切换 -->
    <div class="flex items-center">
      <button id="sidebar-toggle" class="mr-4 text-dark-2 hover:text-primary btn-transition lg:hidden">
        <i class="fa fa-bars text-xl"></i>
      </button>
      <nav class="flex items-center text-sm" id="breadcrumb">
        <a href="#" class="text-dark-2 hover:text-primary">首页</a>
        <i class="fa fa-angle-right mx-2 text-dark-2 text-xs"></i>
        <span class="text-primary">{{ currentPageName }}</span>
      </nav>
    </div>
    
    <!-- 右侧：用户信息和功能按钮 -->
    <div class="flex items-center space-x-4">
      <button class="text-dark-2 hover:text-primary btn-transition relative">
        <i class="fa fa-bell text-lg"></i>
        <span class="absolute top-0 right-0 w-2 h-2 bg-danger rounded-full"></span>
      </button>
      
      <div class="flex items-center cursor-pointer group relative" @click="showUserMenu = !showUserMenu">
        <img 
          :src="userStore.userInfo.avatar || 'https://picsum.photos/id/1005/200/200'" 
          alt="用户头像" 
          class="w-8 h-8 rounded-full object-cover border border-light-2"
        >
        <span class="ml-2 text-sm font-medium hidden md:inline-block">{{ userStore.userInfo.username || '管理员' }}</span>
        <i class="fa fa-angle-down ml-1 text-dark-2 group-hover:text-primary btn-transition"></i>
        
        <!-- 用户下拉菜单 -->
        <div v-if="showUserMenu" class="absolute right-0 top-full mt-2 w-48 bg-white rounded-lg shadow-lg border border-light-2 py-2 z-50">
          <router-link to="/profile" class="block px-4 py-2 text-sm text-dark hover:bg-light-1">
            <i class="fa fa-user mr-2"></i>个人中心
          </router-link>
          <button class="block w-full text-left px-4 py-2 text-sm text-dark hover:bg-light-1" @click="handleLogout">
            <i class="fa fa-sign-out mr-2"></i>退出登录
          </button>
        </div>
      </div>
    </div>
  </header>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { useUserStore } from '../store/user';
import { ElMessage } from 'element-plus';

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const showUserMenu = ref(false);

// 根据当前路由获取页面名称
const currentPageName = computed(() => {
  const routeNameMap: Record<string, string> = {
    '/dashboard': '数据概览',
    '/user-management': '用户管理',
    '/content-management': '内容管理',
    '/settings': '系统设置',
    '/profile': '个人中心'
  };
  return routeNameMap[route.path] || '首页';
});

// 点击空白处关闭下拉菜单
document.addEventListener('click', (e) => {
  const userMenu = document.querySelector('.group');
  if (userMenu && !userMenu.contains(e.target as Node)) {
    showUserMenu.value = false;
  }
});

// 退出登录
const handleLogout = () => {
  userStore.logout();
  router.push('/login');  // 确保这里是/login
  ElMessage.success('退出登录成功');
  showUserMenu.value = false;
};

// 移动端侧边栏切换
const handleSidebarToggle = () => {
  const sidebar = document.getElementById('sidebar');
  if (sidebar) {
    sidebar.classList.toggle('-translate-x-full');
  }
};
</script>

<!-- src/components/Header.vue （修改style部分） -->
<style scoped>
.header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 0 20px;
  height: 60px;
  background-color: var(--white);
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.08);
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 100;
}

.logo {
  display: flex;
  align-items: center;
  cursor: pointer;
}

.logo-img {
  width: 36px;
  height: 36px;
  margin-right: 10px;
}

.logo-text {
  font-size: 18px;
  font-weight: 600;
  color: var(--primary);
}

.header-right {
  display: flex;
  align-items: center;
  gap: 20px;
}

.notify-icon, .user-icon {
  font-size: 20px;
  color: var(--dark-2);
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  position: relative;
}

.notify-icon:hover, .user-icon:hover {
  color: var(--primary);
}

.notify-badge {
  position: absolute;
  top: -5px;
  right: -5px;
  width: 18px;
  height: 18px;
  border-radius: 50%;
  background-color: var(--danger);
  color: var(--white);
  font-size: 12px;
  display: flex;
  align-items: center;
  justify-content: center;
}

.user-dropdown {
  position: relative;
}

.user-avatar {
  width: 36px;
  height: 36px;
  border-radius: 50%;
  object-fit: cover;
  cursor: pointer;
  border: 2px solid transparent;
  transition: all 0.2s ease-in-out;
}

.user-avatar:hover {
  border-color: var(--primary);
}

.dropdown-menu {
  position: absolute;
  top: 46px;
  right: 0;
  width: 160px;
  background-color: var(--white);
  border-radius: 8px;
  box-shadow: 0 4px 16px rgba(0, 0, 0, 0.1);
  padding: 10px 0;
  z-index: 1000;
  display: none;
}

.dropdown-menu.show {
  display: block;
}

.dropdown-item {
  padding: 8px 20px;
  font-size: 14px;
  color: var(--dark-2);
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  display: flex;
  align-items: center;
  gap: 8px;
}

.dropdown-item:hover {
  background-color: rgba(22, 93, 255, 0.05);
  color: var(--primary);
}

.dropdown-divider {
  height: 1px;
  background-color: var(--light-2);
  margin: 8px 0;
}

/* 移除所有@apply相关代码，替换为上面的原生CSS */
</style>