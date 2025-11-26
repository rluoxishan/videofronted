<template>
  <div class="sidebar" :class="{ collapsed: isCollapsed }">
    <div class="sidebar-title" v-if="!isCollapsed">管理系统</div>
    <div class="sidebar-menu">
      <!-- 正确：注释在标签外部 -->
      <router-link 
        v-for="item in menuList" 
        :key="item.path"
        :to="item.path"
        class="menu-link"
        :class="{ active: $route.path === item.path }"
        @click="handleMenuClick" 
      >
        <i :class="`fa ${item.icon}`" class="menu-icon"></i>
        <span class="menu-text" v-if="!isCollapsed">{{ item.name }}</span>
      </router-link>
    </div>
    <button class="collapse-btn" @click="toggleCollapse">
      <i :class="isCollapsed ? 'fa fa-angle-right' : 'fa fa-angle-left'"></i>
    </button>
  </div>
</template>

<script setup lang="ts">
import { ref, defineEmits } from 'vue';

// 定义事件，向父组件（MainLayout）传递折叠状态
const emit = defineEmits(['collapse']);

const isCollapsed = ref(false);

// 切换折叠状态，并传递给父组件
const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
  emit('collapse', isCollapsed.value); // 传递状态
};

// 小屏幕下，点击菜单后自动折叠侧边栏
const handleMenuClick = () => {
  if (window.innerWidth < 768) {
    isCollapsed.value = true;
    emit('collapse', true);
  }
};

// 菜单列表（路径必须与路由配置的二级路由一致）
const menuList = ref([
  { path: '/dashboard', name: '数据概览', icon: 'fa-tachometer' },
  { path: '/user-management', name: '用户管理', icon: 'fa-user' },
  { path: '/content-management', name: '内容管理', icon: 'fa-file-text' },
  { path: '/settings', name: '系统设置', icon: 'fa-cog' },
  { path: '/profile', name: '个人中心', icon: 'fa-user-circle' }
]);
</script>

<style scoped>
/* 侧边栏样式（保持不变，确保固定在左侧） */
.sidebar {
  width: 220px;
  height: 100vh;
  background-color: #fff;
  border-right: 1px solid #e5e7eb;
  position: fixed;
  top: 0;
  left: 0;
  bottom: 0;
  z-index: 100;
  transition: width 0.3s ease;
  display: flex;
  flex-direction: column;
  padding-top: 20px;
}

.sidebar.collapsed {
  width: 60px;
}

.sidebar-title {
  text-align: center;
  font-size: 18px;
  font-weight: 600;
  color: #165dff;
  margin-bottom: 30px;
}

.sidebar-menu {
  flex: 1;
  overflow-y: auto;
}

.menu-link {
  display: flex;
  align-items: center;
  padding: 12px 20px;
  color: #4b5563;
  text-decoration: none;
  transition: all 0.2s;
  border-left: 3px solid transparent;
}

.menu-link.active {
  background-color: rgba(22, 93, 255, 0.05);
  color: #165dff;
  border-left-color: #165dff;
}

.menu-link:hover:not(.active) {
  background-color: #f3f4f6;
  color: #165dff;
}

.menu-icon {
  font-size: 18px;
  margin-right: 12px;
  width: 20px;
  text-align: center;
}

.collapse-btn {
  position: absolute;
  bottom: 20px;
  left: 50%;
  transform: translateX(-50%);
  width: 36px;
  height: 36px;
  border-radius: 50%;
  background: #fff;
  border: 1px solid #e5e7eb;
  color: #4b5563;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  box-shadow: 0 2px 8px rgba(0,0,0,0.08);
}

.collapse-btn:hover {
  background: #165dff;
  color: #fff;
  border-color: #165dff;
}
</style>