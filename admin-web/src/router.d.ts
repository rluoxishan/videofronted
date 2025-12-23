// src/router.d.ts
import 'vue-router';

declare module 'vue-router' {
  interface RouteMeta {
    // 声明requiresAuth为可选的boolean类型
    requiresAuth?: boolean;
    // 可以添加其他可能用到的元信息
    title?: string;
    icon?: string;
  }
}