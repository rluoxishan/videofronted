<template>
  <section id="user-management" class="user-management-container">
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">用户管理</h1>
        <p class="page-desc">管理平台所有用户账号信息、权限及状态</p>
      </div>
    </div>

    <div class="filter-card card-shadow">
      <div class="filter-header">
        <h3 class="filter-title">筛选条件</h3>
      </div>
      <div class="filter-body">
        <div class="filter-grid">
          <div class="filter-group">
            <label class="filter-label">昵称搜索</label>
            <div class="filter-input-wrapper">
              <i class="fa fa-search input-icon"></i>
              <input
                type="text"
                v-model="filters.nickname"
                placeholder="请输入用户昵称"
                class="filter-input"
              >
            </div>
          </div>
          <div class="filter-group">
            <label class="filter-label">性别</label>
            <div class="select-wrapper">
              <select v-model="filters.gender" class="custom-select">
                <option value="">全部</option>
                <option value="male">男</option>
                <option value="female">女</option>
                <option value="unknown">未知</option>
              </select>
            </div>
          </div>
          <div class="filter-group">
            <label class="filter-label">状态</label>
            <div class="select-wrapper">
              <select v-model="filters.status" class="custom-select">
                <option value="">全部</option>
                <option value="active">正常</option>
                <option value="banned">禁用</option>
              </select>
            </div>
          </div>
          <div class="filter-group">
            <label class="filter-label">角色</label>
            <div class="select-wrapper">
              <select v-model="filters.role" class="custom-select">
                <option value="">全部</option>
                <option value="admin">管理员</option>
                <option value="user">普通用户</option>
              </select>
            </div>
          </div>
          <div class="filter-group">
            <label class="filter-label">粉丝数范围</label>
            <div class="select-wrapper">
              <select v-model="filters.fansRange" class="custom-select">
                <option value="">全部</option>
                <option value="0-100">0-100</option>
                <option value="101-500">101-500</option>
                <option value="51+">501+</option>
              </select>
            </div>
          </div>
          <div class="filter-group">
            <label class="filter-label">作品数范围</label>
            <div class="select-wrapper">
              <select v-model="filters.worksRange" class="custom-select">
                <option value="">全部</option>
                <option value="0-10">0-10</option>
                <option value="11-50">11-50</option>
                <option value="51+">501+</option>
              </select>
            </div>
          </div>
        </div>
        <div class="filter-actions">
          <button class="btn btn-primary" @click="handleFilter">
            <i class="fa fa-search"></i> 筛选
          </button>
          <button class="btn btn-outline" @click="resetFilter">
            <i class="fa fa-refresh"></i> 重置
          </button>
        </div>
      </div>
    </div>

    <div class="list-card card-shadow">
      <div class="list-header">
        <h3 class="list-title">用户列表</h3>
      </div>
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr class="table-header-row">
              <th>ID</th>
              <th>头像</th>
              <th>昵称</th>
              <th>账号</th>
              <th>性别</th>
              <th>角色</th>
              <th>状态</th>
              <th>注册时间</th>
              <th>粉丝数</th>
              <th>作品数</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <!-- 核心：颜色分块 - 奇偶行不同背景色 -->
            <tr 
              v-for="(user, index) in userList" 
              :key="user.id" 
              class="table-body-row"
              :class="index % 2 === 0 ? 'row-block-light' : 'row-block-dark'"
            >
              <td class="table-cell">{{ user.id }}</td>
              <td class="table-cell">
                <img 
                  :src="user.avatar || defaultAvatar" 
                  alt="头像" 
                  class="avatar"
                >
              </td>
              <td class="table-cell">{{ user.nickname }}</td>
              <td class="table-cell">{{ user.username }}</td>
              <td class="table-cell">
                <span :class="['tag', user.gender === 'male' ? 'tag-blue' : user.gender === 'female' ? 'tag-pink' : 'tag-gray']">
                  {{ genderText[(user.gender || 'unknown') as keyof typeof genderText] }}
                </span>
              </td>
              <td class="table-cell">
                <span :class="['tag', user.role === 'admin' ? 'tag-purple' : 'tag-green']">
                  {{ roleText[user.role as keyof typeof roleText] }}
                </span>
              </td>
              <td class="table-cell">
                <span :class="['tag', user.status === 'active' ? 'tag-success' : 'tag-danger']">
                  {{ statusText[user.status as keyof typeof statusText] }}
                </span>
              </td>
              <td class="table-cell">{{ formatDate(user.createTime) }}</td>
              <td class="table-cell">{{ user.fansCount }}</td>
              <td class="table-cell">{{ user.worksCount }}</td>
              <td class="table-cell operation-cell">
                <div class="operation-buttons">
                  <button 
                    class="btn btn-icon btn-danger"
                    @click="handleDelete(user)"
                    title="删除用户"
                  >
                    <i class="el-icon-delete"></i>
                    <span class="btn-text">删除</span>
                  </button>
                  <button 
                    class="btn btn-icon"
                    :class="user.status === 'active' ? 'btn-orange' : 'btn-success'"
                    @click="handleStatusToggle(user)"
                    :title="user.status === 'active' ? '禁用用户' : '启用用户'"
                  >
                    <i :class="user.status === 'active' ? 'el-icon-lock' : 'el-icon-unlock'"></i>
                    <span class="btn-text">{{ user.status === 'active' ? '禁用' : '启用' }}</span>
                  </button>
                </div>
              </td>
            </tr>
            <tr v-if="userList.length === 0" class="empty-row">
              <td colspan="11" class="empty-cell">
                <div class="empty-state">
                  <i class="fa fa-user-o empty-icon"></i>
                  <p class="empty-text">暂无用户数据</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <div class="pagination-container">
        <div class="pagination-info">
          <span class="pagination-text">
            共 <strong>{{ total }}</strong> 条数据，当前显示第 
            <strong>{{ userList.length > 0 ? (currentPage - 1) * pageSize + 1 : 0 }}</strong> 
            至 <strong>{{ Math.min(currentPage * pageSize, total) }}</strong> 条
          </span>
        </div>
        <div class="pagination-controls">
          <button
            class="pagination-btn"
            :disabled="currentPage === 1"
            @click="changePage(currentPage - 1)"
            :class="{ 'pagination-btn-disabled': currentPage === 1 }"
            title="上一页"
          >
            <i class="el-icon-arrow-left"></i>
            <span class="pagination-btn-text">上一页</span>
          </button>
          <div class="pagination-numbers">
            <button
              v-for="p in pageList"
              :key="p"
              class="pagination-number-btn"
              :class="{ 'pagination-btn-active': p === currentPage }"
              @click="changePage(p)"
            >
              {{ p }}
            </button>
          </div>
          <button
            class="pagination-btn"
            :disabled="currentPage === totalPages"
            @click="changePage(currentPage + 1)"
            :class="{ 'pagination-btn-disabled': currentPage === totalPages }"
            title="下一页"
          >
            <span class="pagination-btn-text">下一页</span>
            <i class="el-icon-arrow-right"></i>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import 'element-plus/es/components/message/style/css';
import 'element-plus/es/components/message-box/style/css';

/* ---------------- 类型定义 ---------------- */
interface User {
  id: string;
  avatar?: string;
  nickname: string;
  username: string;
  gender: 'male' | 'female' | 'unknown';
  role: 'admin' | 'user';
  status: 'active' | 'banned';
  createTime: string;
  fansCount: number;
  worksCount: number;
}

interface FilterParams {
  nickname: string;
  gender: '' | 'male' | 'female' | 'unknown';
  status: '' | 'active' | 'banned';
  role: '' | 'admin' | 'user';
  fansRange: '' | '0-100' | '101-500' | '51+';
  worksRange: '' | '0-10' | '11-50' | '51+';
}

/* ---------------- 常量定义 ---------------- */
const defaultAvatar = 'https://via.placeholder.com/120/cccccc/666666?text=头像';
const statusText = { active: '正常', banned: '禁用' } as const;
const roleText = { admin: '管理员', user: '普通用户' } as const;
const genderText = { male: '男', female: '女', unknown: '未知' } as const;

/* ---------------- 响应式数据 ---------------- */
const filters = ref<FilterParams>({
  nickname: '',
  gender: '',
  status: '',
  role: '',
  fansRange: '',
  worksRange: ''
});

const rawUserList = ref<User[]>([
  {
    id: '1',
    avatar: 'https://via.placeholder.com/120/4096ff/ffffff?text=用户1',
    nickname: '测试用户1',
    username: 'test1',
    gender: 'male',
    role: 'admin',
    status: 'active',
    createTime: new Date().toISOString(),
    fansCount: 88,
    worksCount: 12
  },
  {
    id: '2',
    avatar: 'https://via.placeholder.com/120/52c41a/ffffff?text=用户2',
    nickname: '测试用户2',
    username: 'test2',
    gender: 'female',
    role: 'user',
    status: 'banned',
    createTime: new Date().toISOString(),
    fansCount: 256,
    worksCount: 34
  },
  {
    id: '3',
    avatar: 'https://via.placeholder.com/120/f73164/ffffff?text=用户3',
    nickname: '测试用户3',
    username: 'test3',
    gender: 'unknown',
    role: 'user',
    status: 'active',
    createTime: new Date().toISOString(),
    fansCount: 600,
    worksCount: 55
  },
  {
    id: '4',
    avatar: 'https://via.placeholder.com/120/722ed1/ffffff?text=用户4',
    nickname: '测试用户4',
    username: 'test4',
    gender: 'male',
    role: 'user',
    status: 'active',
    createTime: new Date().toISOString(),
    fansCount: 120,
    worksCount: 8
  },
  {
    id: '5',
    avatar: 'https://via.placeholder.com/120/1890ff/ffffff?text=用户5',
    nickname: '测试用户5',
    username: 'test5',
    gender: 'female',
    role: 'admin',
    status: 'banned',
    createTime: new Date().toISOString(),
    fansCount: 800,
    worksCount: 99
  }
]);

const currentPage = ref(1);
const pageSize = ref(3);
const total = ref(rawUserList.value.length);
const totalPages = computed(() => Math.ceil(total.value / pageSize.value));
const pageList = computed(() => Array.from({ length: totalPages.value }, (_, i) => i + 1));

const userList = computed(() => {
  let filtered = rawUserList.value.filter(user => {
    if (filters.value.nickname && !user.nickname.includes(filters.value.nickname)) return false;
    if (filters.value.gender && user.gender !== filters.value.gender) return false;
    if (filters.value.status && user.status !== filters.value.status) return false;
    if (filters.value.role && user.role !== filters.value.role) return false;
    
    if (filters.value.fansRange) {
      const [min, max] = filters.value.fansRange.split('-');
      if (min === '0' && max === '100' && (user.fansCount < 0 || user.fansCount > 100)) return false;
      if (min === '101' && max === '500' && (user.fansCount < 101 || user.fansCount > 500)) return false;
      if (min === '51+' && user.fansCount < 51) return false;
    }
    
    if (filters.value.worksRange) {
      const [min, max] = filters.value.worksRange.split('-');
      if (min === '0' && max === '10' && (user.worksCount < 0 || user.worksCount > 10)) return false;
      if (min === '11' && max === '50' && (user.worksCount < 11 || user.worksCount > 50)) return false;
      if (min === '51+' && user.worksCount < 51) return false;
    }
    return true;
  });
  
  total.value = filtered.length;
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filtered.slice(start, end);
});

/* ---------------- 工具函数 ---------------- */
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }) + ' ' + date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

/* ---------------- 核心交互函数 ---------------- */
const handleFilter = () => {
  currentPage.value = 1;
  ElMessage({
    message: '筛选成功',
    type: 'success',
    duration: 1500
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
  ElMessage({
    message: '筛选条件已重置',
    type: 'info',
    duration: 1500
  });
};

const changePage = (page: number) => {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
  ElMessage({
    message: `已切换到第 ${page} 页`,
    type: 'info',
    duration: 1000
  });
};

const handleDelete = async (user: User) => {
  try {
    await ElMessageBox.confirm(
      `确定要删除用户【${user.nickname}】吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    
    rawUserList.value = rawUserList.value.filter(u => u.id !== user.id);
    if (userList.value.length === 0 && currentPage.value > 1) {
      currentPage.value -= 1;
    }
    
    ElMessage({
      message: `用户【${user.nickname}】已删除`,
      type: 'success',
      duration: 1500
    });
  } catch (error) {
    ElMessage({
      message: '已取消删除',
      type: 'info',
      duration: 1500
    });
  }
};

const handleStatusToggle = async (user: User) => {
  const newStatus = user.status === 'active' ? 'banned' : 'active';
  const actionText = newStatus === 'active' ? '启用' : '禁用';
  
  try {
    await ElMessageBox.confirm(
      `确定要${actionText}用户【${user.nickname}】吗？`,
      `${actionText}确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    
    const index = rawUserList.value.findIndex(u => u.id === user.id);
    if (index !== -1) {
      rawUserList.value[index].status = newStatus;
    }
    
    ElMessage({
      message: `用户【${user.nickname}】已${actionText}`,
      type: 'success',
      duration: 1500
    });
  } catch (error) {
    ElMessage({
      message: `已取消${actionText}`,
      type: 'info',
      duration: 1500
    });
  }
};

onMounted(() => {
  console.log('页面初始化完成，交互功能已就绪');
});
</script>

<style scoped>
:root {
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
  --radius-xl: 12px;
  --transition-fast: 0.2s ease;
  --transition-normal: 0.3s ease;
  
  --primary-color: #165DFF;
  --primary-light: #E8F3FF;
  --primary-dark: #0E42CC;
  
  --success-color: #00B42A;
  --success-light: #E6FFE9;
  --warning-color: #FF7D00;
  --warning-light: #FFF2E8;
  --danger-color: #F53F3F;
  --danger-light: #FFEBEB;
  --info-color: #1890FF;
  --info-light: #E6F7FF;
  
  --purple-color: #722ED1;
  --purple-light: #F3E8FF;
  --green-color: #00B42A;
  --green-light: #E6FFE9;
  --blue-color: #1890FF;
  --blue-light: #E6F7FF;
  --pink-color: #F73164;
  --pink-light: #FFE6EB;
  --orange-color: #FF7D00;
  --orange-light: #FFF2E8;
  --gray-color: #86909C;
  --gray-light: #F2F3F5;
  
  --text-primary: #000000;
  --text-secondary: #4E5969;
  --text-placeholder: #86909C;
  --border-light: #E5E6EB;
  --border-normal: #C9CDD4;
  --border-dark: #86909C;
  --bg-page: #010101;
  --bg-card: #FFFFFF;
  --bg-hover: #F8F9FA;
  
  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.1);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.15);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.2);
}

.user-management-container {
  padding: 24px;
  background-color: var(--bg-page);
  min-height: calc(100vh - 60px);
}

.card-shadow {
  background-color: var(--bg-card);
  border-radius: var(--radius-lg);
  box-shadow: var(--shadow-sm);
  transition: box-shadow var(--transition-normal);
  border: 1px solid var(--border-light);
  margin-bottom: 24px;
}

.card-shadow:hover {
  box-shadow: var(--shadow-md);
}

.page-header {
  margin-bottom: 24px;
}

.page-title {
  font-size: 26px;
  font-weight: 700;
  color: var(--primary-color);
  margin: 0 0 8px 0;
  letter-spacing: 0.8px;
}

.page-desc {
  font-size: 15px;
  color: var(--text-secondary);
  margin: 0;
  line-height: 1.5;
}

.filter-actions {
  display: flex;
  gap: 16px;
  justify-content: flex-end;
  padding-top: 20px;
}

.filter-actions .btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 42px;
  padding: 0 24px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  outline: none;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: all 0.2s ease;
  line-height: 1;
  white-space: nowrap;
}

.filter-actions .btn-primary {
  background-color: #165DFF !important;
  color: #ffffff !important;
}
.filter-actions .btn-primary:hover {
  background-color: #0E42CC !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(22, 93, 255, 0.3);
}

.filter-actions .btn-outline {
  background-color: #FFFFFF !important;
  color: #165DFF !important;
  border: 1px solid #165DFF !important;
}
.filter-actions .btn-outline:hover {
  background-color: #E8F3FF !important;
  color: #0E42CC !important;
  border-color: #0E42CC !important;
}

.filter-actions .btn i {
  font-size: 16px;
  display: inline-block;
  vertical-align: middle;
}

.filter-card {
  padding: 24px;
  background: linear-gradient(145deg, #ffffff, #ffffff);
}

.filter-header {
  margin-bottom: 20px;
  padding-bottom: 12px;
  border-bottom: 2px solid var(--primary-light);
}

.filter-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--primary-color);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.filter-title::before {
  content: '';
  display: inline-block;
  width: 4px;
  height: 20px;
  background-color: var(--primary-color);
  border-radius: var(--radius-sm);
}

.filter-body {
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.filter-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(220px, 1fr));
  gap: 20px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.filter-label {
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 600;
  line-height: 1.2;
  display: flex;
  align-items: center;
  gap: 4px;
}

.filter-label::after {
  content: '*';
  color: var(--danger-color);
  font-size: 12px;
}

.filter-input-wrapper {
  position: relative;
  width: 100%;
}

.filter-input {
  width: 100%;
  height: 42px;
  padding: 0 16px 0 40px;
  border: 2px solid #E5E6EB;
  border-radius: 6px;
  font-size: 14px;
  color: #1D2129;
  background-color: #FFFFFF;
  transition: all 0.2s ease;
  outline: none;
}
.filter-input:focus {
  border-color: #165DFF !important;
  box-shadow: 0 0 0 3px rgba(22, 93, 255, 0.1) !important;
}
.filter-input::placeholder {
  color: #86909C;
}

.select-wrapper {
  position: relative;
  width: 100%;
}

.custom-select {
  width: 100%;
  height: 42px;
  padding: 0 36px 0 16px;
  border: 2px solid #E5E6EB;
  border-radius: 6px;
  font-size: 14px;
  color: #1D2129;
  background-color: #FFFFFF;
  transition: all 0.2s ease;
  outline: none;
  appearance: none;
  -webkit-appearance: none;
  cursor: pointer;
}
.custom-select:focus {
  border-color: #165DFF !important;
  box-shadow: 0 0 0 3px rgba(22, 93, 255, 0.1) !important;
}

.select-wrapper::after {
  content: "";
  position: absolute;
  right: 14px;
  top: 50%;
  transform: translateY(-50%);
  width: 0;
  height: 0;
  border-left: 6px solid transparent;
  border-right: 6px solid transparent;
  border-top: 6px solid #165DFF;
  pointer-events: none;
  transition: all 0.2s ease;
}
.select-wrapper:hover::after,
.select-wrapper:focus-within::after {
  border-top-color: #0E42CC;
}

.input-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 16px;
  color: #165DFF !important;
}

.list-card {
  overflow: hidden;
}

.list-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 20px 24px;
  border-bottom: 2px solid var(--primary-light);
  background: var(--primary-light);
}

.list-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--primary-color);
  margin: 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.list-title::before {
  content: '';
  display: inline-block;
  width: 4px;
  height: 20px;
  background-color: var(--primary-color);
  border-radius: var(--radius-sm);
}

.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

/* 表头样式优化（模仿图片） */
.table-header-row {
  background-color: #165DFF !important;
  color: #ffffff !important;
}

.table-header-row th {
  padding: 16px;
  text-align: left;
  font-weight: 700;
  color: #ffffff !important;
  border-bottom: 2px solid #165DFF;
  white-space: nowrap;
}

/* 核心：行颜色分块样式 */
.row-block-light {
  background-color: #f9fafc !important;
}
.row-block-dark {
  background-color: #eef1f5 !important;
}

.table-body-row {
  transition: all var(--transition-fast);
}

.table-body-row:hover {
  background-color: #d9f7e0 !important;
  transform: scale(1.005);
}

.table-cell {
  padding: 18px 16px;
  text-align: left;
  border-bottom: 1px solid var(--border-normal);
  color: var(--text-primary);
  vertical-align: middle;
}

.avatar {
  width: 44px;
  height: 44px;
  border-radius: 50%;
  object-fit: cover;
  border: 2px solid var(--primary-light);
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: transform var(--transition-fast);
}

.avatar:hover {
  transform: scale(1.1);
}

.tag {
  display: inline-block;
  padding: 6px 14px;
  border-radius: 20px;
  font-size: 13px;
  font-weight: 600;
  white-space: nowrap;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1);
  transition: all var(--transition-fast);
  border: 1px solid;
}

.tag-success {
  background-color: var(--success-light);
  color: var(--success-color);
  border-color: var(--success-color);
}

.tag-danger {
  background-color: var(--danger-light);
  color: var(--danger-color);
  border-color: var(--danger-color);
}

.tag-purple {
  background-color: var(--purple-light);
  color: var(--purple-color);
  border-color: var(--purple-color);
}

.tag-green {
  background-color: var(--green-light);
  color: var(--green-color);
  border-color: var(--green-color);
}

.tag-blue {
  background-color: var(--blue-light);
  color: var(--blue-color);
  border-color: var(--blue-color);
}

.tag-pink {
  background-color: var(--pink-light);
  color: var(--pink-color);
  border-color: var(--pink-color);
}

.tag-gray {
  background-color: var(--gray-light);
  color: var(--gray-color);
  border-color: var(--gray-color);
}

.operation-cell {
  white-space: nowrap;
}

.operation-buttons {
  display: flex;
  gap: 10px;
  align-items: center;
  justify-content: center;
}

.operation-buttons .btn-icon {
  width: 80px !important;
  height: 40px !important;
  padding: 0 !important;
  border-radius: 6px !important;
  font-size: 14px !important;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  border: none !important;
  cursor: pointer !important;
  transition: all 0.2s ease !important;
  box-shadow: 0 2px 4px rgba(0,0,0,0.1) !important;
  color: #FFFFFF !important;
  gap: 4px !important;
}

.operation-buttons .btn-danger {
  background-color: #F53F3F !important;
}
.operation-buttons .btn-orange {
  background-color: #FF7D00 !important;
}
.operation-buttons .btn-success {
  background-color: #00B42A !important;
}

.operation-buttons .btn-icon i {
  font-family: 'element-icons' !important;
  font-style: normal !important;
  font-weight: normal !important;
  font-size: 18px !important;
  color: #FFFFFF !important;
  display: block !important;
}

.operation-buttons .btn-text {
  font-size: 14px !important;
  color: #FFFFFF !important;
}

.operation-buttons .btn-danger:hover {
  background-color: #D43737 !important;
  transform: translateY(-1px);
}
.operation-buttons .btn-orange:hover {
  background-color: #E67000 !important;
  transform: translateY(-1px);
}
.operation-buttons .btn-success:hover {
  background-color: #009A24 !important;
  transform: translateY(-1px);
}

.empty-row {
  height: 220px;
}

.empty-cell {
  padding: 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  height: 220px;
  color: var(--text-placeholder);
}

.empty-icon {
  font-size: 56px;
  margin-bottom: 20px;
  opacity: 0.8;
  color: var(--primary-color);
}

.empty-text {
  font-size: 16px;
  margin: 0;
}

/* 分页样式优化 */
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px 24px;
  border-top: 2px solid var(--primary-light);
  background: var(--primary-light);
  flex-wrap: wrap;
  gap: 16px;
}

.pagination-info {
  flex: 1;
  min-width: 200px;
}

.pagination-text {
  font-size: 15px !important;
  color: #000000 !important;
  font-weight: 500 !important;
  line-height: 1.6 !important;
  letter-spacing: 0.5px !important;
}

.pagination-text strong {
  color: var(--primary-color) !important;
  font-weight: 700 !important;
  font-size: 16px !important;
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 12px;
}

.pagination-btn {
  height: 44px !important;
  padding: 0 16px !important;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-normal);
  background-color: var(--bg-card);
  color: #000000 !important;
  font-size: 15px !important;
  font-weight: 500 !important;
  cursor: pointer;
  display: inline-flex !important;
  align-items: center !important;
  justify-content: center !important;
  transition: all var(--transition-fast);
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
  gap: 8px;
  min-width: 100px;
}

.pagination-btn i {
  font-size: 18px !important;
}

.pagination-btn-text {
  font-size: 15px !important;
  color: inherit !important;
}

.pagination-btn:hover:not(.pagination-btn-disabled) {
  border-color: var(--primary-color);
  color: var(--primary-color) !important;
  transform: translateY(-1px);
  box-shadow: 0 4px 8px rgba(0,0,0,0.12);
}

.pagination-btn-active {
  background-color: var(--primary-color);
  color: #FFFFFF !important;
  border-color: var(--primary-color);
  box-shadow: 0 4px 8px rgba(22, 93, 255, 0.3);
}

.pagination-btn-disabled {
  opacity: 0.6 !important;
  cursor: not-allowed;
  color: #86909C !important;
  background-color: #F5F7FA !important;
  border-color: #E5E6EB !important;
}

.pagination-numbers {
  display: flex;
  gap: 8px;
}

.pagination-number-btn {
  width: 44px !important;
  height: 44px !important;
  border-radius: var(--radius-md);
  border: 1px solid var(--border-normal);
  background-color: var(--bg-card);
  color: #000000 !important;
  font-size: 15px !important;
  font-weight: 600 !important;
  cursor: pointer;
  display: flex !important;
  align-items: center !important;
  justify-content: center !important;
  transition: all var(--transition-fast);
  box-shadow: 0 2px 4px rgba(0,0,0,0.05);
}

.pagination-number-btn:hover:not(.pagination-btn-active) {
  border-color: var(--primary-color);
  color: var(--primary-color) !important;
  transform: translateY(-1px);
}

/* 响应式适配 */
@media (max-width: 768px) {
  .filter-grid {
    grid-template-columns: 1fr;
  }
  
  .filter-actions {
    justify-content: center;
  }
  
  .pagination-container {
    flex-direction: column;
    align-items: center;
    padding: 16px;
  }
  
  .pagination-info {
    text-align: center;
  }
  
  .pagination-controls {
    width: 100%;
    justify-content: center;
  }
  
  .pagination-btn {
    min-width: 80px;
    height: 40px !important;
    font-size: 14px !important;
  }
  
  .pagination-number-btn {
    width: 40px !important;
    height: 40px !important;
    font-size: 14px !important;
  }

  .operation-buttons {
    gap: 8px !important;
  }
  .operation-buttons .btn-icon {
    width: 70px !important;
    height: 36px !important;
    font-size: 12px !important;
  }
  .operation-buttons .btn-text {
    font-size: 12px !important;
  }
  .operation-buttons .btn-icon i {
    font-size: 16px !important;
  }
}
</style>