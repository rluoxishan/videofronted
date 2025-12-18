<template>
  <section id="user-management" class="user-management-container">
    <!-- 页面标题区域 -->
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
                <option value="男">男</option>
                <option value="女">女</option>
                <option value="未知">未知</option>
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
                max="2147483647"
                @input="validateIntValue('followerCountMin')"
              >
              <span class="range-separator">-</span>
              <input
                type="number"
                v-model="filters.followerCountMax"
                placeholder="最大"
                class="range-input"
                min="0"
                max="2147483647"
                @input="validateIntValue('followerCountMax')"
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
                max="2147483647"
                @input="validateIntValue('workCountMin')"
              >
              <span class="range-separator">-</span>
              <input
                type="number"
                v-model="filters.workCountMax"
                placeholder="最大"
                class="range-input"
                min="0"
                max="2147483647"
                @input="validateIntValue('workCountMax')"
              >
            </div>
          </div>

          <!-- 用户状态 -->
          <div class="filter-group">
            <label class="filter-label">状态</label>
            <div class="select-wrapper">
              <select v-model="filters.userState" class="custom-select">
                <option value="">全部</option>
                <option value="正常">正常</option>
                <option value="禁用">禁用</option>
              </select>
            </div>
          </div>

          <!-- 用户角色 -->
          <div class="filter-group">
            <label class="filter-label">角色</label>
            <div class="select-wrapper">
              <select v-model="filters.userType" class="custom-select">
                <option value="">全部</option>
                <option value="管理员">管理员</option>
                <option value="普通用户">普通用户</option>
              </select>
            </div>
          </div>
        </div>

        <!-- 筛选操作按钮 -->
        <div class="filter-actions">
          <button class="btn btn-primary" @click="handleQuery" :disabled="loading">
            <i class="fa fa-search"></i> 查询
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
            <tr v-if="loading" class="empty-row">
              <td colspan="12" class="empty-cell">
                <div class="empty-state">
                  <i class="fa fa-spinner fa-spin empty-icon"></i>
                  <p class="empty-text">加载中...</p>
                </div>
              </td>
            </tr>

            <!-- 空数据状态 -->
            <tr v-if="!loading && userList.length === 0" class="empty-row">
              <td colspan="12" class="empty-cell">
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
              <!-- 1. 电话号码 - 强制灰色 -->
              <td class="table-cell" style="color: #86909C !important;">{{ user.phone }}</td>
              <td class="table-cell">
                <span :class="['tag', getUserGenderClass(user.gender)]">
                  {{ user.gender }}
                </span>
              </td>
              <!-- 2. 角色 - 强制灰色 【修正：参数传 user.role 而不是 user.gender】 -->
              <td class="table-cell">
                <span :class="['tag', getUserRoleClass(user.role)]" style="color: #86909C !important;">
                  {{ user.role }}
                </span>
              </td>
              <td class="table-cell" style="font-weight: 600; color: #165DFF;">
                {{ user.followerCount }}
              </td>
              <td class="table-cell" style="font-weight: 600; color: #165DFF;">
                {{ user.workCount }}
              </td>
              <!-- 3. 账号创建时间 - 强制灰色 -->
              <td class="table-cell" style="color: #86909C !important;">{{ formatDate(user.createTime) }}</td>
              <!-- 4. 活跃时间 - 强制灰色 -->
              <td class="table-cell" style="color: #86909C !important;">{{ formatDate(user.activeTime) }}</td>
              <!-- 5. 状态 - 正常绿色 / 禁用红色 【内联样式强制覆盖】 -->
              <td class="table-cell">
                <span
                  :class="['tag', getUserStatusClass(user.status)]"
                  :style="user.status === '正常' ? 'color: #00B42A !important;' : 'color: #F53F3F !important;'"
                >
                  {{ user.status }}
                </span>
              </td>
              <td class="table-cell operation-cell">
                <div class="operation-buttons">
                  <!-- 禁用/启用按钮 -->
                  <button
                    class="btn btn-icon"
                    :class="user.status === '正常' ? 'btn-orange' : 'btn-success'"
                    @click="handleStatusToggle(user)"
                    :title="user.status === '正常' ? '禁用账号' : '恢复正常'"
                    :disabled="loading"
                  >
                    <i :class="user.status === '正常' ? 'el-icon-lock' : 'el-icon-unlock'"></i>
                    <span class="btn-text">{{ user.status === '正常' ? '禁用账号' : '恢复正常' }}</span>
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

/* ---------------- 类型定义 ---------------- */
// POST接口返回类型
interface GetUserListRequest {
  code: number;
  data: GetUserListData;
  msg: string;
  [property: string]: any;
}

interface GetUserListData {
  pagination: Pagination;
  users: RawUser[];
  [property: string]: any;
}

interface Pagination {
  hasMore: boolean;
  page: number;
  pageSize: number;
  total: number;
  [property: string]: any;
}

interface RawUser {
  activeTime?: string; // 活跃时间
  avatar?: string | null; // 头像
  createTime?: string; // 账号创建时间
  followerCount: number; // 粉丝数
  gender: string; // 性别
  phone: string; // 注册电话
  userId: string; // ID
  userState: string; // 状态
  userType: string; // 角色（管理员/普通用户）
  username: string; // 昵称
  workCount: number; // 作品数
  [property: string]: any;
}

// 适配后端的UserStateUpdateDTO
interface UserStateUpdateDTO {
  state: string;       // 目标状态：enabled/disabled（后端注释）或 正常/禁用（业务逻辑）
  operator: number;    // 操作人ID（必填，Integer类型）
  remark?: string;     // 操作备注（可选）
}

// PUT响应类型
interface UpdateStatusResponse {
  code: number;        // 业务码（0/200表示成功）
  data: any;
  msg: string;         // 提示信息
}

// 前端内部用户类型 - 新增role字段
interface UserItem {
  id: number; // ID
  avatarUrl: string; // 头像
  username: string; // 昵称
  phone: string; // 注册电话
  gender: string; // 性别
  role: string; // 角色（新增：管理员/普通用户）
  followerCount: number; // 粉丝数
  workCount: number; // 作品数
  createTime: string; // 账号创建时间
  activeTime: string; // 活跃时间
  status: string; // 状态（正常/禁用）
}

// 筛选条件类型
interface FilterParams {
  username: string; // 昵称
  gender: '' | '男' | '女' | '未知'; // 性别
  userState: '' | '正常' | '禁用'; // 状态
  userType: '' | '管理员' | '普通用户'; // 角色
  followerCountMin: number | null; // 粉丝数最小
  followerCountMax: number | null; // 粉丝数最大
  workCountMin: number | null; // 作品数最小
  workCountMax: number | null; // 作品数最大
}

/* ---------------- 常量定义 ---------------- */
// base64格式的默认头像（无外部依赖）
const defaultAvatar = 'data:image/svg+xml;base64,PHN2ZyB3aWR0aD0iMTIwIiBoZWlnaHQ9IjEyMCIgdmlld0JveD0iMCAwIDEyMCAxMjAiIGZpbGw9Im5vbmUiIHhtbG5zPSJodHRwOi8vd3d3LnczLm9yZy8yMDAwL3N2ZyI+CiAgPGNpcmNsZSBjeD0iNjAiIGN5PSI0MCIgcj0iMzAiIGZpbGw9IiNDMkNDREMiLz4KICA8Y2lyY2xlIGN4PSI2MCIgY3k9IjgwIiByPSIyMCIgZmlsbD0iIzY2NjY2NiIvPgogIDxwYXRoIGQ9Ik0yMCAxMDBjMC0xMS4wNDYgOC45NTQtMjAgMjAtMjBoODBjMTEuMDQ2IDAgMjAgOC45NTQgMjAgMjB2MCIgc3Ryb2tlPSIjMTY1REZGIiBzdHJva2Utd2lkdGg9IjIiIHN0cm9rZS1saW5lY2FwPSJyb3VuZCIvPgo8L3N2Zz4=';
// 替换为你的实际后端接口地址
const API_BASE_URL = '';

// 状态映射：前端显示值 -> 后端接收值（根据后端代码调整）
const STATUS_MAP = {
  '正常': '正常',
  '禁用': '禁用'
};

// 模拟当前登录管理员ID（实际项目中从登录态/本地存储获取）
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
const pageList = computed(() => Array.from({ length: totalPages.value }, (_, i) => i + 1));

/* ---------------- 工具函数 ---------------- */
/**
 * 格式化日期
 * @param dateString 日期字符串
 * @returns 格式化后的日期
 */
const formatDate = (dateString: string) => {
  if (!dateString || dateString === '-') return '暂无';
  try {
    const date = new Date(dateString);
    return date.toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    });
  } catch (error) {
    return '格式错误';
  }
};

/**
 * 获取性别标签样式类
 * @param gender 性别
 * @returns 样式类名
 */
const getUserGenderClass = (gender: string) => {
  switch (gender) {
    case '男': return 'tag-blue';
    case '女': return 'tag-pink';
    default: return 'tag-gray';
  }
};

/**
 * 获取角色标签样式类（新增）
 * @param role 角色
 * @returns 样式类名
 */
const getUserRoleClass = (role: string) => {
  switch (role) {
    case '管理员': return 'tag-purple'; // 紫色标签标识管理员
    case '普通用户': return 'tag-green'; // 绿色标签标识普通用户
    default: return 'tag-gray'; // 灰色标签标识未知角色
  }
};

/**
 * 获取状态标签样式类
 * @param status 状态
 * @returns 样式类名
 */
const getUserStatusClass = (status: string) => {
  return status === '正常' ? 'tag-success' : 'tag-danger';
};

/**
 * 验证数值输入的合法性
 * @param key 筛选条件key
 */
const validateIntValue = (key: 'followerCountMin' | 'followerCountMax' | 'workCountMin' | 'workCountMax') => {
  const filterRef = filters.value as Record<string, number | null | string>;
  const value = filterRef[key] as number | null;

  if (value === null) return;

  const numValue = Number(value);
  if (isNaN(numValue)) {
    filterRef[key] = null;
    ElMessage.warning(`${key.replace(/([A-Z])/g, ' $1').trim()} 必须是数字`);
    return;
  }

  if (numValue > 2147483647) {
    filterRef[key] = 2147483647;
    ElMessage.warning(`${key.replace(/([A-Z])/g, ' $1').trim()} 不能超过2147483647`);
  } else if (numValue < 0) {
    filterRef[key] = 0;
    ElMessage.warning(`${key.replace(/([A-Z])/g, ' $1').trim()} 不能小于0`);
  }

  filters.value = {
    ...filters.value,
    [key]: filterRef[key] as number | null
  };
};

/* ---------------- 接口请求函数 ---------------- */
/**
 * 获取用户列表（POST请求）
 */
const fetchUserList = async () => {
  loading.value = true;
  try {
    // 构造POST请求体
    const requestBody = {
      // 基础筛选参数
      username: filters.value.username,
      gender: filters.value.gender,
      userState: filters.value.userState,
      userType: filters.value.userType,
      // 粉丝数筛选（空值不传递）
      followerCountMin: filters.value.followerCountMin !== null && filters.value.followerCountMin >= 0
        ? Math.floor(filters.value.followerCountMin)
        : undefined,
      followerCountMax: filters.value.followerCountMax !== null && filters.value.followerCountMax >= 0
        ? Math.floor(filters.value.followerCountMax)
        : undefined,
      // 作品数筛选（空值不传递）
      workCountMin: filters.value.workCountMin !== null && filters.value.workCountMin >= 0
        ? Math.floor(filters.value.workCountMin)
        : undefined,
      workCountMax: filters.value.workCountMax !== null && filters.value.workCountMax >= 0
        ? Math.floor(filters.value.workCountMax)
        : undefined,
      // 分页参数
      page: currentPage.value,
      pageSize: pageSize.value
    };

    // POST请求配置
    const response = await fetch(`${API_BASE_URL}/admin/management/users`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`
      },
      body: JSON.stringify(requestBody)
    });

    if (!response.ok) {
      throw new Error(`请求失败：${response.status} ${response.statusText}`);
    }

    const result: GetUserListRequest = await response.json();

    if (result.code !== 200) {
      ElMessage.error(result.msg || '获取用户列表失败');
      userList.value = [];
      total.value = 0;
      return;
    }

    // 数据映射 - 新增role字段赋值
    userList.value = result.data.users.map(rawUser => ({
      id: Number(rawUser.userId),
      avatarUrl: rawUser.avatar || defaultAvatar,
      username: rawUser.username || '未知用户',
      phone: rawUser.phone || '未绑定',
      gender: rawUser.gender || '未知',
      role: rawUser.userType || '普通用户', // 新增：角色字段，默认普通用户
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

/**
 * 更新用户状态（适配后端UserStateUpdateDTO）
 * @param userId 用户ID（Long类型）
 * @param newState 目标状态（前端显示的"正常"/"禁用"）
 * @returns 是否成功
 */
const updateUserStatus = async (userId: number, newState: '正常' | '禁用'): Promise<boolean> => {
  // 1. 前置校验：用户ID合法性
  if (!userId || isNaN(userId) || userId <= 0) {
    ElMessage.error('用户ID不合法，无法更新状态');
    return false;
  }

  // 2. 校验操作人ID（必填）
  let operatorId = CURRENT_OPERATOR_ID;
  // 实际项目中从本地存储读取：
  // const operatorIdStr = localStorage.getItem('operatorId') || localStorage.getItem('userId');
  // if (!operatorIdStr || isNaN(Number(operatorIdStr))) {
  //   ElMessage.error('当前登录管理员ID不存在，无法执行操作');
  //   return false;
  // }
  // operatorId = Number(operatorIdStr);

  loading.value = true;
  try {
    // 3. 构造符合后端DTO的请求体
    const requestBody: UserStateUpdateDTO = {
      state: STATUS_MAP[newState], // 映射为后端需要的状态值
      operator: operatorId, // 操作人ID（必填，数字类型）
      remark: newState === '禁用' ? `禁用用户${userId}：违规操作封禁` : `启用用户${userId}：恢复正常使用`
    };

    console.log('更新用户状态请求参数：', {
      userId,
      requestBody
    });

    // 4. 发送PUT请求（后端接口路径需确认，通常是 /users/{userId}/state）
    const response = await fetch(`${API_BASE_URL}/admin/management/users/${userId}/state`, {
      method: 'PUT',
      headers: {
        'Content-Type': 'application/json; charset=utf-8',
        'Authorization': `Bearer ${localStorage.getItem('token') || ''}`,
        'Accept': 'application/json'
      },
      body: JSON.stringify(requestBody)
    });

    // 5. 解析响应
    const responseText = await response.text();
    let result: UpdateStatusResponse;
    try {
      result = JSON.parse(responseText) as UpdateStatusResponse;
    } catch (e) {
      throw new Error(`后端响应格式错误：${responseText}`);
    }

    // 6. 处理响应状态
    if (!response.ok) {
      // 后端抛出的异常会返回400/500，解析错误信息
      const errorMsg = result?.msg || `状态更新失败：${response.status} ${response.statusText}`;
      throw new Error(errorMsg);
    }

    // 7. 业务成功判断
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

    // 适配后端抛出的异常提示
    if (errorMessage.includes('用户不存在')) {
      ElMessage.warning('该用户已被删除或不存在');
    } else if (errorMessage.includes('状态值不合法')) {
      ElMessage.warning('状态值错误，只能是"正常"或"禁用"');
    } else if (errorMessage.includes('当前状态已为')) {
      ElMessage.warning('无需重复更新，用户状态未变化');
    }
    return false;
  } finally {
    loading.value = false;
  }
};

/* ---------------- 交互事件处理 ---------------- */
/**
 * 处理查询按钮点击
 */
const handleQuery = () => {
  currentPage.value = 1;
  fetchUserList();
  ElMessage.info('正在查询用户数据...');
};

/**
 * 处理重置按钮点击
 */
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

/**
 * 处理分页切换
 * @param page 目标页码
 */
const changePage = (page: number) => {
  if (page < 1 || page > totalPages.value || loading.value) return;
  currentPage.value = page;
  fetchUserList();
};

/**
 * 处理状态切换（禁用/启用）
 * @param user 用户信息
 */
const handleStatusToggle = async (user: UserItem) => {
  const newState = user.status === '正常' ? '禁用' : '正常';
  const actionText = newState === '正常' ? '恢复正常' : '禁用账号';
  const confirmText = newState === '正常'
    ? `确定要恢复用户【${user.username}】的账号正常使用吗？`
    : `确定要禁用用户【${user.username}】的账号吗？禁用后该用户将无法登录和使用平台功能。`;

  try {
    // 弹出确认提示框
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

    // 调用更新接口
    const success = await updateUserStatus(user.id, newState);
    if (success) {
      // 刷新列表
      fetchUserList();
    }
  } catch (error) {
    // 处理取消操作
    if (error !== 'cancel') {
      ElMessage.error('操作失败，请重试');
    } else {
      ElMessage.info(`已取消${actionText}操作`);
    }
  }
};

/* ---------------- 页面初始化 ---------------- */
onMounted(() => {
  // 页面加载时默认查询全部用户
  fetchUserList();
});
</script>


<style scoped>
/* 全局样式变量 */
:root {
  --radius-sm: 4px;
  --radius-md: 6px;
  --radius-lg: 8px;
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
  --bg-page: #f5f7fa;
  --bg-card: #FFFFFF;
  --bg-hover: #F8F9FA;

  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.1);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.15);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.2);
}

/* 页面容器 */
.user-management-container {
  padding: 24px;
  background-color: var(--bg-page);
  min-height: calc(100vh - 60px);
}

/* 卡片阴影样式 */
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

/* 页面标题 */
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

/* 筛选条件区域 */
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

/* 输入框样式 */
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

.input-icon {
  position: absolute;
  left: 14px;
  top: 50%;
  transform: translateY(-50%);
  font-size: 16px;
  color: #165DFF !important;
}

/* 范围输入框 */
.range-inputs {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.range-input {
  flex: 1;
  height: 42px;
  padding: 0 16px;
  border: 2px solid #E5E6EB;
  border-radius: 6px;
  font-size: 14px;
  color: #1D2129;
  background-color: #FFFFFF;
  transition: all 0.2s ease;
  outline: none;
  min-width: 0;
}

.range-input:focus {
  border-color: #165DFF !important;
  box-shadow: 0 0 0 3px rgba(22, 93, 255, 0.1) !important;
}

.range-separator {
  color: #86909C;
  font-size: 14px;
  font-weight: 600;
}

/* 下拉选择框 */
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

/* 筛选按钮 */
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

/* 列表区域 */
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

/* 表格样式 */
.table-container {
  overflow-x: auto;
  padding: 0 24px;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
  margin: 24px 0;
}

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

/* 表格行样式 */
.table-body-row {
  transition: all var(--transition-fast);
}

.table-body-row:hover {
  background-color: #d9f7e0 !important;
  transform: scale(1.005);
}

.row-block-light {
  background-color: #f9fafc !important;
}

.row-block-dark {
  background-color: #eef1f5 !important;
}

.table-cell {
  padding: 18px 16px;
  text-align: left;
  border-bottom: 1px solid var(--border-normal);
  color: var(--text-primary);
  vertical-align: middle;
  white-space: nowrap;
}

/* 头像样式 */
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

/* 标签样式 */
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
  border-color: var(--success-color);
}

.tag-danger {
  background-color: var(--danger-light);
  border-color: var(--danger-color);
}

.tag-purple {
  background-color: var(--purple-light);
  border-color: var(--purple-color);
}

.tag-green {
  background-color: var(--green-light);
  border-color: var(--green-color);
}

.tag-blue {
  background-color: var(--blue-light);
  border-color: var(--blue-color);
}

.tag-pink {
  background-color: var(--pink-light);
  border-color: var(--pink-color);
}

.tag-gray {
  background-color: var(--gray-light);
  border-color: var(--gray-color);
}

/* 操作列样式 */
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
  width: 100px !important;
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

.operation-buttons .btn-orange:hover {
  background-color: #E67000 !important;
  transform: translateY(-1px);
}

.operation-buttons .btn-success:hover {
  background-color: #009A24 !important;
  transform: translateY(-1px);
}

/* 空状态样式 */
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

/* 分页样式 */
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 24px;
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

/* 加载中动画优化 */
.fa-spinner {
  animation: spin 1s linear infinite;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 禁用状态样式 */
.btn:disabled,
.pagination-btn:disabled,
.pagination-number-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

/* 修复element图标字体问题（移除了speak属性） */
:deep(.el-icon) {
  font-family: "element-icons" !important;
  font-style: normal;
  font-weight: normal;
  font-variant: normal;
  text-transform: none;
  line-height: 1;
  vertical-align: baseline;
  display: inline-block;
  -webkit-font-smoothing: antialiased;
  -moz-osx-font-smoothing: grayscale;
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
    margin-bottom: 12px;
  }

  .pagination-controls {
    width: 100%;
    justify-content: center;
  }

  .pagination-numbers {
    flex-wrap: wrap;
    justify-content: center;
  }

  /* 移动端表格优化 */
  .table-container {
    padding: 0 12px;
  }

  .table-cell {
    padding: 12px 8px;
    font-size: 13px;
  }

  .avatar {
    width: 36px;
    height: 36px;
  }

  .tag {
    padding: 4px 10px;
    font-size: 12px;
  }

  .operation-buttons .btn-icon {
    width: 80px !important;
    height: 36px !important;
    font-size: 12px !important;
  }
}
</style>