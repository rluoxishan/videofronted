<template>
  <section class="content-management-container">
    <!-- 详情弹窗 -->
    <div class="detail-modal-overlay" v-if="detailVisible">
      <div class="detail-modal">
        <div class="detail-modal-header">
          <div class="header-left">
            <h2 class="detail-title">{{ currentContent?.content || '作品详情' }}</h2>
            <p class="detail-subtitle">ID: {{ currentContent?.id || '无' }}</p>
          </div>
          <button class="close-btn" @click="detailVisible = false">
            <i class="el-icon-close"></i>
          </button>
        </div>
        <div class="detail-modal-body">
          <div class="detail-content-wrapper">
            <div class="detail-sidebar">
              <div class="cover-container">
                <img 
                  :src="currentContent?.resources?.[0]?.url || defaultCover" 
                  alt="作品封面" 
                  class="detail-cover"
                >
                <div class="cover-overlay">
                  <span class="category-tag">{{ currentContent?.tags?.[0]?.name || '未分类' }}</span>
                </div>
              </div>
              <div class="info-card">
                <h3 class="info-card-title">作品信息</h3>
                <ul class="info-list">
                  <li class="info-item">
                    <span class="info-label">作者</span>
                    <span class="info-value">{{ getAuthorText(currentContent?.publisher) }}</span>
                  </li>
                  <li class="info-item">
                    <span class="info-label">发布时间</span>
                    <span class="info-value">{{ formatDate(currentContent?.publish_time) }}</span>
                  </li>
                  <li class="info-item">
                    <span class="info-label">状态</span>
                    <span class="info-value">
                      <span :class="['tag', getStatusTagClass(currentContent?.status_1)]">
                        {{ getStatusText(currentContent?.status_1) }}
                      </span>
                    </span>
                  </li>
                  <li class="info-item">
                    <span class="info-label">点赞数</span>
                    <span class="info-value">{{ currentContent?.like_count || 0 }}</span>
                  </li>
                  <li class="info-item">
                    <span class="info-label">评论数</span>
                    <span class="info-value">{{ currentContent?.comment_count || 0 }}</span>
                  </li>
                  <li class="info-item">
                    <span class="info-label">浏览数</span>
                    <span class="info-value">{{ currentContent?.view_count || 0 }}</span>
                  </li>
                  <li class="info-item">
                    <span class="info-label">收藏数</span>
                    <span class="info-value">{{ currentContent?.collect_count || 0 }}</span>
                  </li>
                </ul>
              </div>
            </div>
            <div class="detail-main">
              <div class="detail-section">
                <h3 class="section-title">
                  <i class="el-icon-tags"></i> 作品标签
                </h3>
                <div class="tag-list">
                  <span v-for="tag in currentContent?.tags || []" :key="tag.id" class="tag tag-info">{{ tag.name }}</span>
                  <span v-if="!(currentContent?.tags && currentContent.tags.length)" class="empty-text">暂无标签</span>
                </div>
              </div>
              <div class="detail-section">
                <h3 class="section-title">
                  <i class="el-icon-data-analysis"></i> 数据统计
                </h3>
                <div class="stats-grid">
                  <div class="stat-item">
                    <span class="stat-value">{{ currentContent?.like_count || 0 }}</span>
                    <span class="stat-label">点赞数</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value">{{ currentContent?.comment_count || 0 }}</span>
                    <span class="stat-label">评论数</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value">{{ currentContent?.view_count || 0 }}</span>
                    <span class="stat-label">浏览数</span>
                  </div>
                  <div class="stat-item">
                    <span class="stat-value">{{ currentContent?.collect_count || 0 }}</span>
                    <span class="stat-label">收藏数</span>
                  </div>
                </div>
              </div>
              <div class="detail-section">
                <h3 class="section-title">
                  <i class="el-icon-timer"></i> 操作日志
                </h3>
                <div class="log-list">
                  <div class="log-item" v-if="currentContent?.publish_time">
                    <span class="log-time">{{ formatDate(currentContent.publish_time) }}</span>
                    <span class="log-action">作品创建/发布</span>
                    <span class="log-operator">{{ getAuthorText(currentContent.publisher) }}</span>
                  </div>
                  <div class="log-item" v-if="currentContent?.status_1 === 1">
                    <span class="log-time">{{ formatDate(new Date(Date.now() - 86400000).toISOString()) }}</span>
                    <span class="log-action">审核通过/允许发布</span>
                    <span class="log-operator">管理员</span>
                  </div>
                  <div class="log-item" v-if="currentContent?.status_1 === 2">
                    <span class="log-time">{{ formatDate(new Date(Date.now() - 43200000).toISOString()) }}</span>
                    <span class="log-action">审核驳回</span>
                    <span class="log-operator">管理员</span>
                  </div>
                  <div class="log-item" v-if="currentContent?.rejectReason">
                    <span class="log-time">{{ formatDate(new Date(Date.now() - 43200000).toISOString()) }}</span>
                    <span class="log-action">驳回原因：{{ currentContent.rejectReason }}</span>
                    <span class="log-operator">管理员</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
        <div class="detail-modal-footer">
          <div class="footer-left">
            <button class="btn btn-text" @click="detailVisible = false">
              <i class="el-icon-arrow-left"></i> 返回列表
            </button>
          </div>
          <div class="footer-right">
            <button 
              v-if="currentContent?.status_1 === 0"
              class="btn btn-success" 
              @click="handleAllowPublish(currentContent)"
            >
              <i class="el-icon-check"></i> 允许发布
            </button>
            <button 
              v-if="currentContent?.status_1 === 0 || currentContent?.status_1 === 1"
              class="btn btn-warning" 
              @click="openRejectModal(currentContent)"
            >
              <i class="el-icon-circle-close"></i> 驳回
            </button>
            <button 
              class="btn btn-danger" 
              @click="handleDelete(currentContent)"
              v-if="currentContent"
            >
              <i class="el-icon-delete"></i> 删除作品
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 驳回弹窗 -->
    <div class="detail-modal-overlay" v-if="rejectVisible">
      <div class="detail-modal reject-modal">
        <div class="detail-modal-header">
          <div class="header-left">
            <h2 class="detail-title">驳回作品</h2>
            <p class="detail-subtitle">ID: {{ currentContent?.id || '无' }}</p>
          </div>
          <button class="close-btn" @click="rejectVisible = false">
            <i class="el-icon-close"></i>
          </button>
        </div>
        <div class="detail-modal-body">
          <div class="reject-form">
            <div class="form-group">
              <label class="form-label">驳回原因 <span class="required">*</span></label>
              <textarea 
                v-model="rejectReason" 
                class="form-textarea" 
                placeholder="请输入驳回原因..."
              ></textarea>
            </div>
          </div>
        </div>
        <div class="detail-modal-footer">
          <button class="btn btn-text" @click="rejectVisible = false">取消</button>
          <button class="btn btn-danger" @click="confirmReject">确认驳回</button>
        </div>
      </div>
    </div>

    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">作品管理</h1>
        <p class="page-desc">管理平台所有作品信息、状态及审核</p>
      </div>
    </div>

    <!-- 筛选区域 -->
    <div class="filter-card card-shadow">
      <div class="filter-header">
        <h3 class="filter-title">筛选条件</h3>
      </div>
      <div class="filter-body">
        <div class="filter-grid">
          <!-- 标签筛选 -->
          <div class="filter-group">
            <label class="filter-label">作品标签</label>
            <div class="select-wrapper">
              <select v-model="filters.tag" class="custom-select">
                <option value="">全部</option>
                <option value="前端">前端</option>
                <option value="后端">后端</option>
                <option value="UI/UX">UI/UX</option>
                <option value="面试">面试</option>
                <option value="性能优化">性能优化</option>
                <option value="实战教程">实战教程</option>
              </select>
            </div>
          </div>

          <!-- 点赞数范围 -->
          <div class="filter-group">
            <label class="filter-label required-label">点赞数范围</label>
            <div class="range-input-group">
              <input
                type="number"
                v-model="filters.likeMin"
                placeholder="最小"
                class="range-input"
                min="0"
              >
              <span class="range-separator">-</span>
              <input
                type="number"
                v-model="filters.likeMax"
                placeholder="最大"
                class="range-input"
                min="0"
              >
            </div>
          </div>

          <!-- 评论数范围 -->
          <div class="filter-group">
            <label class="filter-label required-label">评论数范围</label>
            <div class="range-input-group">
              <input
                type="number"
                v-model="filters.commentMin"
                placeholder="最小"
                class="range-input"
                min="0"
              >
              <span class="range-separator">-</span>
              <input
                type="number"
                v-model="filters.commentMax"
                placeholder="最大"
                class="range-input"
                min="0"
              >
            </div>
          </div>

          <!-- 浏览量范围 -->
          <div class="filter-group">
            <label class="filter-label required-label">浏览量范围</label>
            <div class="range-input-group">
              <input
                type="number"
                v-model="filters.viewMin"
                placeholder="最小"
                class="range-input"
                min="0"
              >
              <span class="range-separator">-</span>
              <input
                type="number"
                v-model="filters.viewMax"
                placeholder="最大"
                class="range-input"
                min="0"
              >
            </div>
          </div>

          <!-- 发布日期（单日期） -->
          <div class="filter-group">
            <label class="filter-label">发布日期</label>
            <div class="date-input-wrapper">
              <input
                type="date"
                v-model="filters.publishDate"
                class="date-input"
              >
            </div>
          </div>

          <!-- 作品状态 -->
          <div class="filter-group">
            <label class="filter-label">作品状态</label>
            <div class="select-wrapper">
              <select v-model="filters.status" class="custom-select">
                <option value="">全部</option>
                <option value="0">审核中</option>
                <option value="1">正常</option>
                <option value="2">驳回</option>
              </select>
            </div>
          </div>
        </div>
        <div class="filter-actions">
          <button class="btn btn-primary" @click="handleFilter">
            <i class="el-icon-search"></i> 查询
          </button>
          <button class="btn btn-outline" @click="resetFilter">
            <i class="el-icon-refresh"></i> 重置
          </button>
        </div>
      </div>
    </div>

    <!-- 内容列表区域 -->
    <div class="list-card card-shadow">
      <div class="list-header">
        <h3 class="list-title">作品列表</h3>
      </div>
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr class="table-header-row">
              <th>ID</th>
              <th>封面</th>
              <th>内容</th>
              <th>标签</th>
              <th>作者</th>
              <th>点赞数</th>
              <th>评论数</th>
              <th>浏览数</th>
              <th>发布时间</th>
              <th>作品状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr 
              v-for="(content, index) in contentList" 
              :key="content.id" 
              class="table-body-row"
              :class="index % 2 === 0 ? 'row-block-light-blue' : 'row-block-dark-blue'"
            >
              <td class="table-cell">{{ content.id }}</td>
              <td class="table-cell">
                <img 
                  :src="content.resources?.[0]?.url || defaultCover" 
                  alt="封面" 
                  class="cover-img"
                >
              </td>
              <td class="table-cell content-title">{{ content.content }}</td>
              <td class="table-cell">
                <span v-for="tag in content.tags?.slice(0, 2) || []" :key="tag.id" class="tag tag-info">{{ tag.name }}</span>
                <span v-if="(content.tags?.length || 0) > 2" class="tag tag-gray">+{{ (content.tags?.length || 0) - 2 }}</span>
              </td>
              <td class="table-cell">{{ getAuthorText(content.publisher) }}</td>
              <td class="table-cell">{{ content.like_count || 0 }}</td>
              <td class="table-cell">{{ content.comment_count || 0 }}</td>
              <td class="table-cell">{{ content.view_count || 0 }}</td>
              <td class="table-cell">{{ formatDate(content.publish_time) }}</td>
              <td class="table-cell">
                <span :class="['tag', getStatusTagClass(content.status_1)]">
                  {{ getStatusText(content.status_1) }}
                </span>
              </td>
              <td class="table-cell operation-cell">
                <div class="operation-buttons">
                  <!-- 详情按钮 -->
                  <button 
                    class="btn btn-icon btn-info"
                    @click="openDetailModal(content)"
                    title="查看详情"
                  >
                    <i class="el-icon-view"></i>
                    <span class="btn-text">详情</span>
                  </button>
                  
                  <!-- 删除按钮 -->
                  <button 
                    class="btn btn-icon btn-danger"
                    @click="handleDelete(content)"
                    title="删除作品"
                  >
                    <i class="el-icon-delete"></i>
                    <span class="btn-text">删除</span>
                  </button>
                  
                  <!-- 审核按钮（下拉菜单） -->
                  <div class="audit-dropdown" v-if="content.status_1 === 0">
                    <button class="btn btn-icon btn-primary audit-trigger" @click="toggleAuditMenu(content.id || '')">
                      <i class="el-icon-check"></i>
                      <span class="btn-text">审核</span>
                    </button>
                    <!-- 修复核心：模板中ref变量直接用，不加.value -->
                    <div class="audit-menu" v-show="activeAuditMenuId === (content.id || '')">
                      <button 
                        class="btn btn-icon audit-allow-btn"
                        @click="handleAllowPublish(content); toggleAuditMenu('')"
                      >
                        <span class="btn-text">正常</span>
                      </button>
                      <button 
                        class="btn btn-icon audit-reject-btn"
                        @click="openRejectModal(content); toggleAuditMenu('')"
                      >
                        <span class="btn-text">驳回</span>
                      </button>
                    </div>
                  </div>
                </div>
              </td>
            </tr>
            <tr v-if="contentList.length === 0" class="empty-row">
              <td colspan="11" class="empty-cell">
                <div class="empty-state">
                  <i class="el-icon-file-text empty-icon"></i>
                  <p class="empty-text">暂无作品数据</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页区域（适配cursor分页） -->
      <div class="pagination-container">
        <div class="pagination-info">
          <span class="pagination-text">
            共 <strong>{{ total }}</strong> 条数据，当前显示第 
            <strong>{{ contentList.length > 0 ? (currentPage - 1) * pageSize + 1 : 0 }}</strong> 
            至 <strong>{{ Math.min(currentPage * pageSize, total) }}</strong> 条
          </span>
        </div>
        <div class="pagination-controls">
          <button
            class="pagination-btn"
            :disabled="currentPage === 1"
            @click="currentPage -= 1"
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
              @click="currentPage = p"
            >
              {{ p }}
            </button>
          </div>
          <button
            class="pagination-btn"
            :disabled="!nextCursor"
            @click="currentPage += 1"
            :class="{ 'pagination-btn-disabled': !nextCursor }"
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
import axios from 'axios'; // 只导入基础axios，不导入类型

// ========== 接口类型定义（与后端完全一致） ==========
interface RequestResponse<T = any> {
  code: number;
  data: T;
  msg: string;
  [property: string]: any;
}
interface Data {
  list: List[];
  nextCursor: string;
  [property: string]: any;
}
interface List {
  collect_count?: number;
  comment_count?: number;
  content?: string;
  id?: string;
  like_count?: number;
  publish_time?: string;
  publisher?: Publisher;
  resources?: Resource[];
  status_1?: number;
  tags?: Tag[];
  view_count?: number;
  rejectReason?: string;
  [property: string]: any;
}
interface Publisher {
  avatar: string;
  id: number;
  name: string;
  [property: string]: any;
}
interface Resource {
  sort?: number;
  type?: number;
  url?: string;
  [property: string]: any;
}
interface Tag {
  id?: string;
  name?: string;
  [property: string]: any;
}

// ========== 全局状态 ==========
const activeAuditMenuId = ref(''); // ref字符串，模板中直接用
const API_BASE_URL = ''; 

// ========== 请求配置（适配低版本Axios，不用显式类型） ==========
const request = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json;charset=UTF-8'
  }
});

// 请求拦截器：使用any兼容低版本Axios类型
request.interceptors.request.use(
  (config: any) => { // 用any代替AxiosRequestConfig
    const token = localStorage.getItem('admin-token');
    if (token && config.headers) {
      config.headers.Authorization = token;
    }
    return config;
  },
  (error: any) => { // 用any代替AxiosError
    return Promise.reject(error);
  }
);

// 响应拦截器：修复返回值类型，避免Promise<never>
request.interceptors.response.use(
  (response: any) => { // 用any代替AxiosResponse
    const res = response.data as RequestResponse;
    // 登录失效处理：直接跳转，不返回Promise.reject
    if (res.code === 401) {
      localStorage.removeItem('admin-token');
      window.location.href = '/login';
      // 抛出错误但不影响类型
      throw new Error('登录已过期，请重新登录');
    }
    // 业务错误处理
    if (res.code !== 0) {
      alert(res.msg || '请求失败');
      throw new Error(res.msg || '请求失败');
    }
    // 正常返回响应
    return response;
  },
  (error: any) => { // 用any代替AxiosError
    console.error('接口请求错误:', error);
    alert('网络异常，请稍后重试');
    return Promise.reject(error);
  }
);

// ========== 状态管理 ==========
const defaultCover = 'https://picsum.photos/200/200?random=1';
const detailVisible = ref(false);
const rejectVisible = ref(false);
const rejectReason = ref('');
const currentContent = ref<List | null>(null);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const nextCursor = ref(''); // ref字符串，模板中直接用
const contentListData = ref<List[]>([]);

// ========== 筛选条件 ==========
interface FilterParams {
  tag: string;
  likeMin: number | '';
  likeMax: number | '';
  commentMin: number | '';
  commentMax: number | '';
  viewMin: number | '';
  viewMax: number | '';
  publishDate: string;
  status: '' | '0' | '1' | '2';
}
const filters = ref<FilterParams>({
  tag: '',
  likeMin: '',
  likeMax: '',
  commentMin: '',
  commentMax: '',
  viewMin: '',
  viewMax: '',
  publishDate: '',
  status: ''
});

// ========== 工具函数 ==========
const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '无';
  const date = new Date(dateStr);
  return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
};

const getAuthorText = (publisher?: Publisher): string => {
  return publisher?.name || '未知作者';
};

const getStatusText = (status?: number): string => {
  const statusMap: Record<number, string> = {
    0: '审核中',
    1: '正常',
    2: '驳回'
  };
  return statusMap[status || -1] || '未知';
};

const getStatusTagClass = (status?: number): string => {
  const classMap: Record<number, string> = {
    0: 'tag-warning',
    1: 'tag-success',
    2: 'tag-danger'
  };
  return classMap[status || -1] || 'tag-gray';
};

// ========== 接口请求 ==========
const fetchContentList = async (): Promise<void> => {
  try {
    const response = await request.get(`${API_BASE_URL}/visit/manager`, {
      params: {
        cursor: nextCursor.value || '', // 脚本中必须用.value
        ...filters.value
      }
    });
    const res = response.data as RequestResponse<Data>;
    contentListData.value = res.data.list;
    nextCursor.value = res.data.nextCursor;
    total.value = contentListData.value.length;
  } catch (error) {
    console.error('获取作品列表失败:', error);
  }
};

const handleAllowPublish = (content: List): void => {
  if (!content.id) {
    alert('作品ID不能为空');
    return;
  }
  
  request.post('/audit/allow', {
    id: content.id
  }).then(() => {
    const index = contentListData.value.findIndex(item => item.id === content.id);
    if (index !== -1) {
      contentListData.value[index].status_1 = 1;
      contentListData.value[index].rejectReason = '';
    }
    detailVisible.value = false;
    alert('发布成功');
  }).catch((error: any) => {
    console.error('发布失败:', error);
  });
};

const confirmReject = (): void => {
  if (!rejectReason.value) {
    alert('请输入驳回原因');
    return;
  }
  if (!currentContent.value || !currentContent.value.id) {
    alert('未选中要驳回的作品');
    return;
  }
  
  request.post('/admin/audit/reject', {
    id: currentContent.value.id,
    reason: rejectReason.value
  }).then(() => {
    const index = contentListData.value.findIndex(item => item.id === currentContent.value!.id);
    if (index !== -1) {
      contentListData.value[index].status_1 = 2;
      contentListData.value[index].rejectReason = rejectReason.value;
    }
    rejectVisible.value = false;
    detailVisible.value = false;
    alert('驳回成功');
  }).catch((error: any) => {
    console.error('驳回失败:', error);
  });
};

const handleDelete = (content: List | null): void => {
  if (!content || !content.id) {
    alert('作品ID不能为空');
    return;
  }
  if (!confirm(`确定要删除作品【${content.content || '未知作品'}】吗？`)) return;
  
  request.delete(`/admin/content/${content.id}`).then(() => {
    contentListData.value = contentListData.value.filter(item => item.id !== content.id);
    total.value = contentListData.value.length;
    alert('删除成功');
  }).catch((error: any) => {
    console.error('删除失败:', error);
  });
};

// ========== 筛选&分页逻辑 ==========
const contentList = computed((): List[] => {
  let list = [...contentListData.value];
  
  if (filters.value.tag) {
    list = list.filter(item => item.tags?.some(tag => tag.name === filters.value.tag));
  }
  
  if (filters.value.likeMin !== '') {
    list = list.filter(item => (item.like_count || 0) >= Number(filters.value.likeMin));
  }
  if (filters.value.likeMax !== '') {
    list = list.filter(item => (item.like_count || 0) <= Number(filters.value.likeMax));
  }
  
  if (filters.value.commentMin !== '') {
    list = list.filter(item => (item.comment_count || 0) >= Number(filters.value.commentMin));
  }
  if (filters.value.commentMax !== '') {
    list = list.filter(item => (item.comment_count || 0) <= Number(filters.value.commentMax));
  }
  
  if (filters.value.viewMin !== '') {
    list = list.filter(item => (item.view_count || 0) >= Number(filters.value.viewMin));
  }
  if (filters.value.viewMax !== '') {
    list = list.filter(item => (item.view_count || 0) <= Number(filters.value.viewMax));
  }
  
  if (filters.value.publishDate) {
    list = list.filter(item => {
      const itemDate = formatDate(item.publish_time);
      return itemDate === filters.value.publishDate;
    });
  }
  
  if (filters.value.status) {
    list = list.filter(item => item.status_1 === Number(filters.value.status));
  }
  
  return list;
});

const totalPages = computed((): number => Math.ceil(total.value / pageSize.value));
const pageList = computed((): number[] => {
  const pages: number[] = [];
  for (let i = 1; i <= totalPages.value; i++) {
    pages.push(i);
  }
  return pages;
});

// ========== 弹窗&菜单逻辑 ==========
const openDetailModal = (content: List): void => {
  currentContent.value = content;
  detailVisible.value = true;
};

const openRejectModal = (content: List): void => {
  currentContent.value = content;
  rejectReason.value = content.rejectReason || '';
  rejectVisible.value = true;
};

const toggleAuditMenu = (id: string): void => {
  activeAuditMenuId.value = id === activeAuditMenuId.value ? '' : id; // 脚本中必须用.value
};

const handleFilter = (): void => {
  currentPage.value = 1;
  nextCursor.value = '';
  fetchContentList();
};

const resetFilter = (): void => {
  filters.value = {
    tag: '',
    likeMin: '',
    likeMax: '',
    commentMin: '',
    commentMax: '',
    viewMin: '',
    viewMax: '',
    publishDate: '',
    status: ''
  };
  currentPage.value = 1;
  nextCursor.value = '';
  fetchContentList();
};

// ========== 初始化 ==========
onMounted(() => {
  fetchContentList();
});

// 暴露给模板的变量（可选）
defineExpose({
  activeAuditMenuId,
  nextCursor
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
  
  /* 主色调：蓝色系 */
  --primary-color: #165DFF;
  --primary-light: #E8F3FF;
  --primary-dark: #0E42CC;
  
  /* 辅助色 */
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
  --blue-color: #165DFF;
  --blue-light: #E8F3FF;
  --pink-color: #F73164;
  --pink-light: #FFE6EB;
  --orange-color: #FF7D00;
  --orange-light: #FFF2E8;
  --gray-color: #86909C;
  --gray-light: #F2F3F5;
  --gray-dark: #4E5969;
  
  --text-primary: #000000;
  --text-secondary: #4E5969;
  --text-placeholder: #86909C;
  --border-light: #E5E6EB;
  --border-normal: #C9CDD4;
  --border-dark: #86909C;
  --bg-page: #F5F7FA;
  --bg-card: #FFFFFF;
  --bg-hover: #F8F9FA;
  
  --shadow-sm: 0 2px 8px rgba(0, 0, 0, 0.1);
  --shadow-md: 0 4px 12px rgba(0, 0, 0, 0.15);
  --shadow-lg: 0 8px 24px rgba(0, 0, 0, 0.2);
}

/* 页面容器 */
.content-management-container {
  padding: 24px;
  background-color: var(--bg-page);
  min-height: calc(100vh - 60px);
  position: relative;
}

/* ---------------- 增强版详情弹窗样式 ---------------- */
.detail-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
  backdrop-filter: blur(2px);
  animation: fadeIn 0.3s ease;
}

@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

.detail-modal {
  background-color: var(--bg-card);
  border-radius: var(--radius-xl);
  width: 100%;
  max-width: 1000px;
  max-height: 90vh;
  overflow-y: auto;
  box-shadow: var(--shadow-lg);
  border: 1px solid var(--border-light);
  animation: slideUp 0.3s ease;
}

@keyframes slideUp {
  from { 
    opacity: 0;
    transform: translateY(20px);
  }
  to { 
    opacity: 1;
    transform: translateY(0);
  }
}

/* 弹窗头部 */
.detail-modal-header {
  padding: 24px 32px;
  border-bottom: 1px solid var(--border-light);
  background: linear-gradient(135deg, var(--primary-light), #f8fbff);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.header-left {
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.detail-title {
  font-size: 24px;
  font-weight: 700;
  color: var(--primary-color);
  margin: 0;
  line-height: 1.3;
}

.detail-subtitle {
  font-size: 14px;
  color: var(--text-secondary);
  margin: 0;
  font-weight: 500;
}

.header-right {
  display: flex;
  align-items: center;
  gap: 16px;
}

.status-badge {
  padding: 8px 16px;
  border-radius: 20px;
  font-size: 14px;
  font-weight: 600;
  white-space: nowrap;
}

.badge-success {
  background-color: var(--success-light);
  color: var(--success-color);
  border: 1px solid var(--success-color);
}

.badge-warning {
  background-color: var(--warning-light);
  color: var(--warning-color);
  border: 1px solid var(--warning-color);
}

.badge-danger {
  background-color: var(--danger-light);
  color: var(--danger-color);
  border: 1px solid var(--danger-color);
}

.badge-gray {
  background-color: var(--gray-light);
  color: var(--gray-color);
  border: 1px solid var(--gray-color);
}

.close-btn {
  width: 40px;
  height: 40px;
  border-radius: 50%;
  border: none;
  background-color: var(--gray-light);
  color: var(--text-secondary);
  font-size: 18px;
  cursor: pointer;
  transition: all var(--transition-fast);
  display: flex;
  align-items: center;
  justify-content: center;
}

.close-btn:hover {
  background-color: var(--danger-light);
  color: var(--danger-color);
  transform: rotate(90deg);
}

/* 弹窗主体 */
.detail-modal-body {
  padding: 0;
}

.detail-content-wrapper {
  display: grid;
  grid-template-columns: 320px 1fr;
  gap: 0;
}

/* 侧边栏 */
.detail-sidebar {
  padding: 32px;
  border-right: 1px solid var(--border-light);
  background-color: #fafbfc;
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.cover-container {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-md);
  border: 1px solid var(--border-light);
}

.detail-cover {
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.cover-container:hover .detail-cover {
  transform: scale(1.02);
}

.cover-overlay {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  padding: 12px 16px;
  background: linear-gradient(transparent, rgba(0,0,0,0.7));
}

.category-tag {
  display: inline-block;
  padding: 4px 12px;
  border-radius: 16px;
  font-size: 12px;
  font-weight: 600;
  color: white;
  background-color: var(--primary-color);
}

.info-card {
  background-color: white;
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
}

.info-card-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--text-primary);
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid var(--border-light);
}

.info-list {
  list-style: none;
  padding: 0;
  margin: 0;
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.info-item {
  display: flex;
  justify-content: space-between;
  padding: 4px 0;
  border-bottom: 1px dashed var(--border-light);
}

.info-label {
  font-size: 14px;
  color: var(--text-secondary);
  font-weight: 500;
}

.info-value {
  font-size: 14px;
  color: var(--text-primary);
  font-weight: 600;
}

/* 主内容区 */
.detail-main {
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

.detail-section {
  background-color: white;
  border-radius: var(--radius-lg);
  padding: 24px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
}

.section-title {
  font-size: 18px;
  font-weight: 600;
  color: var(--primary-color);
  margin: 0 0 20px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title i {
  font-size: 20px;
  color: var(--primary-color);
}

.section-content {
  font-size: 16px;
  line-height: 1.8;
  color: var(--text-secondary);
}

.desc-content {
  min-height: 120px;
  padding: 20px;
  background-color: var(--gray-light);
  border-radius: var(--radius-md);
  white-space: pre-line;
}

.empty-desc {
  color: var(--text-placeholder);
  text-align: center;
  margin: 0;
  padding: 20px 0;
}

/* 数据统计 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(4, 1fr);
  gap: 16px;
}

.stat-item {
  background-color: var(--gray-light);
  border-radius: var(--radius-md);
  padding: 20px;
  text-align: center;
  transition: transform 0.2s ease;
}

.stat-item:hover {
  transform: translateY(-4px);
  box-shadow: var(--shadow-sm);
}

.stat-value {
  font-size: 28px;
  font-weight: 700;
  color: var(--primary-color);
  margin-bottom: 8px;
  display: block;
}

.stat-label {
  font-size: 14px;
  color: var(--text-secondary);
  font-weight: 500;
}

/* 操作日志 */
.log-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
  padding: 8px 0;
}

.log-item {
  display: grid;
  grid-template-columns: 180px 1fr 120px;
  padding: 12px 16px;
  background-color: var(--gray-light);
  border-radius: var(--radius-md);
  font-size: 14px;
}

.log-time {
  color: var(--text-secondary);
  font-weight: 500;
}

.log-action {
  color: var(--text-primary);
  font-weight: 500;
}

.log-operator {
  color: var(--primary-color);
  font-weight: 600;
  text-align: right;
}

/* 弹窗底部 */
.detail-modal-footer {
  padding: 24px 32px;
  border-top: 1px solid var(--border-light);
  background-color: var(--gray-light);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-left {
  display: flex;
  gap: 12px;
}

.footer-right {
  display: flex;
  gap: 12px;
}

/* ========== 核心修改1：详情弹窗按钮 - 无hover效果，固定底色 ========== */
.detail-modal .btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 24px;
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  /* 取消过渡动画 */
  transition: none !important;
  /* 强制固定样式 */
  transform: none !important;
  box-shadow: none !important;
}

/* 详情页文本按钮 */
.detail-modal .btn-text {
  background-color: transparent;
  color: var(--primary-color);
  height: 40px;
  padding: 0 16px;
}
.detail-modal .btn-text:hover {
  background-color: transparent;
  color: var(--primary-color);
}

/* 详情页允许发布按钮 - 固定深绿色（原hover色） */
.detail-modal .btn-success {
  background-color: #009924 !important;
  color: white;
}
.detail-modal .btn-success:hover {
  background-color: #009924 !important;
  transform: none !important;
  box-shadow: none !important;
}

/* 详情页驳回按钮 - 固定橙色，无hover变化 */
.detail-modal .btn-warning {
  background-color: #FF7D00 !important;
  color: white;
}
.detail-modal .btn-warning:hover {
  background-color: #FF7D00 !important;
  transform: none !important;
  box-shadow: none !important;
}

/* 详情页删除按钮 - 固定深红色（原hover色） */
.detail-modal .btn-danger {
  background-color: #D43737 !important;
  color: white;
}
.detail-modal .btn-danger:hover {
  background-color: #D43737 !important;
  transform: none !important;
  box-shadow: none !important;
}

/* ========== 核心修改2：驳回弹窗按钮 - 无hover效果 ========== */
.reject-modal .btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 24px;
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  /* 取消过渡动画 */
  transition: none !important;
  /* 强制固定样式 */
  transform: none !important;
  box-shadow: none !important;
}

/* 驳回弹窗取消按钮 - 固定样式 */
.reject-modal .btn-text {
  background-color: transparent;
  color: var(--primary-color);
  height: 40px;
  padding: 0 16px;
}
.reject-modal .btn-text:hover {
  background-color: transparent;
  color: var(--primary-color);
}

/* 驳回弹窗提交按钮 - 固定橙色，无hover变化 */
.reject-modal .btn-warning {
  background-color: #FF7D00 !important;
  color: white;
}
.reject-modal .btn-warning:hover {
  background-color: #FF7D00 !important;
  transform: none !important;
  box-shadow: none !important;
}

/* ---------------- 原有样式（保留不变） ---------------- */
/* 通用按钮样式（非详情/驳回弹窗）- 保留原有hover效果 */
.btn {
  display: inline-flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
  height: 44px;
  padding: 0 24px;
  border-radius: var(--radius-md);
  font-size: 15px;
  font-weight: 600;
  cursor: pointer;
  border: none;
  transition: all var(--transition-fast);
}

.btn-text {
  background-color: transparent;
  color: var(--primary-color);
  height: 40px;
  padding: 0 16px;
}

.btn-text:hover {
  background-color: var(--primary-light);
  color: var(--primary-dark);
}

.btn-success {
  background-color: var(--success-color);
  color: white;
}

.btn-success:hover {
  background-color: #009924;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 180, 42, 0.3);
}

.btn-warning {
  background-color: var(--warning-color);
  color: white;
}

.btn-warning:hover {
  background-color: #E06F00;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(255, 125, 0, 0.3);
}

.btn-danger {
  background-color: var(--danger-color);
  color: white;
}

.btn-danger:hover {
  background-color: #D43737;
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(245, 63, 63, 0.3);
}

/* 通用卡片样式 */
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

/* 页面头部 */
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

/* 筛选区域样式 */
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

.required-label::after {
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

/* 列表头部 */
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

/* 表格容器 */
.table-container {
  overflow-x: auto;
}

.data-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

/* 表头样式（蓝色系） */
.table-header-row {
  background-color: #165DFF !important;
  color: #ffffff !important;
}

.table-header-row th {
  padding: 16px;
  text-align: left;
  font-weight: 700;
  color: #ffffff !important;
  border-bottom: 2px solid #0E42CC;
  white-space: nowrap;
}

/* 核心：蓝色系行分块样式 */
.row-block-light-blue {
  background-color: #f0f7ff !important;
}
.row-block-dark-blue {
  background-color: #e6f0ff !important;
}

.table-body-row {
  transition: all var(--transition-fast);
}

.table-body-row:hover {
  background-color: #d1e7ff !important;
  transform: scale(1.005);
  position: relative;
  z-index: 10;
}

.table-cell {
  padding: 18px 16px;
  text-align: left;
  border-bottom: 1px solid var(--border-normal);
  color: var(--text-primary);
  vertical-align: middle;
}

/* 封面图片样式 */
.cover-img {
  width: 80px;
  height: 60px;
  border-radius: var(--radius-sm);
  object-fit: cover;
  border: 1px solid var(--border-light);
}

/* 内容标题样式 */
.content-title {
  font-weight: 500;
  color: var(--primary-color);
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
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
  color: var(--success-color);
  border-color: var(--success-color);
}

.tag-danger {
  background-color: var(--danger-light);
  color: var(--danger-color);
  border-color: var(--danger-color);
}

.tag-warning {
  background-color: var(--warning-light);
  color: var(--warning-color);
  border-color: var(--warning-color);
}

.tag-info {
  background-color: var(--info-light);
  color: var(--info-color);
  border-color: var(--info-color);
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

.tag-gray {
  background-color: var(--gray-light);
  color: var(--gray-color);
  border-color: var(--gray-color);
}

/* 操作列样式 */
.operation-cell {
  white-space: nowrap;
}

.operation-buttons {
  display: flex;
  gap: 8px;
  align-items: center;
  justify-content: center;
}

.operation-buttons .btn-icon {
  width: 75px !important;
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

/* 操作按钮配色 */
.operation-buttons .btn-info {
  background-color: #1890FF !important; /* 详情-浅蓝色 */
}
.operation-buttons .btn-primary {
  background-color: #165DFF !important; /* 审核-主蓝 */
}
.operation-buttons .btn-danger {
  background-color: #F53F3F !important; /* 删除-红色 */
}

/* 审核菜单按钮 - 固定颜色 */
.audit-allow-btn {
  background-color: #00B42A !important; /* 固定绿色 */
  color: #FFFFFF !important;
  width: 70px !important;
  height: 36px !important;
  font-size: 13px !important;
}

.audit-reject-btn {
  background-color: #F53F3F !important; /* 固定红色 */
  color: #FFFFFF !important;
  width: 70px !important;
  height: 36px !important;
  font-size: 13px !important;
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

/* 按钮hover效果 */
.operation-buttons .btn-info:hover {
  background-color: #0E80E0 !important;
  transform: translateY(-1px);
}
.operation-buttons .btn-primary:hover {
  background-color: #0E42CC !important;
  transform: translateY(-1px);
}
.operation-buttons .btn-danger:hover {
  background-color: #D43737 !important;
  transform: translateY(-1px);
}

/* 审核按钮hover效果 */
.audit-allow-btn:hover {
  background-color: #009924 !important;
  transform: translateY(-1px);
}
.audit-reject-btn:hover {
  background-color: #D43737 !important;
  transform: translateY(-1px);
}

/* 空数据样式 */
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

/* 范围输入框样式 - 缩小宽度避免覆盖 */
.range-input-group {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;
}

.range-input {
  flex: 1;
  height: 36px;
  width: 80px;
  padding: 0 12px;
  border: 2px solid #E5E6EB;
  border-radius: 6px;
  font-size: 14px;
  transition: all 0.2s ease;
}

.range-input:focus {
  border-color: var(--primary-color);
  outline: none;
  box-shadow: 0 0 0 3px rgba(22, 93, 255, 0.1);
}

.range-separator {
  color: var(--text-secondary);
  font-size: 12px;
  white-space: nowrap;
}

/* 单日期输入框样式 */
.date-input-wrapper {
  width: 100%;
}

.date-input {
  width: 100%;
  height: 36px;
  padding: 0 12px;
  border: 2px solid #E5E6EB;
  border-radius: 6px;
  font-size: 14px;
  color: var(--text-primary);
  background-color: #FFFFFF;
  transition: all 0.2s ease;
  outline: none;
}

.date-input:focus {
  border-color: var(--primary-color);
  box-shadow: 0 0 0 3px rgba(22, 93, 255, 0.1);
}

/* 审核下拉菜单样式 */
.audit-dropdown {
  position: relative;
  display: inline-block;
}
.audit-menu {
  position: absolute;
  top: 100%;
  right: 0;
  display: flex;
  gap: 4px;
  margin-top: 4px;
  background: #fff;
  border: 1px solid #E5E6EB;
  border-radius: 4px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.1);
  z-index: 10;
}

/* 驳回弹窗专属样式 */
.reject-modal {
  max-width: 650px;
}

.reject-form {
  padding: 24px 32px;
}

.form-group {
  margin-bottom: 28px;
}

.form-label {
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
  margin-bottom: 10px;
  display: flex;
  align-items: center;
}

.required {
  color: var(--danger-color);
  margin-left: 4px;
}

.radio-group {
  display: flex;
  gap: 24px;
  padding: 8px 0;
  flex-wrap: wrap;
}

.radio-item {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  font-size: 14px;
  color: var(--text-primary);
  padding: 6px 12px;
  border-radius: 4px;
  transition: background-color 0.2s ease;
}

.radio-item:hover {
  background-color: var(--gray-light);
}

.radio-item input {
  width: 16px;
  height: 16px;
  accent-color: var(--primary-color);
  cursor: pointer;
}

.form-textarea {
  width: 100%;
  padding: 12px 16px;
  border: 2px solid var(--border-normal);
  border-radius: var(--radius-md);
  font-size: 14px;
  line-height: 1.6;
  resize: vertical;
  transition: all 0.2s ease;
  min-height: 120px;
}

.form-textarea:focus {
  border-color: var(--primary-color);
  outline: none;
  box-shadow: 0 0 0 3px rgba(22, 93, 255, 0.1);
}

.form-textarea::placeholder {
  color: var(--text-placeholder);
}

/* 标签列表样式 */
.tag-list {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  padding: 8px 0;
}

/* 弹窗滚动条样式优化 */
.detail-modal::-webkit-scrollbar {
  width: 6px;
}

.detail-modal::-webkit-scrollbar-track {
  background: var(--gray-light);
  border-radius: 3px;
}

.detail-modal::-webkit-scrollbar-thumb {
  background: var(--border-normal);
  border-radius: 3px;
}

.detail-modal::-webkit-scrollbar-thumb:hover {
  background: var(--primary-color);
}

/* 按钮禁用状态样式 */
.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
  transform: none !important;
  box-shadow: none !important;
}

/* 响应式适配 */
@media (max-width: 768px) {
  .filter-grid {
    grid-template-columns: 1fr;
  }
  
  .filter-actions {
    justify-content: center;
    flex-wrap: wrap;
  }
  
  .detail-content-wrapper {
    grid-template-columns: 1fr;
  }
  
  .detail-sidebar {
    border-right: none;
    border-bottom: 1px solid var(--border-light);
    padding-bottom: 24px;
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .log-item {
    grid-template-columns: 120px 1fr 80px;
  }
  
  .operation-buttons {
    flex-wrap: wrap;
  }
  
  .pagination-container {
    flex-direction: column;
    align-items: center;
  }
  
  .pagination-info {
    text-align: center;
  }
  
  /* 缩小范围输入框 */
  .range-input {
    width: 60px;
    height: 32px;
    font-size: 12px;
    padding: 0 8px;
  }
  
  .range-separator {
    font-size: 10px;
  }
  
  /* 审核菜单按钮适配 */
  .audit-allow-btn, .audit-reject-btn {
    width: 60px !important;
    height: 32px !important;
    font-size: 12px !important;
  }
  
  /* 弹窗适配 */
  .detail-modal {
    max-width: 95%;
  }
  
  .detail-modal-header,
  .detail-modal-footer {
    padding: 16px 20px;
  }
  
  .detail-sidebar,
  .detail-main {
    padding: 20px;
  }
}

@media (max-width: 480px) {
  .content-management-container {
    padding: 16px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
  }
  
  .log-item {
    grid-template-columns: 1fr;
    gap: 8px;
  }
  
  .filter-card {
    padding: 16px;
  }
  
  .list-header {
    padding: 16px;
  }
  
  .table-cell {
    padding: 12px 8px;
  }
  
  .cover-img {
    width: 60px;
    height: 45px;
  }
}
</style>