<template>
  <section class="content-management-container">
    <!-- 页面头部 -->
 
    <!-- 筛选区域 -->
    <div class="filter-card">
      <div class="filter-body">
        <div class="filter-grid">
          <!-- 昵称搜索 -->
          <div class="filter-group">
            <label class="filter-label">昵称搜索</label>
            <el-input
              v-model="filters.username"
              placeholder="请输入用户昵称"
              clearable
              prefix-icon="el-icon-search"
            ></el-input>
          </div>

          <!-- 性别筛选 -->
          <div class="filter-group">
            <label class="filter-label">性别</label>
            <el-select
              v-model="filters.gender"
              placeholder="选择性别"
              clearable
            >
              <el-option value="" label="全部"></el-option>
              <el-option value="男" label="男"></el-option>
              <el-option value="女" label="女"></el-option>
              <el-option value="未知" label="未知"></el-option>
            </el-select>
          </div>

          <!-- 用户状态 -->
          <div class="filter-group">
            <label class="filter-label">状态</label>
            <el-select
              v-model="filters.userState"
              placeholder="选择状态"
              clearable
            >
              <el-option value="" label="全部"></el-option>
              <el-option value="正常" label="正常"></el-option>
              <el-option value="禁用" label="禁用"></el-option>
            </el-select>
          </div>

          <!-- 用户角色 -->
          <div class="filter-group">
            <label class="filter-label">角色</label>
            <el-select
              v-model="filters.userType"
              placeholder="选择角色"
              clearable
            >
              <el-option value="" label="全部"></el-option>
              <el-option value="管理员" label="管理员"></el-option>
              <el-option value="普通用户" label="普通用户"></el-option>
            </el-select>
          </div>
        </div>

        <!-- 数值范围筛选 -->
        <div class="filter-grid mt-20">
          <!-- 粉丝数范围 -->
          <div class="filter-group">
            <label class="filter-label">粉丝数范围</label>
            <div class="number-range">
              <el-input
                v-model.number="filters.followerCountMin"
                placeholder="最小值"
                type="number"
                min="0"
                clearable
                @input="validateIntValue('followerCountMin')"
              ></el-input>
              <span class="range-sep">-</span>
              <el-input
                v-model.number="filters.followerCountMax"
                placeholder="最大值"
                type="number"
                min="0"
                clearable
                @input="validateIntValue('followerCountMax')"
              ></el-input>
            </div>
          </div>

          <!-- 作品数范围 -->
          <div class="filter-group">
            <label class="filter-label">作品数范围</label>
            <div class="number-range">
              <el-input
                v-model.number="filters.workCountMin"
                placeholder="最小值"
                type="number"
                min="0"
                clearable
                @input="validateIntValue('workCountMin')"
              ></el-input>
              <span class="range-sep">-</span>
              <el-input
                v-model.number="filters.workCountMax"
                placeholder="最大值"
                type="number"
                min="0"
                clearable
                @input="validateIntValue('workCountMax')"
              ></el-input>
            </div>
          </div>
        </div>

        <div class="filter-actions">
          <button class="btn btn-primary" @click="handleQuery" :disabled="loading">
            <i class="el-icon-search"></i> 查询
          </button>
          <button class="btn btn-default" @click="resetFilter" :disabled="loading">
            <i class="el-icon-refresh"></i> 重置
          </button>
        </div>
      </div>
    </div>

    <!-- 用户列表区域 -->
    <div class="list-card">
      <div class="table-container" :key="currentPage">
        <table class="data-table">
          <thead>
            <tr class="table-header-row">
              <th>ID</th>
              <th>头像</th>
              <th>昵称</th>
              <th>注册电话</th>
              <th>性别</th>
              <th>角色</th>
              <th>粉丝数</th>
              <th>作品数</th>
              <th>账号创建时间</th>
              <th>活跃时间</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <!-- 加载状态 -->
            <tr v-if="loading" class="loading-row">
              <td colspan="12" class="loading-cell">
                <div class="loading-content">加载中...</div>
              </td>
            </tr>

            <!-- 空数据状态 -->
            <tr v-if="!loading && userList.length === 0" class="empty-row">
              <td colspan="12" class="empty-cell">
                <div class="empty-state">
                  <i class="el-icon-user-empty empty-icon"></i>
                  <p class="empty-text">暂无用户数据</p>
                </div>
              </td>
            </tr>

            <!-- 用户数据行 -->
            <tr
              v-for="(user, index) in userList"
              :key="user.id"
              class="table-body-row"
              :class="index % 2 === 0 ? 'row-even' : 'row-odd'"
            >
              <td class="table-cell">{{ user.id }}</td>
              <td class="table-cell">
                <img
                  :src="user.avatarUrl || defaultAvatar"
                  alt="用户头像"
                  class="cover-img"
                >
              </td>
              <td class="table-cell">{{ user.username }}</td>
              <td class="table-cell" style="color: #86909C !important;">{{ user.phone }}</td>
              <td class="table-cell">
                <span :class="['status-tag', getUserGenderTagClass(user.gender)]">
                  {{ user.gender }}
                </span>
              </td>
              <!-- 角色显示：改为圆圈标签 -->
              <td class="table-cell">
                <span 
                  :class="['role-circle-tag', { 'admin-tag': user.role === '管理员', 'user-tag': user.role === '普通用户' }]"
                >
                  {{ user.role }}
                </span>
              </td>
              <td class="table-cell" style="font-weight: 600; color: #1890ff;">
                {{ user.followerCount }}
              </td>
              <td class="table-cell" style="font-weight: 600; color: #1890ff;">
                {{ user.workCount }}
              </td>
              <td class="table-cell" style="color: #86909C !important;">{{ formatDate(user.createTime) }}</td>
              <td class="table-cell" style="color: #86909C !important;">{{ formatDate(user.activeTime) }}</td>
              <td class="table-cell">
                <span :class="['status-tag', getUserStatusTagClass(user.status)]">
                  {{ user.status }}
                </span>
              </td>
              <td class="table-cell operation-cell">
                <div class="operation-btn-group">
                  <button
                    class="btn btn-sm"
                    :class="user.status === '正常' ? 'btn-warning' : 'btn-success'"
                    @click="handleStatusToggle(user)"
                    :disabled="loading"
                  >
                    {{ user.status === '正常' ? '禁用账号' : '恢复正常' }}
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页组件 -->
      <div class="pagination-container">
        <div class="pagination-info">
          共 <strong>{{ total }}</strong> 条数据 | 
          第 <strong>{{ currentPage }}</strong> 页 | 
          每页 <strong>{{ pageSize }}</strong> 条
        </div>
        <div class="pagination-controls">
          <button
            class="pagination-btn"
            :disabled="currentPage === 1 || loading"
            @click="changePage(currentPage - 1)"
          >
            <i class="el-icon-arrow-left"></i> 上一页
          </button>
          <button
            class="pagination-btn"
            :disabled="currentPage === totalPages || loading"
            @click="changePage(currentPage + 1)"
          >
            下一页 <i class="el-icon-arrow-right"></i>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue';
import { ElMessageBox, ElMessage, ElInput, ElSelect, ElOption } from 'element-plus';

/* ---------------- 类型定义 ---------------- */
interface GetUserListRequest {
  code: number;
  data: {
    pagination: {
      hasMore: boolean;
      page: number;
      pageSize: number;
      total: number;
      [property: string]: any;
    };
    users: RawUser[];
    [property: string]: any;
  };
  msg: string;
  [property: string]: any;
}

interface RawUser {
  activeTime?: string;
  avatar?: string | null;
  createTime?: string;
  followerCount: number;
  gender: string;
  phone: string;
  userId: string;
  userState: string;
  userType: string;
  username: string;
  workCount: number;
  [property: string]: any;
}

interface UserStateUpdateDTO {
  state: string;
  operator: number;
  remark?: string;
}

interface UpdateStatusResponse {
  code: number;
  data: any;
  msg: string;
}

interface UserItem {
  id: number;
  avatarUrl: string;
  username: string;
  phone: string;
  gender: string;
  role: string;
  followerCount: number;
  workCount: number;
  createTime: string;
  activeTime: string;
  status: string;
}

interface FilterParams {
  username: string;
  gender: '' | '男' | '女' | '未知';
  userState: '' | '正常' | '禁用';
  userType: '' | '管理员' | '普通用户';
  followerCountMin: number | null;
  followerCountMax: number | null;
  workCountMin: number | null;
  workCountMax: number | null;
}

/* ---------------- 常量定义 ---------------- */
const defaultAvatar = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEyMCIgdmlld0JveD0iMCAwIDEyMCAxMjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPGNpcmNsZSBjeD0iNjAiIGN5PSI0MCIgcj0iMzAiIGZpbGw9IiNDMkNDREMiLz4KICA8Y2lyY2xlIGN4PSI2MCIgY3k9IjgwIiByPSIyMCIgZmlsbD0iIzY2NjY2NiIvPgogIDxwYXRoIGQ9Ik0yMCAxMDBjMC0xMS4wNDYgOC45NTQtMjAgMjAtMjBoODBjMTEuMDQ2IDAgMjAgOC45NTQgMjAgMjB2MCIgc3Ryb2tlPSIjMTg5MGZmIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgo8L3N2Zz4=';
const API_BASE_URL = '';
const STATUS_MAP = { '正常': '正常', '禁用': '禁用' };
const CURRENT_OPERATOR_ID = 901;

/* ---------------- 响应式数据 ---------------- */
const filters = ref<FilterParams>({
  username: '',
  gender: '',
  userState: '',
  userType: '',
  followerCountMin: null,
  followerCountMax: null,
  workCountMin: null,
  workCountMax: null
});
const userList = ref<UserItem[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const loading = ref(false);

/* ---------------- 计算属性 ---------------- */
const totalPages = computed(() => Math.ceil(total.value / pageSize.value));

/* ---------------- 工具函数 ---------------- */
const formatDate = (dateString: string) => {
  if (!dateString || dateString === '-') return '暂无';
  try {
    return new Date(dateString).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch {
    return '格式错误';
  }
};

// 获取性别标签样式
const getUserGenderTagClass = (gender: string) => {
  switch (gender) {
    case '男': return 'status-blue';
    case '女': return 'status-pink';
    default: return 'status-unknown';
  }
};

// 获取角色标签样式 - 已移除，改用行内class判断
// const getUserRoleTagClass = (role: string) => {
//   switch (role) {
//     case '管理员': return 'status-purple';
//     case '普通用户': return 'status-green';
//     default: return 'status-unknown';
//   }
// };

// 获取状态标签样式
const getUserStatusTagClass = (status: string) => {
  return status === '正常' ? 'status-normal' : 'status-rejected';
};

const validateIntValue = (key: string) => {
  const value = (filters.value as Record<string, any>)[key];
  if (value === null) return;
  
  const numValue = Number(value);
  if (isNaN(numValue)) {
    (filters.value as Record<string, any>)[key] = null;
    ElMessage.warning(`${key.replace(/([A-Z])/g, ' $1').trim()} 必须是数字`);
    return;
  }

  if (numValue > 2147483647) {
    (filters.value as Record<string, any>)[key] = 2147483647;
    ElMessage.warning(`${key.replace(/([A-Z])/g, ' $1').trim()} 不能超过2147483647`);
  } else if (numValue < 0) {
    (filters.value as Record<string, any>)[key] = 0;
    ElMessage.warning(`${key.replace(/([A-Z])/g, ' $1').trim()} 不能小于0`);
  }
};

/* ---------------- 接口请求函数 ---------------- */
const fetchUserList = async () => {
  loading.value = true;
  try {
    const requestBody = {
      username: filters.value.username,
      gender: filters.value.gender,
      userState: filters.value.userState,
      userType: filters.value.userType,
      followerCountMin: filters.value.followerCountMin !== null && filters.value.followerCountMin >= 0 ? Math.floor(filters.value.followerCountMin) : undefined,
      followerCountMax: filters.value.followerCountMax !== null && filters.value.followerCountMax >= 0 ? Math.floor(filters.value.followerCountMax) : undefined,
      workCountMin: filters.value.workCountMin !== null && filters.value.workCountMin >= 0 ? Math.floor(filters.value.workCountMin) : undefined,
      workCountMax: filters.value.workCountMax !== null && filters.value.workCountMax >= 0 ? Math.floor(filters.value.workCountMax) : undefined,
      page: currentPage.value,
      pageSize: pageSize.value
    };

    const response = await fetch(`${API_BASE_URL}/admin/management/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) throw new Error(`请求失败：${response.status} ${response.statusText}`);
    const result: GetUserListRequest = await response.json();

    if (result.code !== 200) {
      ElMessage.error(result.msg || '获取用户列表失败');
      userList.value = [];
      total.value = 0;
      return;
    }

    userList.value = result.data.users.map(rawUser => ({
      id: Number(rawUser.userId),
      avatarUrl: rawUser.avatar || defaultAvatar,
      username: rawUser.username || '未知用户',
      phone: rawUser.phone || '未绑定',
      gender: rawUser.gender || '未知',
      role: rawUser.userType || '普通用户',
      followerCount: rawUser.followerCount,
      workCount: rawUser.workCount,
      createTime: rawUser.createTime || '',
      activeTime: rawUser.activeTime || '',
      status: rawUser.userState || '正常'
    }));

    total.value = result.data.pagination.total;
    currentPage.value = result.data.pagination.page;
    pageSize.value = result.data.pagination.pageSize;
    ElMessage.success(`查询成功，共找到 ${total.value} 条用户数据`);

  } catch (error) {
    console.error('获取用户列表失败：', error);
    ElMessage.error(error instanceof Error ? error.message : '网络异常，无法获取用户数据');
    userList.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
};

const updateUserStatus = async (userId: number, newState: '正常' | '禁用'): Promise<boolean> => {
  if (!userId || isNaN(userId) || userId <= 0) {
    ElMessage.error('用户ID不合法，无法更新状态');
    return false;
  }

  loading.value = true;
  try {
    const requestBody: UserStateUpdateDTO = {
      state: STATUS_MAP[newState],
      operator: CURRENT_OPERATOR_ID,
      remark: newState === '禁用' ? `禁用用户${userId}：违规操作封禁` : `启用用户${userId}：恢复正常使用`
    };

    const response = await fetch(`${API_BASE_URL}/admin/management/users/${userId}/state`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
      },
      body: JSON.stringify(requestBody)
    });

    const responseText = await response.text();
    let result: UpdateStatusResponse;
    try {
      result = JSON.parse(responseText) as UpdateStatusResponse;
    } catch (e) {
      throw new Error(`后端响应格式错误：${responseText}`);
    }

    if (!response.ok) {
      const errorMsg = result?.msg || `状态更新失败：${response.status} ${response.statusText}`;
      throw new Error(errorMsg);
    }

    if (result.code === 0 || result.code === 200) {
      ElMessage.success(result.msg || `用户已${newState === '正常' ? '恢复正常' : '禁用'}`);
      return true;
    } else {
      ElMessage.error(result.msg || '状态更新失败');
      return false;
    }

  } catch (error) {
    console.error('更新用户状态失败：', error);
    const errorMessage = error instanceof Error ? error.message : '网络异常，操作失败';
    ElMessage.error(`操作失败：${errorMessage}`);
    
    if (errorMessage.includes('用户不存在')) ElMessage.warning('该用户已被删除或不存在');
    else if (errorMessage.includes('状态值不合法')) ElMessage.warning('状态值错误，只能是"正常"或"禁用"');
    else if (errorMessage.includes('当前状态已为')) ElMessage.warning('无需重复更新，用户状态未变化');
    
    return false;
  } finally {
    loading.value = false;
  }
};

/* ---------------- 交互事件处理 ---------------- */
const handleQuery = () => {
  currentPage.value = 1;
  fetchUserList();
  ElMessage.info('正在查询用户数据...');
};

const resetFilter = () => {
  filters.value = {
    username: '',
    gender: '',
    userState: '',
    userType: '',
    followerCountMin: null,
    followerCountMax: null,
    workCountMin: null,
    workCountMax: null
  };
  currentPage.value = 1;
  fetchUserList();
  ElMessage.success('筛选条件已重置，显示全部用户');
};

const changePage = (page: number) => {
  if (page < 1 || page > totalPages.value || loading.value) return;
  currentPage.value = page;
  fetchUserList();
};

const handleStatusToggle = async (user: UserItem) => {
  const newState = user.status === '正常' ? '禁用' : '正常';
  const actionText = newState === '正常' ? '恢复正常' : '禁用账号';
  const confirmText = newState === '正常'
    ? `确定要恢复用户【${user.username}】的账号正常使用吗？`
    : `确定要禁用用户【${user.username}】的账号吗？禁用后该用户将无法登录和使用平台功能。`;

  try {
    await ElMessageBox.confirm(
      confirmText,
      `${actionText}确认`,
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: newState === '禁用' ? 'warning' : 'info',
        closeOnClickModal: false,
        draggable: true
      }
    );

    const success = await updateUserStatus(user.id, newState);
    if (success) fetchUserList();
  } catch (error) {
    if (error !== 'cancel') ElMessage.error('操作失败，请重试');
    else ElMessage.info(`已取消${actionText}操作`);
  }
};

/* ---------------- 页面初始化 ---------------- */
onMounted(() => fetchUserList());
</script>

<style scoped>
/* 基础样式 - 完全沿用内容管理界面风格 */
.content-management-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.page-header {
  margin-bottom: 20px;
}

.page-title {
  margin: 0 0 8px 0;
  font-size: 24px;
  color: #333;
}

.page-desc {
  margin: 0;
  color: #666;
  font-size: 14px;
}

/* 筛选区域 */
.filter-card {
  background: white;
  padding: 16px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
}

.filter-grid {
  display: flex;
  gap: 16px;
  margin-bottom: 16px;
  flex-wrap: wrap;
}

.mt-20 {
  margin-top: 20px;
}

.filter-group {
  display: flex;
  flex-direction: column;
  min-width: 200px;
  flex: 1;
}

.filter-label {
  margin-bottom: 8px;
  color: #666;
  font-size: 14px;
  font-weight: 500;
}

.number-range {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.number-range .el-input {
  flex: 1;
}

.range-sep {
  color: #999;
  margin: 0 8px;
}

.filter-actions {
  display: flex;
  gap: 10px;
  margin-top: 16px;
}

/* 列表样式 */
.list-card {
  background: white;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.05);
  overflow: hidden;
}

.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
}

.table-header-row {
  background-color: #f5f7fa;
}

.table-header-row th {
  padding: 12px 16px;
  text-align: left;
  font-weight: 600;
  color: #333;
  border-bottom: 1px solid #eee;
  font-size: 14px;
}

.table-body-row td {
  padding: 12px 16px;
  border-bottom: 1px solid #eee;
  vertical-align: middle;
  font-size: 14px;
  color: #333;
}

.row-even {
  background-color: #f9f9f9;
}

.row-odd {
  background-color: white;
}

/* 头像样式 */
.cover-img {
  width: 44px;
  height: 44px;
  object-fit: cover;
  border-radius: 50%;
  cursor: pointer;
  transition: transform 0.2s;
  border: 1px solid #eee;
}

.cover-img:hover {
  transform: scale(1.05);
}

/* 状态标签样式 - 扩展用户管理专用样式 */
.status-tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: white;
  font-weight: 500;
}

.status-normal {
  background-color: #52c41a;
}

.status-rejected {
  background-color: #ff4d4f;
}

.status-unknown {
  background-color: #8c8c8c;
}

.status-blue {
  background-color: #1890ff;
}

.status-pink {
  background-color: #f73164;
}

.status-purple {
  background-color: #722ed1;
}

.status-green {
  background-color: #00b42a;
}

/* 角色圆圈标签样式 - 核心新增样式 */
.role-circle-tag {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  padding: 0 10px;
  height: 24px;
  border-radius: 12px;
  border: 1px solid #d9d9d9;
  font-size: 12px;
  font-weight: 500;
}

/* 普通用户：黑色字体 */
.user-tag {
  color: #333;
  border-color: #d9d9d9;
}

/* 管理员：橙色字体 */
.admin-tag {
  color: #faad14;
  border-color: #faad14;
}

/* 操作按钮样式 */
.operation-btn-group {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 4px;
}

.btn {
  padding: 8px 16px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
  margin-left: 8px;
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 4px;
}

.btn:first-child {
  margin-left: 0;
}

.btn-sm {
  padding: 4px 8px;
  font-size: 12px;
  margin-left: 4px;
}

.btn-primary {
  background-color: #1890ff;
  color: white;
}

.btn-primary:hover {
  background-color: #40a9ff;
}

.btn-success {
  background-color: #52c41a;
  color: white;
}

.btn-success:hover {
  background-color: #73d13d;
}

.btn-warning {
  background-color: #faad14;
  color: white;
}

.btn-warning:hover {
  background-color: #ffc53d;
}

.btn-danger {
  background-color: #ff4d4f;
  color: white;
}

.btn-danger:hover {
  background-color: #ff7875;
}

.btn-default {
  background-color: #f5f5f5;
  color: #333;
  border: 1px solid #ddd;
}

.btn-default:hover {
  background-color: #e8e8e8;
}

/* 空状态和加载状态 */
.empty-row td, .loading-row td {
  text-align: center;
  padding: 40px 0;
}

.empty-state {
  display: flex;
  flex-direction: column;
  align-items: center;
  color: #999;
}

.empty-icon {
  font-size: 48px;
  margin-bottom: 16px;
}

.empty-text {
  font-size: 14px;
}

.loading-content {
  color: #666;
  font-size: 14px;
}

/* 分页样式 */
.pagination-container {
  padding: 16px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-top: 1px solid #eee;
}

.pagination-info {
  color: #666;
  font-size: 14px;
}

.pagination-controls {
  display: flex;
  gap: 8px;
}

.pagination-btn {
  padding: 6px 12px;
  border: 1px solid #ddd;
  background-color: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
  display: inline-flex;
  align-items: center;
  gap: 4px;
}

.pagination-btn:hover:not(:disabled) {
  border-color: #1890ff;
  color: #1890ff;
}

.pagination-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 禁用状态样式 */
.btn:disabled,
.pagination-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .filter-grid {
    flex-direction: column;
    gap: 12px;
  }
  
  .filter-group {
    min-width: 100%;
  }
  
  .table-container {
    padding: 0 12px;
  }
  
  .table-body-row td {
    padding: 8px 4px;
    font-size: 12px;
  }
  
  .cover-img {
    width: 36px;
    height: 36px;
  }
  
  .status-tag {
    padding: 1px 6px;
    font-size: 11px;
  }

  .role-circle-tag {
    padding: 0 8px;
    height: 20px;
    font-size: 11px;
    border-radius: 10px;
  }
  
  .btn-sm {
    padding: 2px 6px;
    font-size: 11px;
  }
  
  .pagination-container {
    flex-direction: column;
    gap: 10px;
    align-items: flex-start;
  }
  
  .pagination-controls {
    width: 100%;
    justify-content: space-between;
  }
}
</style>