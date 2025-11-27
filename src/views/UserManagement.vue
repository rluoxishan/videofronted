<template>
  <section id="user-management" class="fade-in">
    <!-- 顶部标题 -->
    <div class="page-header mb-6">
      <h2 class="page-title">用户管理</h2>
      <p class="page-desc">查询、管理系统所有用户信息</p>
    </div>

    <!-- 搜索和筛选 -->
    <div class="filter-card card-shadow mb-6">
      <div class="filter-container">
        <!-- 筛选条件区域 - 优化布局 -->
        <div class="filter-fields">
          <!-- 第一行：三个个条件 -->
          <div class="filter-row">
            <div class="filter-item">
              <div class="relative">
                <input
                  type="text"
                  placeholder="搜索昵称"
                  class="form-control search-input"
                  v-model="filters.nickname"
                />
                <i class="fa fa-search input-icon"></i>
              </div>
            </div>

            <div class="filter-item">
              <select
                v-model="filters.gender"
                class="form-control select-control"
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
                class="form-control select-control"
              >
                <option value="">所有状态</option>
                <option value="active">正常</option>
                <option value="banned">禁用</option>
              </select>
            </div>
          </div>

          <!-- 第二行：3个条件 -->
          <div class="filter-row">
            <div class="filter-item">
              <select
                v-model="filters.role"
                class="form-control select-control"
              >
                <option value="">所有角色</option>
                <option value="admin">管理员</option>
                <option value="user">普通用户</option>
              </select>
            </div>

            <div class="filter-item">
              <select
                v-model="filters.fansRange"
                class="form-control select-control"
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
                class="form-control select-control"
              >
                <option value="">所有作品数</option>
                <option value="0-10">作品数：0-10</option>
                <option value="11-50">作品数：11-50</option>
                <option value="51+">作品数：51+</option>
              </select>
            </div>
          </div>
        </div>

        <div class="filter-actions">
          <button
            class="btn btn-outline"
            @click="handleFilter"
          >
            <i class="fa fa-filter mr-1"></i> 筛选
          </button>
          <button
            class="btn btn-outline"
            @click="resetFilter"
          >
            <i class="fa fa-refresh mr-1"></i> 重置
          </button>
         </div>
      </div>
    </div>

    <!-- 用户列表 -->
    <div class="data-card card-shadow">
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr class="table-header">
              <th class="table-header-cell w-12">
                <input type="checkbox" class="checkbox-primary" />
              </th>
              <th class="table-header-cell">用户信息</th>
              <th class="table-header-cell">基本资料</th>
              <th class="table-header-cell">数据统计</th>
              <th class="table-header-cell">账号状态</th>
              <th class="table-header-cell">操作</th>
            </tr>
          </thead>

          <tbody class="table-body">
            <tr
              v-for="u in userList"
              :key="u.id"
              class="table-row"
            >
              <td class="table-cell">
                <input type="checkbox" class="checkbox-primary" />
              </td>
              <td class="table-cell">
                <div class="user-info">
                  <img :src="u.avatar || defaultAvatar" alt="avatar" class="user-avatar" />
                  <div class="user-meta">
                    <p class="user-name">{{ u.nickname }}</p>
                    <p class="user-id">#{{ u.id }}</p>
                  </div>
                </div>
              </td>
              <td class="table-cell">
                <p>电话: {{ u.phone || '-' }}</p>
                <p>性别: {{ genderText[u.gender || 'unknown'] }}</p>
                <p>注册时间: {{ formatDate(u.createTime) }}</p>
              </td>
              <td class="table-cell">
                <p>粉丝数: {{ u.fansCount }}</p>
                <p>作品数: {{ u.worksCount }}</p>
                <p>活跃时间: {{ u.lastActiveTime ? formatDate(u.lastActiveTime) : '从未活跃' }}</p>
              </td>
              <td class="table-cell">
                <span
                  class="status-badge"
                  :class="statusBadge[u.status]"
                >
                  {{ statusText[u.status] }}
                </span>
                <p class="user-role">{{ roleText[u.role] }}</p>
              </td>
              <td class="table-cell">
                <div class="action-buttons">
                  <button
                    class="action-btn view-btn"
                    title="查看详情"
                    @click="viewDetail(u)"
                  >
                    <i class="fa fa-eye"></i>
                  </button>
                  <button
                    class="action-btn edit-btn"
                    title="编辑用户"
                    @click="openEditDialog(u)"
                  >
                    <i class="fa fa-pencil"></i>
                  </button>
                  <button
                    class="action-btn delete-btn"
                    title="删除用户"
                    @click="deleteUser(u)"
                  >
                    <i class="fa fa-trash"></i>
                  </button>
                  <button
                    :class="['action-btn', u.status === 'banned' ? 'enable-btn' : 'disable-btn']"
                    title="更改状态"
                    @click="toggleStatus(u)"
                  >
                    <i :class="u.status === 'banned' ? 'fa fa-check-circle' : 'fa fa-ban'"></i>
                    <span class="ml-1">{{ u.status === 'banned' ? '启用' : '禁用' }}</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页 -->
      <div class="pagination-container">
        <div class="pagination-info">显示 1 到 {{ userList.length }} 条，共 {{ total }} 条</div>
        <div class="pagination-controls">
          <button
            class="pagination-btn"
            :disabled="currentPage === 1"
            @click="goPage(currentPage - 1)"
          >
            <i class="fa fa-angle-left"></i>
          </button>
          <button
            v-for="p in pages"
            :key="p"
            class="pagination-btn"
            :class="{ 'pagination-btn-active': p === currentPage }"
            @click="goPage(p)"
          >
            {{ p }}
          </button>
          <button
            class="pagination-btn"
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
// 脚本部分保持不变
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';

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

/* ---------------- 常量定义 ---------------- */
const defaultAvatar = 'https://via.placeholder.com/120/cccccc/666666?text=头像';
const statusText = { active: '正常', normal: '普通', inactive: '不活跃', banned: '禁用' };
const roleText = { admin: '管理员', editor: '编辑', user: '普通用户', guest: '访客' };
const genderText = { male: '男', female: '女', unknown: '未知' };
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

const handleFilter = () => {
  currentPage.value = 1;
  applyFilters();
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
};

const goPage = (p: number) => {
  currentPage.value = p;
  applyFilters();
};

const viewDetail = (u: UserItem) => {
  ElMessage.info(`查看 ${u.nickname} 的详情`);
};

const openEditDialog = (u: UserItem) => {
  ElMessage.info(`编辑 ${u.nickname}`);
};

const deleteUser = (u: UserItem) => {
  ElMessageBox.confirm(`确定删除用户 ${u.nickname}？`, '提示', { type: 'warning' })
    .then(() => {
      allUsers.value = allUsers.value.filter(user => user.id !== u.id);
      applyFilters();
      ElMessage.success('已删除');
    })
    .catch(() => ElMessage.info('已取消'));
};

// 切换用户状态（禁用/启用）
const toggleStatus = (u: UserItem) => {
  const newStatus = u.status === 'banned' ? 'active' : 'banned';
  const actionText = newStatus === 'active' ? '启用' : '禁用';
  
  ElMessageBox.confirm(`确定要${actionText}用户 ${u.nickname} 吗？`, '提示', { 
    type: 'warning' 
  })
    .then(() => {
      const user = allUsers.value.find(user => user.id === u.id);
      if (user) {
        user.status = newStatus;
      }
      applyFilters();
      ElMessage.success(`已${actionText}用户`);
    })
    .catch(() => ElMessage.info('已取消操作'));
};

const openAddDialog = () => {
  ElMessage.info('打开新增弹窗');
};

// 页面挂载时加载数据
onMounted(() => fetchList());
</script>

<style scoped>
/* 变量定义 - 增强色彩层次感 */
:root {
  --primary: #165dff;
  --primary-light: #e8f3ff;
  --secondary: #1565c0;
  --success: #00b42a;
  --success-light: #e8fff3;
  --warning: #ff9800;
  --warning-light: #fff8e8;
  --danger: #f53f3f;
  --danger-light: #ffe8e8;
  
  /* 增强背景层次感 */
  --bg-level-1: #f9fafb; /* 最外层背景 */
  --bg-level-2: #ffffff; /* 卡片背景 */
  --bg-level-3: #f2f3f5; /* 表格头部/分页背景 */
  --bg-level-4: #f7f8fa; /* 悬停/次要区域 */
  
  --text: #1d2129;
  --text-2: #4e5969;
  --text-3: #86909c;
  --light-1: #f7f8fa;
  --light-2: #e5e6eb;
  --light-3: #c9cdD4;
  --border: #dcdfe6;
  --shadow: 0 2px 12px rgba(0, 0, 0, 0.06);
  --shadow-hover: 0 6px 16px rgba(0, 0, 0, 0.08);
  --radius: 6px;
  --transition: all 0.2s ease-in-out;
}

/* 通用样式 */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

#user-management {
  padding: 24px;
  background: var(--bg-level-1); /* 最外层背景 */
  min-height: calc(100vh - 60px);
}

/* 页面标题 */
.page-header {
  margin-bottom: 24px;
  padding: 16px 20px;
  background-color: var(--bg-level-2); /* 卡片级背景 */
  border-radius: var(--radius);
  border: 1px solid var(--border);
  box-shadow: var(--shadow);
}

.page-title {
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: 600;
  color: var(--text);
  margin-bottom: 6px;
  position: relative;
  display: inline-block;
}

.page-title::after {
  content: '';
  position: absolute;
  left: 0;
  bottom: -13px;
  width: 40px;
  height: 3px;
  background-color: var(--primary);
}

.page-desc {
  color: var(--text-2);
  font-size: 14px;
  margin-top: 10px;
}

/* 卡片样式 */
.card-shadow {
  background: var(--bg-level-2); /* 卡片级背景 */
  border-radius: var(--radius);
  box-shadow: var(--shadow);
  transition: var(--transition);
  border: 1px solid var(--border);
  overflow: hidden;
}

.card-shadow:hover {
  box-shadow: var(--shadow-hover);
}

/* 筛选区域 - 优化布局 */
.filter-card {
  padding: 16px 20px;
  margin-bottom: 24px;
  background-color: var(--bg-level-2);
}

.filter-container {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

/* 筛选条件布局 - 每行3个条件 */
.filter-fields {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.filter-row {
  display: flex;
  gap: 12px;
  width: 100%;
  flex-wrap: wrap;
}

.filter-item {
  flex: 1;
  min-width: 180px; /* 缩小最小宽度 */
}

/* 缩短输入框长度 */
.form-control {
  width: 100%;
  padding: 8px 12px; /* 减少内边距 */
  border: 1px solid var(--light-2);
  border-radius: var(--radius);
  font-size: 14px;
  color: var(--text);
  background-color: var(--bg-level-2);
  transition: var(--transition);
  min-height: 36px; /* 减小高度 */
}

/* 搜索框样式 */
.search-input {
  padding-left: 32px;
  width: 100%;
}

.input-icon {
  position: absolute;
  left: 10px;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-3);
  font-size: 14px;
}

.relative {
  position: relative;
}

/* 筛选按钮区域 */
.filter-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
  padding-top: 8px;
  border-top: 1px dashed var(--light-2);
}

/* 按钮样式 */
.btn {
  padding: 8px 14px; /* 减小按钮大小 */
  border-radius: var(--radius);
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: var(--transition);
  display: inline-flex;
  align-items: center;
  justify-content: center;
  border: none;
}

.btn-outline {
  border: 1px solid var(--light-2);
  background-color: var(--bg-level-2);
  color: var(--text-2);
}

.btn-outline:hover {
  background-color: var(--bg-level-4);
  color: var(--text);
  border-color: var(--light-3);
}

.btn-primary {
  background-color: var(--primary);
  color: white;
  box-shadow: 0 2px 4px rgba(22, 93, 255, 0.2);
}

.btn-primary:hover {
  background-color: var(--secondary);
}

/* 表格样式 */
.data-card {
  overflow: hidden;
  background-color: var(--bg-level-2);
}

.table-container {
  overflow-x: auto;
  border-bottom: 1px solid var(--border);
}

.data-table {
  width: 100%;
  min-width: 800px;
  border-collapse: collapse;
}

.table-header {
  background-color: var(--bg-level-3); /* 表格头部背景 */
}

.table-header-cell {
  padding: 12px 16px;
  text-align: left;
  font-size: 13px;
  font-weight: 600;
  color: var(--text-2);
  text-transform: uppercase;
  letter-spacing: 0.5px;
  border-bottom: 1px solid var(--border);
  position: relative;
}

.table-header-cell::after {
  content: '';
  position: absolute;
  right: 0;
  top: 10px;
  height: 24px;
  width: 1px;
  background-color: var(--light-2);
}

.table-header-cell:last-child::after {
  display: none;
}

.table-body .table-row {
  transition: var(--transition);
}

.table-body .table-row:hover {
  background-color: var(--bg-level-4); /* 行悬停背景 */
}

.table-cell {
  padding: 14px 16px;
  border-bottom: 1px solid var(--light-2);
  font-size: 14px;
  color: var(--text-2);
  vertical-align: middle;
}

/* 用户信息样式 */
.user-info {
  display: flex;
  align-items: center;
  padding: 8px;
  border-radius: var(--radius);
}

.user-avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  margin-right: 12px;
  object-fit: cover;
  border: 2px solid var(--light-1);
}

.user-meta {
  display: flex;
  flex-direction: column;
}

.user-name {
  font-weight: 500;
  color: var(--text);
  margin-bottom: 2px;
  font-size: 15px;
}

.user-id {
  font-size: 12px;
  color: var(--text-3);
}

/* 状态标签 */
.status-badge {
  display: inline-block;
  padding: 3px 8px;
  font-size: 12px;
  border-radius: 12px;
  font-weight: 500;
}

.user-role {
  font-size: 12px;
  color: var(--text-3);
  margin-top: 4px;
}

/* 操作按钮 */
.action-buttons {
  display: flex;
  gap: 6px;
}

.action-btn {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  cursor: pointer;
  transition: var(--transition);
  border: none;
  background: transparent;
  display: inline-flex;
  align-items: center;
}

.view-btn {
  color: var(--primary);
}

.view-btn:hover {
  background-color: var(--primary-light);
}

.edit-btn {
  color: var(--warning);
}

.edit-btn:hover {
  background-color: var(--warning-light);
}

.delete-btn {
  color: var(--danger);
}

.delete-btn:hover {
  background-color: var(--danger-light);
}

.enable-btn {
  color: var(--success);
}

.enable-btn:hover {
  background-color: var(--success-light);
}

.disable-btn {
  color: var(--warning);
}

.disable-btn:hover {
  background-color: var(--warning-light);
}

/* 分页样式 */
.pagination-container {
  padding: 12px 16px;
  border-top: 1px solid var(--border);
  display: flex;
  align-items: center;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 12px;
  background-color: var(--bg-level-3); /* 分页区域背景 */
}

.pagination-info {
  font-size: 14px;
  color: var(--text-2);
}

.pagination-controls {
  display: flex;
  gap: 6px;
}

.pagination-btn {
  width: 30px;
  height: 30px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--light-2);
  border-radius: 4px;
  background-color: var(--bg-level-2);
  color: var(--text-2);
  cursor: pointer;
  transition: var(--transition);
  font-size: 14px;
}

.pagination-btn:hover:not(.pagination-btn-active):not(:disabled) {
  border-color: var(--primary);
  color: var(--primary);
}

.pagination-btn-active {
  background-color: var(--primary);
  color: rgb(255, 0, 0);
  border-color: var(--primary);
}

.pagination-btn:disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

/* 响应式优化 */
@media (max-width: 767px) {
  .filter-row {
    flex-direction: column;
    gap: 10px;
  }
  
  .filter-item {
    width: 100%;
    min-width: auto;
  }
  
  .pagination-container {
    flex-direction: column;
    align-items: center;
  }
}
</style>