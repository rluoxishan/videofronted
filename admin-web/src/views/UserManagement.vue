<template>
  <section id="user-management" class="fade-in">
    <!-- 顶部标题 - 统一作品管理页面风格 -->
    <div class="mb-6">
      <h2 class="text-[clamp(1.5rem,3vw,2rem)] font-bold text-dark">用户管理</h2>
      <p class="text-dark-2 mt-1">查询、管理系统所有用户信息</p>
    </div>

    <!-- 搜索和筛选 - 统一卡片样式 -->
    <div class="bg-white rounded-lg p-4 mb-6 card-shadow">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <!-- 筛选条件区域 - 优化布局 -->
        <div class="flex flex-col sm:flex-row gap-4 flex-wrap">
          <!-- 第一行：三个条件 -->
          <div class="relative filter-item">
            <input
              type="text"
              placeholder="搜索昵称"
              class="pl-10 pr-4 py-2 border border-light-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary w-full sm:w-64"
              v-model="filters.nickname"
            />
            <i class="fa fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-dark-2"></i>
          </div>

          <div class="filter-item">
            <select
              v-model="filters.gender"
              class="border border-light-2 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white w-full sm:w-64"
            >
              <option value="">所有性别</option>
              <option value="male">男</option>
              <option value="female">女</option>
              <option value="unknown">未知</option>
            </select>
          </div>

          <div class="filter-item">
            <select
              v-model="filters.status"
              class="border border-light-2 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white w-full sm:w-64"
            >
              <option value="">所有状态</option>
              <option value="active">正常</option>
              <option value="banned">禁用</option>
            </select>
          </div>

          <!-- 第二行：3个条件 -->
          <div class="filter-item">
            <select
              v-model="filters.role"
              class="border border-light-2 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white w-full sm:w-64"
            >
              <option value="">所有角色</option>
              <option value="admin">管理员</option>
              <option value="user">普通用户</option>
            </select>
          </div>

          <div class="filter-item">
            <select
              v-model="filters.fansRange"
              class="border border-light-2 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white w-full sm:w-64"
            >
              <option value="">所有粉丝数</option>
              <option value="0-100">粉丝数：0-100</option>
              <option value="101-500">粉丝数：101-500</option>
              <option value="501-1000">粉丝数：501-1000</option>
              <option value="1001+">粉丝数：1001+</option>
            </select>
          </div>

          <div class="filter-item">
            <select
              v-model="filters.worksRange"
              class="border border-light-2 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white w-full sm:w-64"
            >
              <option value="">所有作品数</option>
              <option value="0-10">作品数：0-10</option>
              <option value="11-50">作品数：11-50</option>
              <option value="51+">作品数：51+</option>
            </select>
          </div>
        </div>

        <div class="flex gap-3">
          <button
            class="px-4 py-2 border border-light-2 rounded-lg text-dark-2 hover:bg-light-1 btn-transition"
            @click="handleFilter"
          >
            <i class="fa fa-filter mr-1"></i> 筛选
          </button>
          <button
            class="px-4 py-2 border border-light-2 rounded-lg text-dark-2 hover:bg-light-1 btn-transition"
            @click="resetFilter"
          >
            <i class="fa fa-refresh mr-1"></i> 重置
          </button>
        </div>
      </div>
    </div>

    <!-- 用户列表 - 统一作品管理页面表格样式 -->
    <div class="bg-white rounded-lg card-shadow overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full">
          <thead>
            <tr class="bg-light-1">
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider w-12">
                <input type="checkbox" class="rounded text-primary focus:ring-primary" />
              </th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">用户信息</th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">基本资料</th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">数据统计</th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">账号状态</th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">操作</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-light-2">
            <tr
              v-for="u in userList"
              :key="u.id"
              class="table-hover-row transition-colors"
            >
              <td class="py-3 px-4">
                <input type="checkbox" class="rounded text-primary focus:ring-primary" />
              </td>
              <td class="py-3 px-4">
                <div class="flex items-center">
                  <img :src="u.avatar || defaultAvatar" alt="avatar" class="w-10 h-10 rounded mr-3 object-cover" />
                  <div>
                    <p class="font-medium text-dark">{{ u.nickname }}</p>
                    <p class="text-xs text-dark-2">#{{ u.id }}</p>
                  </div>
                </div>
              </td>
              <td class="py-3 px-4 text-sm">
                <p>电话: {{ u.phone || '-' }}</p>
                <p>性别: {{ genderText[u.gender || 'unknown'] }}</p>
                <p>注册时间: {{ formatDate(u.createTime) }}</p>
              </td>
              <td class="py-3 px-4 text-sm text-dark-2">
                <p>粉丝数: {{ u.fansCount }}</p>
                <p>作品数: {{ u.worksCount }}</p>
                <p>活跃时间: {{ u.lastActiveTime ? formatDate(u.lastActiveTime) : '从未活跃' }}</p>
              </td>
              <td class="py-3 px-4">
                <span
                  class="px-2 py-1 text-xs rounded-full"
                  :class="statusBadge[u.status]"
                >
                  {{ statusText[u.status] }}
                </span>
                <p class="text-xs text-dark-2 mt-1">{{ roleText[u.role] }}</p>
              </td>
              <td class="py-3 px-4">
                <div class="flex space-x-2">
                  <button
                    class="text-primary hover:text-secondary btn-transition"
                    title="查看详情"
                    @click="viewDetail(u)"
                  >
                    <i class="fa fa-eye"></i>
                  </button>
                  <button
                    class="text-warning hover:text-warning/80 btn-transition"
                    title="编辑用户"
                    @click="openEditDialog(u)"
                  >
                    <i class="fa fa-pencil"></i>
                  </button>
                  <button
                    class="text-danger hover:text-danger/80 btn-transition"
                    title="删除用户"
                    @click="deleteUser(u)"
                  >
                    <i class="fa fa-trash"></i>
                  </button>
                  <button
                    :class="['btn-transition', u.status === 'banned' ? 'text-success hover:text-success/80' : 'text-warning hover:text-warning/80']"
                    title="更改状态"
                    @click="toggleStatus(u)"
                  >
                    <i :class="u.status === 'banned' ? 'fa fa-check-circle' : 'fa fa-ban'"></i>
                    <span class="ml-1 text-xs">{{ u.status === 'banned' ? '启用' : '禁用' }}</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页 - 统一作品管理页面分页样式 -->
      <div class="px-6 py-4 border-t border-light-2 flex items-center justify-between">
        <div class="text-sm text-dark-2">显示 1 到 {{ userList.length }} 条，共 {{ total }} 条</div>
        <div class="flex space-x-1">
          <button
            class="w-9 h-9 flex items-center justify-center rounded border border-light-2 text-dark hover:border-primary hover:text-primary transition"
            :disabled="currentPage === 1"
            @click="goPage(currentPage - 1)"
          >
            <i class="fa fa-angle-left"></i>
          </button>
          <button
            v-for="p in pages"
            :key="p"
            class="w-9 h-9 flex items-center justify-center rounded border border-light-2 text-dark hover:border-primary hover:text-primary transition"
            :class="{ 'bg-primary text-white': p === currentPage }"
            @click="goPage(p)"
          >
            {{ p }}
          </button>
          <button
            class="w-9 h-9 flex items-center justify-center rounded border border-light-2 text-dark hover:border-primary hover:text-primary transition"
            :disabled="currentPage === pages.length"
            @click="goPage(currentPage + 1)"
          >
            <i class="fa fa-angle-right"></i>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
// 1. 手动引入 Element Plus 完整样式，解决图标样式缺失
import 'element-plus/dist/index.css';

/* ---------------- 用户类型定义 ---------------- */
interface UserItem {
  id: string;
  username: string;
  nickname: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'admin' | 'editor' | 'user' | 'guest';
  status: 'active' | 'normal' | 'inactive' | 'banned';
  gender?: 'male' | 'female' | 'unknown';
  createTime: string;
  lastActiveTime?: string;
  fansCount: number;
  worksCount: number;
  ip?: string;
}

/* ---------------- 筛选条件类型 ---------------- */
interface FilterParams {
  nickname: string;
  gender: '' | 'male' | 'female' | 'unknown';
  status: '' | 'active' | 'banned';
  role: '' | 'admin' | 'user';
  fansRange: '' | '0-100' | '101-500' | '51+' | '501-1000' | '1001+';
  worksRange: '' | '0-10' | '11-50' | '51+';
}

/* ---------------- 常量定义 - 统一色彩体系 ---------------- */
const defaultAvatar = 'https://via.placeholder.com/120/cccccc/666666?text=头像';
const statusText = { active: '正常', normal: '普通', inactive: '不活跃', banned: '禁用' };
const roleText = { admin: '管理员', editor: '编辑', user: '普通用户', guest: '访客' };
const genderText = { male: '男', female: '女', unknown: '未知' };
// 2. 统一状态徽章样式（与作品管理页面一致）
const statusBadge = {
  active: 'bg-success/10 text-success',
  normal: 'bg-warning/10 text-warning',
  inactive: 'bg-light-2 text-dark-2',
  banned: 'bg-danger/10 text-danger'
};

/* ---------------- 响应式数据 ---------------- */
const filters = ref<FilterParams>({
  nickname: '',
  gender: '',
  status: '',
  role: '',
  fansRange: '',
  worksRange: ''
});
const userList = ref<UserItem[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const pages = ref<number[]>([]);
const allUsers = ref<UserItem[]>([]); // 存储所有用户用于本地筛选

/* ---------------- 工具函数 ---------------- */
// 格式化日期
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  });
};

// 解析范围筛选条件
const parseRange = (range: string) => {
  if (!range) return { min: 0, max: Infinity };
  if (range.endsWith('+')) {
    return { min: parseInt(range), max: Infinity };
  }
  const [min, max] = range.split('-').map(Number);
  return { min, max };
};

/* ---------------- 数据处理 ---------------- */
// 生成模拟数据
const generateMockUsers = (count: number): UserItem[] => {
  return Array.from({ length: count }, (_, i) => ({
    id: `user-${i + 1}`,
    username: `user${i + 1}`,
    nickname: `用户${i + 1}`,
    email: `user${i + 1}@example.com`,
    phone: i % 5 !== 0 ? `138${Math.floor(Math.random() * 100000000)}` : undefined,
    avatar: i % 3 !== 0 ? `https://picsum.photos/id/${1012 + i}/200/200` : undefined,
    role: i % 10 === 0 ? 'admin' : 'user',
    status: i % 7 === 0 ? 'banned' : 'active',
    gender: ['male', 'female', 'unknown'][i % 3] as 'male' | 'female' | 'unknown',
    createTime: new Date(Date.now() - Math.floor(Math.random() * 90) * 24 * 60 * 60 * 1000).toISOString(),
    lastActiveTime: i % 5 !== 0 ? new Date(Date.now() - Math.floor(Math.random() * 7) * 24 * 60 * 60 * 1000).toISOString() : undefined,
    fansCount: Math.floor(Math.random() * 1500),
    worksCount: Math.floor(Math.random() * 100),
    ip: `192.168.1.${100 + i % 100}`
  }));
};

// 应用筛选条件
const applyFilters = () => {
  let filtered = [...allUsers.value];
  
  // 昵称筛选
  if (filters.value.nickname) {
    filtered = filtered.filter(u => 
      u.nickname.toLowerCase().includes(filters.value.nickname.toLowerCase())
    );
  }
  
  // 性别筛选
  if (filters.value.gender) {
    filtered = filtered.filter(u => u.gender === filters.value.gender);
  }
  
  // 状态筛选
  if (filters.value.status) {
    filtered = filtered.filter(u => u.status === filters.value.status);
  }
  
  // 角色筛选
  if (filters.value.role) {
    filtered = filtered.filter(u => u.role === filters.value.role);
  }
  
  // 粉丝数筛选
  if (filters.value.fansRange) {
    const { min, max } = parseRange(filters.value.fansRange);
    filtered = filtered.filter(u => u.fansCount >= min && u.fansCount <= max);
  }
  
  // 作品数筛选
  if (filters.value.worksRange) {
    const { min, max } = parseRange(filters.value.worksRange);
    filtered = filtered.filter(u => u.worksCount >= min && u.worksCount <= max);
  }
  
  // 分页处理
  total.value = filtered.length;
  const startIndex = (currentPage.value - 1) * pageSize.value;
  userList.value = filtered.slice(startIndex, startIndex + pageSize.value);
};

/* ---------------- 方法定义 ---------------- */
const fetchList = () => {
  // 模拟API请求
  allUsers.value = generateMockUsers(120);
  applyFilters();
  
  // 生成页码
  pages.value = [];
  const totalPages = Math.ceil(total.value / pageSize.value);
  const displayPages = Math.min(5, totalPages);
  for (let i = 1; i <= displayPages; i++) {
    pages.value.push(i);
  }
};

// 3. 统一提示样式 - 添加自定义类名
const handleFilter = () => {
  currentPage.value = 1;
  applyFilters();
  ElMessage({
    message: '筛选条件已应用',
    type: 'success',
    customClass: 'custom-el-message',
    duration: 2000
  });
};

const resetFilter = () => {
  filters.value = {
    nickname: '',
    gender: '',
    status: '',
    role: '',
    fansRange: '',
    worksRange: ''
  };
  currentPage.value = 1;
  applyFilters();
  ElMessage({
    message: '筛选条件已重置',
    type: 'info',
    customClass: 'custom-el-message',
    duration: 2000
  });
};

const goPage = (p: number) => {
  currentPage.value = p;
  applyFilters();
};

const viewDetail = (u: UserItem) => {
  ElMessage({
    message: `查看 ${u.nickname} 的详情`,
    type: 'info',
    customClass: 'custom-el-message',
    duration: 2000
  });
};

const openEditDialog = (u: UserItem) => {
  ElMessage({
    message: `编辑 ${u.nickname}`,
    type: 'info',
    customClass: 'custom-el-message',
    duration: 2000
  });
};

// 4. 统一删除提示框样式
const deleteUser = (u: UserItem) => {
  ElMessageBox.confirm(
    `确定删除用户 ${u.nickname}？`,
    '提示',
    {
      type: 'warning',
      customClass: 'custom-el-message-box',
      confirmButtonText: '确认',
      cancelButtonText: '取消'
    }
  ).then(() => {
    allUsers.value = allUsers.value.filter(user => user.id !== u.id);
    applyFilters();
    ElMessage({
      message: '已删除',
      type: 'success',
      customClass: 'custom-el-message',
      duration: 2000
    });
  }).catch(() => {
    ElMessage({
      message: '已取消',
      type: 'info',
      customClass: 'custom-el-message',
      duration: 2000
    });
  });
};

// 切换用户状态（禁用/启用）- 统一提示样式
const toggleStatus = (u: UserItem) => {
  const newStatus = u.status === 'banned' ? 'active' : 'banned';
  const actionText = newStatus === 'active' ? '启用' : '禁用';
  
  ElMessageBox.confirm(
    `确定要${actionText}用户 ${u.nickname} 吗？`,
    '提示',
    {
      type: 'warning',
      customClass: 'custom-el-message-box',
      confirmButtonText: '确认',
      cancelButtonText: '取消'
    }
  ).then(() => {
    const user = allUsers.value.find(user => user.id === u.id);
    if (user) {
      user.status = newStatus;
    }
    applyFilters();
    ElMessage({
      message: `已${actionText}用户`,
      type: 'success',
      customClass: 'custom-el-message',
      duration: 2000
    });
  }).catch(() => {
    ElMessage({
      message: '已取消操作',
      type: 'info',
      customClass: 'custom-el-message',
      duration: 2000
    });
  });
};

const openAddDialog = () => {
  ElMessage({
    message: '打开新增弹窗',
    type: 'info',
    customClass: 'custom-el-message',
    duration: 2000
  });
};

// 页面挂载时加载数据
onMounted(() => fetchList());
</script>

<style scoped>
/* ---- 统一变量 - 与作品管理页面完全一致 ---- */
:root {
  --primary: #165dff;
  --secondary: #1565c0;
  --success: #00b42a;
  --warning: #ff9800;
  --danger: #f53f3f;
  --info: #8c939d;
  --bg: #f5f7fa;
  --card: #ffffff;
  --text: #1d2129;
  --text-2: #4e5969;
  --light-1: #f2f3f5;
  --light-2: #e5e6eb;
  --border: #e5e6eb;
  --shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

/* ---- 通用样式 - 统一作品管理页面 ---- */
.btn-transition {
  transition: all 0.2s ease-in-out;
}
.table-hover-row:hover {
  background-color: var(--light-1);
}

/* ---- 修复 Element Plus 提示样式冲突 - 核心解决巨大感叹号 ---- */
:deep(.custom-el-message) {
  min-width: 280px;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.15);
  border-radius: 4px;
}
:deep(.custom-el-message .el-message__icon) {
  font-size: 16px !important; /* 强制重置图标大小 */
  margin-right: 8px;
}
:deep(.custom-el-message .el-message__content) {
  font-size: 14px;
  line-height: 1.5;
}
:deep(.custom-el-message-box) {
  --el-message-box-width: 420px;
  --el-message-box-border-radius: 6px;
}
:deep(.custom-el-message-box .el-message-box__content) {
  font-size: 14px;
}
:deep(.el-icon) {
  font-size: 1em !important; /* 统一所有 Element 图标大小 */
}

/* ---- 页面容器 - 统一作品管理页面 ---- */
#user-management {
  padding: 24px;
  background: var(--bg);
  min-height: calc(100vh - 60px);
}

/* ---- 标题样式 - 核心修复：改用语义化类名，彻底避免特殊字符错误 ---- */
.title-size {
  font-size: clamp(1.5rem, 3vw, 2rem); /* 直接写在类名里，无需转义 */
}
.font-bold {
  font-weight: 700;
}
.text-dark {
  color: var(--text);
}
.text-dark-2 {
  color: var(--text-2);
}
.mb-6 {
  margin-bottom: 1.5rem;
}
.mt-1 {
  margin-top: 0.25rem;
}

/* ---- 卡片样式 - 统一 ---- */
.bg-white {
  background-color: var(--card);
}
.rounded-lg {
  border-radius: 0.5rem;
}
.p-4 {
  padding: 1rem;
}
.card-shadow {
  box-shadow: var(--shadow);
}
.overflow-hidden {
  overflow: hidden;
}

/* ---- 筛选区域布局 - 统一 ---- */
.flex {
  display: flex;
}
.flex-col {
  flex-direction: column;
}
.md\:flex-row {
  flex-direction: row;
}
.md\:items-center {
  align-items: center;
}
.justify-between {
  justify-content: space-between;
}
.gap-4 {
  gap: 1rem;
}
.gap-3 {
  gap: 0.75rem;
}
.sm\:flex-row {
  flex-direction: row;
}
.flex-wrap {
  flex-wrap: wrap;
}

/* ---- 筛选控件样式 - 统一 ---- */
.relative {
  position: relative;
}
.pl-10 {
  padding-left: 2.5rem;
}
.pr-4 {
  padding-right: 1rem;
}
.py-2 {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}
.border {
  border: 1px solid var(--light-2);
}
.border-light-2 {
  border-color: var(--light-2);
}
.focus\:outline-none:focus {
  outline: none;
}
.focus\:ring-2:focus {
  box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.3);
}
.focus\:ring-primary\/30:focus {
  --tw-ring-color: rgba(22, 93, 255, 0.3);
}
.focus\:border-primary:focus {
  border-color: var(--primary);
}
.w-full {
  width: 100%;
}
.sm\:w-64 {
  width: 16rem;
}
.px-4 {
  padding-left: 1rem;
  padding-right: 1rem;
}
.left-3 {
  left: 0.75rem;
}
.top-1\/2 {
  top: 50%;
}
.transform {
  transform: translate(var(--tw-translate-x), var(--tw-translate-y));
}
.-translate-y-1\/2 {
  --tw-translate-y: -50%;
}

/* ---- 按钮样式 - 统一 ---- */
.px-4 {
  padding-left: 1rem;
  padding-right: 1rem;
}
.py-2 {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}
.rounded-lg {
  border-radius: 0.5rem;
}
.hover\:bg-light-1:hover {
  background-color: var(--light-1);
}
.text-primary {
  color: var(--primary);
}
.hover\:text-secondary:hover {
  color: var(--secondary);
}
.text-warning {
  color: var(--warning);
}
.hover\:text-warning\/80:hover {
  color: rgba(255, 152, 0, 0.8);
}
.text-danger {
  color: var(--danger);
}
.hover\:text-danger\/80:hover {
  color: rgba(245, 63, 63, 0.8);
}
.text-success {
  color: var(--success);
}
.hover\:text-success\/80:hover {
  color: rgba(0, 180, 42, 0.8);
}
.mr-1 {
  margin-right: 0.25rem;
}
.ml-1 {
  margin-left: 0.25rem;
}
.text-xs {
  font-size: 0.75rem;
}

/* ---- 表格样式 - 统一作品管理页面 ---- */
.overflow-x-auto {
  overflow-x: auto;
}
.min-w-full {
  min-width: 100%;
}
.py-3 {
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}
.px-4 {
  padding-left: 1rem;
  padding-right: 1rem;
}
.text-left {
  text-align: left;
}
.text-xs {
  font-size: 0.75rem;
}
.font-medium {
  font-weight: 500;
}
.uppercase {
  text-transform: uppercase;
}
.tracking-wider {
  letter-spacing: 0.05em;
}
.w-12 {
  width: 3rem;
}
.bg-light-1 {
  background-color: var(--light-1);
}
.divide-y {
  border-bottom: 1px solid var(--light-2);
}
.divide-light-2 {
  border-color: var(--light-2);
}
.transition-colors {
  transition-property: color, background-color, border-color, text-decoration-color, fill, stroke;
  transition-timing-function: cubic-bezier(0.4, 0, 0.2, 1);
  transition-duration: 150ms;
}
.object-cover {
  object-fit: cover;
}
.w-10 {
  width: 2.5rem;
}
.h-10 {
  height: 2.5rem;
}
.rounded {
  border-radius: 0.25rem;
}
.mr-3 {
  margin-right: 0.75rem;
}
.text-sm {
  font-size: 0.875rem;
}
.rounded-full {
  border-radius: 9999px;
}
.space-x-2 {
  gap: 0.5rem;
}

/* ---- 分页样式 - 统一作品管理页面 ---- */
.px-6 {
  padding-left: 1.5rem;
  padding-right: 1.5rem;
}
.py-4 {
  padding-top: 1rem;
  padding-bottom: 1rem;
}
.border-t {
  border-top: 1px solid var(--light-2);
}
.items-center {
  align-items: center;
}
.justify-center {
  justify-content: center;
}
.w-9 {
  width: 2.25rem;
}
.h-9 {
  height: 2.25rem;
}
.hover\:border-primary:hover {
  border-color: var(--primary);
}
.hover\:text-primary:hover {
  color: var(--primary);
}
.bg-primary {
  background-color: var(--primary);
}
.text-white {
  color: rgb(11, 11, 11);
}
.space-x-1 {
  gap: 0.25rem;
}
:disabled {
  cursor: not-allowed;
  opacity: 0.5;
}

/* ---- 响应式优化 ---- */
@media (max-width: 768px) {
  .md\:flex-row {
    flex-direction: column;
  }
  .sm\:flex-row {
    flex-direction: column;
  }
  .filter-item {
    width: 100%;
    margin-bottom: 0.5rem;
  }
}
</style>