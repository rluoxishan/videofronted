# videofronted — 视频内容平台全栈前端系统

一个基于 **Vue 3** 的前端 Monorepo 项目，包含 **管理员后台管理系统**（Web 端）与 **微信小程序**（移动端）两大子项目，为视频/内容社交平台提供完整的前端解决方案。

> 🎯 后端接口项目对应地址：[rluoxishan/VideoBackend](https://github.com/rluoxishan/VideoBackend)

---

## 📁 项目结构

```
admin-system/
├── admin-web/                # 管理员后台 Web 应用 (Vue 3 + Vite)
│   ├── src/
│   │   ├── components/       # 公共组件 (Header, Sidebar, Pagination, DeleteModal)
│   │   ├── composables/      # 组合式 API (useContentApi)
│   │   ├── layouts/          # 布局组件 (MainLayout, EmptyLayout)
│   │   ├── router/           # 路由配置 (含权限守卫)
│   │   ├── store/            # Pinia 状态管理
│   │   ├── styles/           # 全局样式
│   │   ├── types/            # TypeScript 类型定义
│   │   ├── utils/            # 工具函数 (Axios 请求封装)
│   │   └── views/            # 页面视图
│   │       ├── Dashboard.vue           # 数据概览
│   │       ├── Login.vue              # 管理员登录
│   │       ├── UserManagement.vue     # 用户管理
│   │       ├── ContentManagement.vue  # 内容管理（作品审核）
│   │       ├── Profile.vue            # 个人中心
│   │       ├── UserHome.vue           # 无权限提示页
│   │       └── NotFound.vue           # 404 页面
│   ├── .env.development       # 开发环境变量
│   ├── vite.config.ts         # Vite 配置（含代理）
│   └── package.json
│
├── miniprogram/              # 微信小程序 (uni-app + Vue 3)
│   ├── pages/                # 小程序页面
│   │   ├── index/            # 首页
│   │   ├── User/             # 用户主页
│   │   ├── UserInfo/         # 用户信息
│   │   ├── UserRegistration/ # 用户注册
│   │   ├── UserWork/         # 用户作品
│   │   ├── Work/             # 作品详情
│   │   ├── SearchIndex/      # 搜索页
│   │   ├── OtherIndex/       # 其他用户主页
│   │   └── ...
│   ├── components/           # 小程序组件
│   ├── stores/               # 状态管理
│   ├── utils/                # 工具函数
│   ├── static/               # 静态资源
│   ├── uni_modules/          # uni-app 模块
│   ├── App.vue               # 应用入口
│   ├── manifest.json         # 应用配置
│   └── pages.json            # 页面路由配置
│
├── package.json              # 根工作空间配置 (npm workspaces)
├── eslint.config.ts          # ESLint 配置
└── .prettierrc.json          # Prettier 格式化配置
```

---

## 🛠️ 技术栈

### 管理员后台 (`admin-web`)

| 技术 | 版本 | 用途 |
|------|------|------|
| **Vue 3** | ^3.5 | 前端框架 (Composition API) |
| **TypeScript** | ~5.9 | 类型安全 |
| **Vite** | ^7.1 | 构建工具 |
| **Element Plus** | ^2.11 | UI 组件库 |
| **Vue Router** | ^4.6 | 路由管理 |
| **Pinia** | ^3.0 | 状态管理 |
| **Axios** | ^1.13 | HTTP 请求 |
| **ECharts** | — | 数据可视化图表 |
| **Chart.js** | ^4.5 | 图表库（辅助） |
| **CryptoJS** | ^4.2 | 数据加密 |
| **FontAwesome** | ^7.1 | 图标库 |

### 微信小程序 (`miniprogram`)

| 技术 | 版本 | 用途 |
|------|------|------|
| **uni-app** | — | 跨端开发框架 |
| **Vue 3** | — | 前端框架 |
| **微信小程序原生** | — | 目标平台 |

---

## 🚀 快速开始

### 环境要求

- **Node.js**: `^20.19.0` 或 `>=22.12.0`
- **npm**: `>=9.0.0`
- **微信开发者工具**: 用于小程序开发调试

### 1. 克隆项目

```bash
git clone https://github.com/rluoxishan/videofronted.git
cd videofronted
```

### 2. 安装依赖

```bash
# 在根目录安装所有工作空间的依赖
npm install
```

### 3. 启动管理后台开发服务器

```bash
# 方式一：使用根工作空间脚本
npm run dev:admin

# 方式二：进入 admin-web 目录启动
cd admin-web
npm run dev
```

浏览器自动打开 `http://localhost:5173`，默认进入登录页面。

### 4. 启动微信小程序开发

```bash
# 使用根工作空间脚本
npm run dev:mini
```

使用微信开发者工具导入 `miniprogram/` 目录即可预览。

### 5. 构建管理后台

```bash
npm run build:admin
```

构建产物位于 `admin-web/dist/`。

---

## ⚙️ 后端接口配置

### 管理后台代理配置

开发环境通过 Vite 代理转发 API 请求，配置见 [vite.config.ts](admin-web/vite.config.ts)：

```typescript
proxy: {
  '/login':    { target: 'http://localhost:8080', changeOrigin: true },
  '/admin':    { target: 'http://localhost:8080', changeOrigin: true },
  '/personal': { target: 'http://localhost:8080', changeOrigin: true }
}
```

默认后端服务地址为 `http://localhost:8080`，可根据实际部署修改。

### 小程序接口配置

小程序基础 URL 在 [App.vue](miniprogram/App.vue) 中配置：

```javascript
uni.$baseURL = 'http://localhost:8080';
```

---

## 📋 功能模块详解

### 🔐 管理员登录

- 手机号 + 密码登录
- 登录态 Token 存储（localStorage）
- 路由守卫：未登录自动跳转登录页
- 权限分级：管理员 / 普通用户

### 📊 数据概览（Dashboard）

- **核心指标卡片**：总用户数、活跃创作者数、总发布作品数、人均发布作品数、最高使用标签
- **热门标签排行**：条形图展示标签使用次数 Top 10
- **用户作品分布**：饼图展示各作品数量区间的用户占比
- 数据来源：`/admin/tags/top`、`/admin/userwork/statistics`

### 👥 用户管理

- 多条件筛选：昵称搜索、性别筛选、状态筛选、角色筛选
- 用户列表展示（头像、昵称、性别、状态、角色、注册时间）
- 支持分页

### 📝 内容管理（作品审核）

- **高级搜索**：发布时间范围、作品状态、标签（并集搜索）、点赞/评论/浏览数范围
- **作品列表**：缩略图/视频封面展示、内容预览、作者信息、状态标签
- **作品详情弹窗**：
  - 媒体预览（图片网格 / 视频播放）
  - 作品信息（ID、作者、发布时间、标签）
  - 互动数据统计（点赞、评论、浏览、收藏数）
- **作品状态管理**：
  - 下架：需填写下架原因
  - 恢复正常：系统自动填写理由
- **加载更多**：游标分页，逐步加载数据

### 👤 个人中心

- 管理员个人信息展示
- 密码修改功能
- 账号注销

---

## 🔒 路由权限设计

| 路由 | 权限要求 | 说明 |
|------|---------|------|
| `/login` | 无 | 已登录自动跳转对应页面 |
| `/user-home` | 无 | 普通用户无权限提示页 |
| `/data-overview` | 管理员 | 数据概览 |
| `/user-management` | 管理员 | 用户管理 |
| `/content-management` | 管理员 | 内容管理 |
| `/profile` | 管理员 | 个人中心 |
| `/:pathMatch(.*)*` | 无 | 404 页面 |

路由守卫逻辑：
1. 未登录用户访问管理员页面 → 跳转登录页（带 redirect 参数）
2. 已登录普通用户访问管理员页面 → 跳转 `/user-home`
3. 已登录管理员访问登录页 → 自动跳转数据概览

---

## 🧩 微信小程序页面

| 页面路径 | 功能描述 |
|---------|---------|
| `pages/index/index` | 首页（自定义导航栏） |
| `pages/User/User` | 用户个人主页 |
| `pages/UserInfo/UserInfo` | 用户信息详情 |
| `pages/UserRegistration/UserRegistration` | 用户注册 |
| `pages/FirstUserInformation/FirstUserInformation` | 首次填写用户信息 |
| `pages/ChangeUserInformation/ChangeUserInformation` | 修改用户信息 |
| `pages/Work/Work` | 作品详情页 |
| `pages/UserWork/UserWork` | 用户作品列表 |
| `pages/SearchIndex/SearchIndex` | 搜索页面 |
| `pages/OtherIndex/OtherIndex` | 其他用户主页 |
| `pages/test/test` | 测试页面 |

小程序 AppID：`wx76b77ce37c1239f2`

---

## 📝 开发命令速查

```bash
# === 根目录命令 ===
npm run dev:admin      # 启动管理后台开发服务器
npm run dev:mini       # 启动小程序开发
npm run build:admin    # 构建管理后台
npm run lint           # 代码检查

# === admin-web 目录命令 ===
npm run dev            # 启动开发服务器
npm run build          # 类型检查 + 构建
npm run preview        # 预览构建产物
npm run lint           # ESLint 检查
npm run format         # Prettier 格式化

# === 小程序构建输出路径 ===
# miniprogram/unpackage/dist/build/mp-weixin
```

---

## 🌐 浏览器支持

- Chromium-based 浏览器（Chrome、Edge、Brave 等）
- Firefox
- 推荐安装 [Vue.js devtools](https://chromewebstore.google.com/detail/vuejs-devtools/nhdogjmejiglipccpnnnanhbledajbpd) 浏览器扩展

---

## 📦 项目依赖概览

### 根工作空间

| 依赖 | 用途 |
|------|------|
| `@dcloudio/uni-ui` | uni-app UI 组件库 |
| `crypto-js` | 加密工具 |
| `pinia` | 状态管理 |
| `eslint` / `prettier` | 代码规范 |

### admin-web 核心依赖

| 依赖 | 用途 |
|------|------|
| `vue` + `vue-router` | 核心框架 |
| `element-plus` | UI 组件库 |
| `axios` | HTTP 客户端 |
| `chart.js` | 图表渲染 |
| `@fortawesome/fontawesome-free` | 图标 |

---

## 👨‍💻 开发团队

- 后端项目：[rluoxishan/VideoBackend](https://github.com/rluoxishan/VideoBackend)
- 技术栈：Vue 3 + uni-app + Element Plus + ECharts + Pinia

---

## 📄 License

本项目仅用于学习与课程设计目的。
