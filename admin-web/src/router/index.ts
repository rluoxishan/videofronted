import { createRouter, createWebHistory, type RouteRecordRaw } from 'vue-router';
// 布局组件
import MainLayout from '../layouts/MainLayout.vue';
// 页面组件
import Login from '../views/Login.vue';
import Dashboard from '../views/Dashboard.vue'; // 数据概览
import UserManagement from '../views/UserManagement.vue';
import ContentManagement from '../views/ContentManagement.vue'
import Profile from '../views/Profile.vue';
import UserHome from '../views/UserHome.vue'; // 无权限提示页
import NotFound from '../views/NotFound.vue';

// 1. 类型定义：明确路由类型（增强 TS 类型提示）
const routes: RouteRecordRaw[] = [
  // 登录页：无需登录
  {
    path: '/login',
    name: 'Login',
    component: Login,
    meta: { 
      requiresAuth: false,
      title: '登录' // 新增：页面标题（可用于全局设置标题）
    },
    // 新增：已登录用户访问登录页时，直接重定向（避免重复登录）
    beforeEnter: (to, from, next) => {
      const isLogin = localStorage.getItem('token') !== null;
      if (isLogin) {
        const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
        next(userInfo.userType === 'admin' ? '/data-overview' : '/user-home');
      } else {
        next();
      }
    }
  },

  // 普通用户无权限页：无需登录校验，但已登录普通用户专用
  {
    path: '/user-home',
    name: 'UserHome',
    component: UserHome,
    meta: { 
      requiresAuth: false,
      title: '无权限访问'
    }
  },

  // 管理员后台布局：需要登录 + 管理员权限
  {
    path: '/',
    component: MainLayout,
    meta: { 
      requiresAuth: true,
      requiresAdmin: true,
      title: '管理后台'
    },
    redirect: '/data-overview', // 默认跳转到数据概览
    children: [
      { 
        path: 'data-overview', 
        name: 'DataOverview', 
        component: Dashboard,
        meta: { title: '数据概览' }
      },
      { 
        path: 'user-management', 
        name: 'UserManagement', 
        component: UserManagement,
        meta: { title: '用户管理' }
      },
      { 
        path: 'content-management', 
        name: 'ContentManagement', 
        component: ContentManagement, // ✅ 已指向修正后的文件夹路径
        meta: { title: '内容管理' }
      },
      { 
        path: 'profile', 
        name: 'Profile', 
        component: Profile,
        meta: { title: '个人中心' }
      },
    ]
  },

  // 404 页面：匹配所有未定义的路由
  { 
    path: '/:pathMatch(.*)*', 
    component: NotFound,
    meta: { 
      requiresAuth: false,
      title: '页面不存在'
    }
  }
];

// 2. 创建路由实例：配置滚动行为（优化体验）
const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL), // 新增：适配部署基础路径
  routes,
  // 新增：路由切换时滚动到顶部（优化体验）
  scrollBehavior: (to, from, savedPosition) => {
    return savedPosition || { top: 0 };
  }
});

// 3. 全局路由守卫：权限校验（优化逻辑，增强健壮性）
router.beforeEach((to, from, next) => {
  // 安全解析 localStorage 数据（避免 JSON 解析错误）
  let isLogin = false;
  let userInfo = { userType: '' };
  try {
    isLogin = localStorage.getItem('token') !== null;
    userInfo = JSON.parse(localStorage.getItem('userInfo') || '{"userType":""}');
  } catch (e) {
    // 解析失败：清空无效数据，强制登出
    localStorage.removeItem('token');
    localStorage.removeItem('userInfo');
    isLogin = false;
    userInfo = { userType: '' };
  }
  const isAdmin = userInfo.userType === 'admin';

  // 3.1 无需登录的页面：直接放行（除了需要特殊处理的登录页/无权限页）
  if (!to.meta.requiresAuth) {
    // 普通用户访问管理员页面会被守卫拦截到 /user-home，这里放行即可
    next();
    return;
  }

  // 3.2 需要登录的页面（管理员后台）
  if (to.meta.requiresAuth) {
    // 未登录：跳登录页，并记录目标路径（登录后可跳转回原页面）
    if (!isLogin) {
      next({ path: '/login', query: { redirect: to.fullPath } });
    } else {
      // 已登录但非管理员：跳无权限页
      if (to.meta.requiresAdmin && !isAdmin) {
        next('/user-home');
      } else {
        // 管理员：正常放行
        next();
      }
    }
  }
});

// 4. 新增：全局后置守卫（设置页面标题）
router.afterEach((to) => {
  document.title = to.meta.title ? `${to.meta.title} - 管理系统` : '管理系统';
});

export default router;