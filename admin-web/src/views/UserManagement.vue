<template>
  <section id="user-management" class="user-management-container">
    <!-- 页面标题区域 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">用户管理</h1>
        <p class="page-desc">管理平台所有用户账号信息、权限及状态</p>
      </div>
    </div>

    <!-- 筛选条件区域 -->
    <div class="filter-card card-shadow">
      <div class="filter-header">
        <h3 class="filter-title">筛选条件</h3>
      </div>
      <div class="filter-body">
        <div class="filter-grid">
          <!-- 昵称搜索 -->
          <div class="filter-group">
            <label class="filter-label">昵称搜索</label>
            <div class="filter-input-wrapper">
              <i class="fa fa-search input-icon"></i>
              <input
                type="text"
                v-model="filters.username"
                placeholder="请输入用户昵称"
                class="filter-input"
              >
            </div>
          </div>

          <!-- 性别筛选 -->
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

          <!-- 粉丝数范围 -->
          <div class="filter-group">
            <label class="filter-label">粉丝数范围</label>
            <div class="range-inputs">
              <input
                type="number"
                v-model="filters.followerCountMin"
                placeholder="最小"
                class="range-input"
                min="0"
              >
              <span class="range-separator">-</span>
              <input
                type="number"
                v-model="filters.followerCountMax"
                placeholder="最大"
                class="range-input"
                min="0"
              >
            </div>
          </div>

          <!-- 作品数范围 -->
          <div class="filter-group">
            <label class="filter-label">作品数范围</label>
            <div class="range-inputs">
              <input
                type="number"
                v-model="filters.workCountMin"
                placeholder="最小"
                class="range-input"
                min="0"
              >
              <span class="range-separator">-</span>
              <input
                type="number"
                v-model="filters.workCountMax"
                placeholder="最大"
                class="range-input"
                min="0"
              >
            </div>
          </div>

          <!-- 用户状态 -->
          <div class="filter-group">
            <label class="filter-label">状态</label>
            <div class="select-wrapper">
              <select v-model="filters.userState" class="custom-select">
                <option value="">全部</option>
                <option value="active">正常</option>
                <option value="disabled">禁用</option>
              </select>
            </div>
          </div>

          <!-- 用户角色 -->
          <div class="filter-group">
            <label class="filter-label">角色</label>
            <div class="select-wrapper">
              <select v-model="filters.user_type" class="custom-select">
                <option value="">全部</option>
                <option value="admin">管理员</option>
                <option value="user">普通用户</option>
              </select>
            </div>
          </div>
        </div>

        <!-- 筛选操作按钮 -->
        <div class="filter-actions">
          <button class="btn btn-primary" @click="handleFilter" :disabled="loading">
            <i class="fa fa-search"></i> 筛选
          </button>
          <button class="btn btn-outline" @click="resetFilter" :disabled="loading">
            <i class="fa fa-refresh"></i> 重置
          </button>
        </div>
      </div>
    </div>

    <!-- 用户列表区域 -->
    <div class="list-card card-shadow">
      <div class="list-header">
        <h3 class="list-title">用户列表</h3>
      </div>

      <!-- 表格内容 -->
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr class="table-header-row">
              <th>ID</th>
              <th>头像</th>
              <th>昵称</th>
              <th>手机号</th>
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
            <!-- 加载状态 -->
            <tr v-if="loading" class="empty-row">
              <td colspan="11" class="empty-cell">
                <div class="empty-state">
                  <i class="fa fa-spinner fa-spin empty-icon"></i>
                  <p class="empty-text">加载中...</p>
                </div>
              </td>
            </tr>

            <!-- 空数据状态 -->
            <tr v-if="!loading && userList.length === 0" class="empty-row">
              <td colspan="11" class="empty-cell">
                <div class="empty-state">
                  <i class="fa fa-user-o empty-icon"></i>
                  <p class="empty-text">暂无用户数据</p>
                </div>
              </td>
            </tr>

            <!-- 用户数据行 -->
            <tr 
              v-for="(user, index) in userList" 
              :key="user.id" 
              class="table-body-row"
              :class="index % 2 === 0 ? 'row-block-light' : 'row-block-dark'"
            >
              <td class="table-cell">{{ user.id }}</td>
              <td class="table-cell">
                <img 
                  :src="user.avatarUrl || defaultAvatar" 
                  alt="用户头像" 
                  class="avatar"
                >
              </td>
              <td class="table-cell">{{ user.username }}</td>
              <td class="table-cell">{{ user.phone }}</td>
              <td class="table-cell">
                <span :class="['tag', getUserGenderClass(user.gender)]">
                  {{ genderText[user.gender as keyof typeof genderText] }}
                </span>
              </td>
              <td class="table-cell">
                <span :class="['tag', getUserRoleClass(user.userType)]">
                  {{ roleText[user.userType as keyof typeof roleText] }}
                </span>
              </td>
              <td class="table-cell">
                <span :class="['tag', getUserStatusClass(user.status)]">
                  {{ statusText[user.status as keyof typeof statusText] }}
                </span>
              </td>
              <td class="table-cell">{{ formatDate(user.registerTime) }}</td>
              <td class="table-cell">{{ user.followerCount }}</td>
              <td class="table-cell">{{ user.workCount }}</td>
              <td class="table-cell operation-cell">
                <div class="operation-buttons">
                  <button 
                    class="btn btn-icon"
                    :class="user.status === 'active' ? 'btn-orange' : 'btn-success'"
                    @click="handleStatusToggle(user)"
                    :title="user.status === 'active' ? '禁用用户' : '启用用户'"
                    :disabled="loading"
                  >
                    <i :class="user.status === 'active' ? 'el-icon-lock' : 'el-icon-unlock'"></i>
                    <span class="btn-text">{{ user.status === 'active' ? '禁用' : '启用' }}</span>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页控件 -->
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
            :disabled="currentPage === 1 || loading"
            @click="changePage(currentPage - 1)"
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
              :disabled="loading"
            >
              {{ p }}
            </button>
          </div>
          <button
            class="pagination-btn"
            :disabled="currentPage === totalPages || loading"
            @click="changePage(currentPage + 1)"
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
import { ref, computed, onMounted } from 'vue';
import { ElMessageBox, ElMessage } from 'element-plus';
import 'element-plus/es/components/message/style/css';
import 'element-plus/es/components/message-box/style/css';

/* ---------------- 类型定义（严格匹配接口） ---------------- */
interface User {
  id: number;                // 前端使用的数字ID
  avatarUrl: string;         // 头像URL，确保有默认值
  username: string;          // 用户名
  phone: string;             // 手机号
  gender: string;            // 性别，后端可能返回多种值，使用string更灵活
  userType: string;          // 用户类型
  status: string;            // 用户状态
  registerTime: string;      // 注册时间
  followerCount: number;     // 粉丝数
  workCount: number;         // 作品数
  loginTime: string;         // 登录/活跃时间
  updateTime?: string;       // 设为可选属性，因为后端可能不返回
}

interface FilterParams {
  username: string;          // 用户名筛选
  gender: '' | 'male' | 'female' | 'unknown';
  followerCountMin: number | '';  // 最小粉丝数
  followerCountMax: number | '';  // 最大粉丝数
  workCountMin: number | '';      // 最小作品数
  workCountMax: number | '';      // 最大作品数
  userState: '' | 'active' | 'disabled';  // 用户状态
  user_type: '' | 'admin' | 'user';       // 用户类型
}

interface UpdateStatusRequest {
  state: 'active' | 'disabled';  // 目标状态
  operator?: string;             // 操作人ID（可选）
  remark?: string;               // 操作备注（可选）
}

interface Request {
  code: number;
  data: Data;
  msg: string;
  [property: string]: any;
}

interface Data {
  pagination: Pagination;
  users: UserRaw[];
  [property: string]: any;
}

interface Pagination {
  hasMore: boolean;
  page: number;
  pageSize: number;
  total: number;
  [property: string]: any;
}

interface UserRaw {
  activeTime?: string;
  avatar?: string;
  createTime?: string;
  followerCount?: number;
  gender?: string;
  phone?: string;
  userId?: string;
  username?: string;
  userState?: string;
  userType?: string;
  workCount?: number;
  [property: string]: any;
}

/* ---------------- 常量定义 ---------------- */
const defaultAvatar = 'https://via.placeholder.com/120/cccccc/666666?text=头像';
const API_BASE_URL = 'http://localhost:8080';  // 后端接口基础地址

// 文本映射
const statusText = { active: '正常', disabled: '禁用' } as const;
const roleText = { admin: '管理员', user: '普通用户' } as const;
const genderText = { male: '男', female: '女', unknown: '未知' } as const;

/* ---------------- 响应式数据 ---------------- */
const filters = ref<FilterParams>({
  username: '',
  gender: '',
  followerCountMin: '',
  followerCountMax: '',
  workCountMin: '',
  workCountMax: '',
  userState: '',
  user_type: ''
});

const userList = ref<User[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const loading = ref(false);

/* ---------------- 计算属性 ---------------- */
const totalPages = computed(() => Math.ceil(total.value / pageSize.value));
const pageList = computed(() => Array.from({ length: totalPages.value }, (_, i) => i + 1));

/* ---------------- 工具函数 ---------------- */
const formatDate = (dateString: string) => {
  const date = new Date(dateString);
  return date.toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
};

const getUserGenderClass = (gender: string) => {
  switch(gender) {
    case 'male': return 'tag-blue';
    case 'female': return 'tag-pink';
    default: return 'tag-gray';
  }
};

const getUserRoleClass = (role: string) => {
  return role === 'admin' ? 'tag-purple' : 'tag-green';
};

const getUserStatusClass = (status: string) => {
  return status === 'active' ? 'tag-success' : 'tag-danger';
};

/* ---------------- 接口请求函数 ---------------- */
const fetchUserList = async () => {
  loading.value = true;
  try {
    const params = new URLSearchParams();
    
    // 添加筛选和分页参数（保持不变）
    if (filters.value.username) params.append('username', filters.value.username);
    if (filters.value.gender) params.append('gender', filters.value.gender);
    if (filters.value.followerCountMin) params.append('followerCountMin', filters.value.followerCountMin.toString());
    if (filters.value.followerCountMax) params.append('followerCountMax', filters.value.followerCountMax.toString());
    if (filters.value.workCountMin) params.append('workCountMin', filters.value.workCountMin.toString());
    if (filters.value.workCountMax) params.append('workCountMax', filters.value.workCountMax.toString());
    if (filters.value.userState) params.append('userState', filters.value.userState);
    if (filters.value.user_type) params.append('user_type', filters.value.user_type);
    
    params.append('page', currentPage.value.toString());
    params.append('pageSize', pageSize.value.toString());

    const response = await fetch(`${API_BASE_URL}/admin/management/users?${params.toString()}`, {
      method: 'GET',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      }
    });

    if (!response.ok) throw new Error(`HTTP错误：${response.status}`);

    // 重点调整：根据新的接口结构解析数据
    const result: Request = await response.json();
     if (result.code === 200) {
    // 从data中获取用户列表并正确映射
    userList.value = result.data.users.map(user => ({
      id: user.userId ? Number(user.userId) : 0,
      avatarUrl: user.avatar || defaultAvatar,
      username: user.username || '',
      phone: user.phone || '',
      gender: user.gender || 'unknown',
      userType: user.userType || 'user',
      status: user.userState || 'active',
      registerTime: user.createTime || '',
      followerCount: user.followerCount || 0,
      workCount: user.workCount || 0,
      loginTime: user.activeTime || '',
      // 为可选属性提供默认值或直接忽略
      updateTime: user.updateTime || ''
    }));
      
      // 处理分页信息
      total.value = result.data.pagination.total;
      currentPage.value = result.data.pagination.page;
      pageSize.value = result.data.pagination.pageSize;
    } else {
      ElMessage.error(result.msg || '获取用户列表失败');
    }
  } catch (error) {
    console.error('获取用户列表失败：', error);
    ElMessage.error('网络错误，无法连接到服务器');
  } finally {
    loading.value = false;
  }
};

// 定义与后端匹配的操作结果接口
interface UpdateUserStatusResponse {
  code: number;         // 状态码
  msg: string;          // 说明信息
  data: {
    userId: number;     // 目标用户ID
    oldState?: string;  // 旧状态（可选）
    newState: string;   // 新状态（必须）
    operateTime: string;// 操作时间（后端生成）
    operator?: number;  // 操作人（可选）
  };
  [property: string]: any;
}

// 修改updateUserStatus函数以匹配新的响应格式
const updateUserStatus = async (userId: number, newState: 'active' | 'disabled') => {
  loading.value = true;
  try {
    const requestBody: UpdateStatusRequest = {
      state: newState,
      operator: localStorage.getItem('userId') || 'system',
      remark: newState === 'disabled' ? '管理员手动禁用' : '管理员手动启用'
    };

    const response = await fetch(`${API_BASE_URL}/admin/management/users/${userId}/state`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token')}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`HTTP错误：${response.status}`);
    }

    // 按照新的响应格式解析数据
    const result: UpdateUserStatusResponse = await response.json();
    
    // 检查业务状态码（通常code为0或200表示成功）
    if (result.code === 200 || result.code === 0) {
      // 可以使用返回的data信息进行额外处理
      console.log(`用户${result.data.userId}状态已更新为${result.data.newState}`);
      ElMessage.success(result.msg || '状态更新成功');
      return true;
    } else {
      ElMessage.error(result.msg || '状态更新失败');
      return false;
    }
  } catch (error) {
    console.error('更新用户状态失败：', error);
    ElMessage.error('网络错误，无法更新用户状态');
    return false;
  } finally {
    loading.value = false;
  }
};

/* ---------------- 交互事件处理 ---------------- */
// 执行筛选
const handleFilter = () => {
  currentPage.value = 1; // 筛选后重置到第一页
  fetchUserList();
};

// 重置筛选条件
const resetFilter = () => {
  filters.value = {
    username: '',
    gender: '',
    followerCountMin: '',
    followerCountMax: '',
    workCountMin: '',
    workCountMax: '',
    userState: '',
    user_type: ''
  };
  currentPage.value = 1;
  fetchUserList();
  ElMessage({
    message: '筛选条件已重置',
    type: 'info',
    duration: 1500
  });
};

// 切换分页
const changePage = (page: number) => {
  if (page < 1 || page > totalPages.value || loading.value) return;
  currentPage.value = page;
  fetchUserList();
};

// 切换用户状态（启用/禁用）
const handleStatusToggle = async (user: User) => {
  const newState = user.status === 'active' ? 'disabled' : 'active';
  const actionText = newState === 'active' ? '启用' : '禁用';
  
  try {
    // 显示确认对话框
    await ElMessageBox.confirm(
      `确定要${actionText}用户【${user.username}】吗？`,
      `${actionText}确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );
    
    // 调用接口更新状态
    const success = await updateUserStatus(user.id, newState);
    if (success) {
      // 重新获取列表刷新数据
      fetchUserList();
    }
  } catch (error) {
    // 用户取消操作时触发
    ElMessage({
      message: `已取消${actionText}`,
      type: 'info',
      duration: 1500
    });
  }
};

/* ---------------- 页面初始化 ---------------- */
onMounted(() => {
  // 页面加载时获取用户列表
  fetchUserList();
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