// src/main.ts
import { createApp } from 'vue';
import App from './App.vue';
import router from './router'; // 确保路由配置正确导出
import ElementPlus from 'element-plus';
import 'element-plus/dist/index.css';
import * as ElementPlusIconsVue from '@element-plus/icons-vue';

const app = createApp(App);

// 注册图标
for (const [key, component] of Object.entries(ElementPlusIconsVue)) {
  app.component(key, component);
}

// 修复路由使用方式（确保router是正确创建的路由实例）
app.use(router as any); // 临时解决类型不匹配问题
// 或检查 router/index.ts 中是否正确导出路由实例

app.use(ElementPlus);
app.mount('#app');