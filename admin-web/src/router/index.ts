import { createRouter, createWebHistory } from 'vue-router';
import MainLayout from '../layouts/MainLayout.vue';
import Login from '../views/Login.vue';
import Dashboard from '../views/Dashboard.vue'; // 数据概览
import UserManagement from '../views/UserManagement.vue';
import ContentManagement from '../views/ContentManagement.vue';
import Profile from '../views/Profile.vue';
import NotFound from '../views/NotFound.vue';

const routes = [
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresAuth: false }
  },
  {
    path: '/',
    component: MainLayout,
    meta: { requiresAuth: true },
    redirect: '/data-overview', // 默认跳转到数据概览
    children: [
      { path: 'data-overview', name: 'DataOverview', component: Dashboard },
      { path: 'user-management', name: 'UserManagement', component: UserManagement },
      { path: 'content-management', name: 'ContentManagement', component: ContentManagement },
      { path: 'profile', name: 'Profile', component: Profile },
      // 移除系统设置路由
    ]
  },
  { path: '/:pathMatch(.*)*', component: NotFound }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 路由守卫
router.beforeEach((to, from, next) => {
  const isLogin = localStorage.getItem('token') !== null;
  if (to.meta.requiresAuth === false) {
    isLogin ? next('/data-overview') : next();
  } else {
    isLogin ? next() : next('/login');
  }
});

export default router;