<template>
  <section id="user-management" class="fade-in">
    <!-- 顶部标题 -->
    <div class="mb-6">
      <h2 class="text-[clamp(1.5rem,3vw,2rem)] font-bold text-dark">用户管理</h2>
      <p class="text-dark-2 mt-1">查询、管理系统所有用户信息</p>
    </div>

    <!-- 搜索和筛选 -->
    <div class="bg-white rounded-lg p-4 mb-6 card-shadow">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex flex-col sm:flex-row gap-4">
          <div class="relative">
            <input
              type="text"
              placeholder="搜索用户名/ID/邮箱"
              class="pl-10 pr-4 py-2 border border-light-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary w-full sm:w-64"
              v-model="keyword"
            />
            <i class="fa fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-dark-2"></i>
          </div>

          <select
            v-model="status"
            class="border border-light-2 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white"
          >
            <option value="">所有状态</option>
            <option value="active">活跃</option>
            <option value="normal">普通</option>
            <option value="inactive">不活跃</option>
            <option value="banned">已封禁</option>
          </select>

          <select
            v-model="role"
            class="border border-light-2 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white"
          >
            <option value="">所有角色</option>
            <option value="admin">管理员</option>
            <option value="editor">编辑</option>
            <option value="user">普通用户</option>
            <option value="guest">访客</option>
          </select>
        </div>

        <div class="flex gap-3">
          <button
            class="px-4 py-2 border border-light-2 rounded-lg text-dark-2 hover:bg-light-1 btn-transition"
            @click="handleFilter"
          >
            <i class="fa fa-filter mr-1"></i> 筛选
          </button>
          <button
            class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary btn-transition"
            @click="openAddDialog"
          >
            <i class="fa fa-plus mr-1"></i> 新增用户
          </button>
        </div>
      </div>
    </div>

    <!-- 用户列表 -->
    <div class="bg-white rounded-lg card-shadow overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full">
          <thead>
            <tr class="bg-light-1">
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider w-12">
                <input type="checkbox" class="rounded text-primary focus:ring-primary" />
              </th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">用户信息</th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">注册信息</th>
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
                  <img :src="u.avatar || defaultAvatar" alt="avatar" class="w-10 h-10 rounded-full mr-3" />
                  <div>
                    <p class="font-medium text-dark">{{ u.nickname }}</p>
                    <p class="text-xs text-dark-2">#{{ u.id }} | {{ u.email }}</p>
                  </div>
                </div>
              </td>
              <td class="py-3 px-4 text-sm text-dark-2">
                <p>{{ u.createTime.split('T')[0] }}</p>
                <p>IP: {{ u.ip || '-' }}</p>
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
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页 -->
      <div class="px-6 py-4 border-t border-light-2 flex items-center justify-between">
        <div class="text-sm text-dark-2">显示 1 到 {{ userList.length }} 条，共 {{ total }} 条</div>
        <div class="flex space-x-1">
          <button
            v-for="p in pages"
            :key="p"
            class="w-9 h-9 flex items-center justify-center rounded border border-light-2 text-dark hover:border-primary hover:text-primary transition"
            :class="{ 'bg-primary text-white': p === currentPage }"
            @click="goPage(p)"
          >
            {{ p }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';

/* ---------------- 修复：补充 UserItem 接口定义 ---------------- */
interface UserItem {
  id: string;
  username: string;
  nickname: string;
  email: string; // 新增 email 属性
  avatar?: string;
  role: 'admin' | 'editor' | 'user' | 'guest';
  status: 'active' | 'normal' | 'inactive' | 'banned';
  createTime: string;
  ip?: string;
}

/* ---------------- 类型与常量 ---------------- */
const defaultAvatar = 'https://via.placeholder.com/120/cccccc/666666?text=头像';
const statusText = { active: '活跃', normal: '普通', inactive: '不活跃', banned: '已封禁' };
const roleText   = { admin: '管理员', editor: '编辑', user: '普通用户', guest: '访客' };
const statusBadge = {
  active:  'bg-success/10 text-success',
  normal:  'bg-warning/10 text-warning',
  inactive:'bg-light-2 text-dark-2',
  banned:  'bg-danger/10 text-danger'
};

/* ---------------- 数据 ---------------- */
const keyword = ref('');
const status  = ref('');
const role    = ref('');
const userList = ref<UserItem[]>([]);
const total    = ref(0);
const currentPage = ref(1);
const pageSize  = ref(10);
const pages = ref<number[]>([]);

/* ---------------- 假数据 ---------------- */
const mockUsers = (page: number, size: number) => {
  const list: UserItem[] = [];
  for (let i = 0; i < size; i++) {
    list.push({
      id: `${page}-${i}`,
      username: `user${page}-${i}`,
      nickname: `昵称${page}-${i}`,
      email: `user${page}-${i}@example.com`, // 现在类型匹配
      avatar: `https://picsum.photos/id/${1012 + i}/200/200`,
      role: ['admin', 'editor', 'user', 'guest'][i % 4] as 'admin' | 'editor' | 'user' | 'guest',
      status: ['active', 'normal', 'inactive', 'banned'][i % 4] as 'active' | 'normal' | 'inactive' | 'banned',
      createTime: new Date().toISOString(),
      ip: `192.168.1.${100 + i}`
    });
  }
  return { list, total: 12843 };
};

/* ---------------- 逻辑 ---------------- */
const fetchList = () => {
  const res = mockUsers(currentPage.value, pageSize.value);
  userList.value = res.list;
  total.value    = res.total;
  
  // 修复：改用传统方式创建分页数组，避免 Array.from 兼容性问题
  pages.value = [];
  for (let i = 1; i <= 7; i++) {
    pages.value.push(i);
  }
};

const handleFilter = () => {
  currentPage.value = 1;
  fetchList();
};

const goPage = (p: number) => {
  currentPage.value = p;
  fetchList();
};

const viewDetail   = (u: UserItem) => ElMessage.info(`查看 ${u.nickname}`);
const openEditDialog = (u: UserItem) => ElMessage.info(`编辑 ${u.nickname}`);
const deleteUser   = (u: UserItem) => {
  ElMessageBox.confirm(`确定删除用户 ${u.nickname}？`, '提示', { type: 'warning' })
    .then(() => ElMessage.success('已删除'))
    .catch(() => ElMessage.info('已取消'));
};

const openAddDialog = () => {
  ElMessage.info('打开新增弹窗');
};

onMounted(() => fetchList());
</script>
<style scoped>
/* ---- 统一变量 ---- */
:root {
  --primary: #165dff;
  --secondary: #1565c0;
  --success: #00b42a;
  --warning: #ff9800;
  --danger: #f53f3f;
  --bg: #f5f7fa;
  --card: #ffffff;
  --text: #1d2129;
  --text-2: #4e5969;
  --light-1: #f2f3f5;
  --light-2: #e5e6eb;
  --border: #e5e6eb;
  --shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

/* ---- 通用样式 ---- */
.btn-transition {
  transition: all 0.2s ease-in-out;
}
.table-hover-row:hover {
  background-color: var(--light-1);
}

/* ---- 页面容器 ---- */
#user-management {
  padding: 24px;
  background: var(--bg);
  min-height: calc(100vh - 60px);
}

/* ---- 标题样式 ---- */
.title-wrapper {
  margin-bottom: 1.5rem;
}
.title-main {
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: bold;
  color: var(--text);
  margin-bottom: 0.25rem;
}
.title-desc {
  color: var(--text-2);
}

/* ---- 搜索筛选区域 ---- */
.search-container {
  background: var(--card);
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 1.5rem;
  box-shadow: var(--shadow);
}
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
.relative {
  position: relative;
}
.search-input {
  padding-left: 2.5rem;
  padding-right: 1rem;
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
  border: 1px solid var(--light-2);
  border-radius: 0.5rem;
  width: 100%;
}
.sm\:w-64 {
  width: 16rem;
}
.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-2);
}
.select-control {
  border: 1px solid var(--light-2);
  border-radius: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--card);
}
.btn-filter {
  padding: 0.5rem 1rem;
  border: 1px solid var(--light-2);
  border-radius: 0.5rem;
  color: var(--text-2);
  background: var(--card);
}
.btn-filter:hover {
  background: var(--light-1);
}
.btn-add {
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  color: #ffffff;
  background: var(--primary);
}
.btn-add:hover {
  background: var(--secondary);
}

/* ---- 表格样式 ---- */
.table-container {
  background: var(--card);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  overflow: hidden;
}
.overflow-x-auto {
  overflow-x: auto;
}
.table {
  width: 100%;
  min-width: 100%;
}
.table-thead {
  background: var(--light-1);
}
.table-th {
  padding: 0.75rem 1rem;
  text-align: left;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-2);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.table-th.w-12 {
  width: 3rem;
}
.table-tbody {
  border-top: 1px solid var(--light-2);
}
.table-tr {
  border-bottom: 1px solid var(--light-2);
  transition: background-color 0.15s ease;
}
.table-td {
  padding: 0.75rem 1rem;
}
.avatar-wrapper {
  display: flex;
  align-items: center;
}
.avatar-img {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 50%;
  margin-right: 0.75rem;
}
.user-name {
  font-weight: 500;
  color: var(--text);
  margin-bottom: 0.125rem;
}
.user-info {
  font-size: 0.75rem;
  color: var(--text-2);
}
.register-info {
  font-size: 0.875rem;
  color: var(--text-2);
  line-height: 1.5;
}
.status-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  border-radius: 999px;
  margin-bottom: 0.25rem;
}
.status-active {
  background-color: rgba(0, 180, 42, 0.1);
  color: var(--success);
}
.status-normal {
  background-color: rgba(255, 125, 0, 0.1);
  color: var(--warning);
}
.status-inactive {
  background-color: var(--light-2);
  color: var(--text-2);
}
.status-banned {
  background-color: rgba(245, 63, 63, 0.1);
  color: var(--danger);
}
.role-text {
  font-size: 0.75rem;
  color: var(--text-2);
}
.action-buttons {
  display: flex;
  gap: 0.5rem;
}
.btn-action {
  transition: color 0.2s ease;
}
.btn-view {
  color: var(--primary);
}
.btn-view:hover {
  color: var(--secondary);
}
.btn-edit {
  color: var(--warning);
}
.btn-edit:hover {
  color: rgba(255, 125, 0, 0.8);
}
.btn-delete {
  color: var(--danger);
}
.btn-delete:hover {
  color: rgba(245, 63, 63, 0.8);
}

/* ---- 分页样式 ---- */
.pagination-container {
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--light-2);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pagination-text {
  font-size: 0.875rem;
  color: var(--text-2);
}
.pagination-buttons {
  display: flex;
  gap: 0.25rem;
}
.pagination-btn {
  width: 2.25rem;
  height: 2.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--light-2);
  border-radius: 0.25rem;
  color: var(--text);
  transition: border-color 0.2s ease, color 0.2s ease;
}
.pagination-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
}
.pagination-btn.active {
  background-color: var(--primary);
  color: #ffffff;
  border-color: var(--primary);
}

/* ---- 焦点样式 ---- */
:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.3);
  border-color: var(--primary);
}
</style>