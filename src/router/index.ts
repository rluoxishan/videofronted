import { createRouter, createWebHistory } from 'vue-router';
import { useUserStore } from '../store/user'; // 导入Pinia的userStore
import Login from '../views/Login.vue';
import MainLayout from '../layouts/MainLayout.vue'; // 主布局
// 导入登录后需要的页面
import Dashboard from '../views/Dashboard.vue';
import UserManagement from '../views/UserManagement.vue';
import ContentManagement from '../views/ContentManagement.vue';
import Settings from '../views/Settings.vue';
import Profile from '../views/Profile.vue';

const routes = [
  // 1. 登录页（一级路由，无布局）
   {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { requiresAuth: false }
  },
  // 主布局（一级路由，嵌套其他页面）
  {
    path: '/',
    component: MainLayout,
    meta: { requiresAuth: true },
    redirect: '/dashboard',
    children: [
  { path: 'dashboard', name: 'Dashboard', component: Dashboard },
  { path: 'user-management', name: 'UserManagement', component: UserManagement },
   { path: 'content-management', name: 'ContentManagement', component: ContentManagement },
    { path: 'settings', name: 'Settings', component: Settings },
    { path: 'profile', name: 'Profile', component: Profile },
    // 在children数组中添加

   
 
]
  },
  // 404页面（可选）
  { path: '/:pathMatch(.*)*', redirect: '/dashboard' }
];

const router = createRouter({
  history: createWebHistory(),
  routes
});

// 只保留一个导航守卫
router.beforeEach((to, from, next) => {
  const userStore = useUserStore();
  const isLogin = userStore.isLogin;

  // 核心逻辑：明确区分登录页和需要授权的页面
  if (to.path === '/login') {
    // 访问登录页：已登录→跳主面板，未登录→放行
    isLogin ? next('/dashboard') : next();
  } else {
    // 访问其他页面：已登录→放行，未登录→跳登录页
    isLogin ? next() : next('/login');
  }
});

export default router;