import { createRouter, createWebHistory } from 'vue-router';
import MainLayout from '../layouts/MainLayout.vue';
import Login from '../views/Login.vue';
import Dashboard from '../views/Dashboard.vue'; // 数据概览
import UserManagement from '../views/UserManagement.vue';
import ContentManagement from '../views/ContentManagement.vue';
import Profile from '../views/Profile.vue';
import NotFound from '../views/NotFound.vue';
// 1. 引入无权限提示页
import UserHome from '../views/UserHome.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresAuth: false }
  },
  // 2. 添加无权限提示页路由（无需登录校验，普通用户专用）
  {
    path: '/user-home',
    name: 'UserHome',
    component: UserHome,
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: MainLayout,
    meta: { 
      requiresAuth: true,
      requiresAdmin: true // 3. 新增：该布局下的所有页面需要管理员权限
    },
    redirect: '/data-overview', // 默认跳转到数据概览
    children: [
      { path: 'data-overview', name: 'DataOverview', component: Dashboard },
      { path: 'user-management', name: 'UserManagement', component: UserManagement },
      { path: 'content-management', name: 'ContentManagement', component: ContentManagement },
      { path: 'profile', name: 'Profile', component: Profile },
    ]
  },
  { path: '/:pathMatch(.*)*', component: NotFound }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 路由守卫：强化权限校验（登录状态 + 管理员身份）
router.beforeEach((to, from, next) => {
  const isLogin = localStorage.getItem('token') !== null;
  // 获取用户真实身份（从localStorage解析）
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
  const isAdmin = userInfo.userType === 'admin';

  // 1. 处理登录页逻辑
  if (to.path === '/login') {
    if (isLogin) {
      // 已登录：根据身份跳转（管理员→后台，普通用户→无权限页）
      isAdmin ? next('/data-overview') : next('/user-home');
    } else {
      next(); // 未登录→放行登录页
    }
    return;
  }

  // 2. 处理无权限提示页（user-home）
  if (to.path === '/user-home') {
    // 已登录的普通用户→放行；管理员→跳后台；未登录→跳登录页
    if (isLogin) {
      isAdmin ? next('/data-overview') : next();
    } else {
      next('/login');
    }
    return;
  }

  // 3. 处理需要登录的页面
  if (to.meta.requiresAuth) {
    // 未登录→跳登录页
    if (!isLogin) {
      next('/login');
    } else {
      // 已登录：校验管理员权限
      if (to.meta.requiresAdmin && !isAdmin) {
        // 普通用户访问管理员页面→跳无权限页
        next('/user-home');
      } else {
        // 管理员→正常放行
        next();
      }
    }
  } else {
    // 其他无需登录的页面→直接放行
    next();
  }
});

export default router;