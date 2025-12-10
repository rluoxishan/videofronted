<template>
  <section id="content-management" class="content-management-container">
    <!-- 详情弹窗（增强版） -->
    <div v-if="showDetailModal" class="detail-modal-overlay" @click="closeDetailModal">
      <div class="detail-modal" @click.stop>
        <!-- 弹窗头部 -->
        <div class="detail-modal-header">
          <div class="header-left">
            <h3 class="detail-title">{{ currentContent?.title }}</h3>
            <p class="detail-subtitle">作品详情 / ID: {{ currentContent?.id }}</p>
          </div>
          <div class="header-right">
            <span :class="['status-badge', getStatusBadgeClass(currentContent?.status)]">
              {{ getStatusText(currentContent?.status) }}
            </span>
            <button class="close-btn" @click="closeDetailModal" aria-label="关闭弹窗">
              <i class="el-icon-close"></i>
            </button>
          </div>
        </div>

        <!-- 弹窗主体 -->
        <div class="detail-modal-body">
          <div class="detail-content-wrapper">
            <!-- 左侧封面区域 -->
            <div class="detail-sidebar">
              <div class="cover-container">
                <img 
                  :src="currentContent?.cover || defaultCover" 
                  alt="作品封面" 
                  class="detail-cover"
                  loading="lazy"
                >
                <div class="cover-overlay">
                  <span class="category-tag" :class="getCategoryTagClass(currentContent?.category)">
                    {{ getCategoryText(currentContent?.category) }}
                  </span>
                </div>
              </div>
              
              <!-- 基础信息卡片 -->
              <div class="info-card">
                <h4 class="info-card-title">基础信息</h4>
                <ul class="info-list">
                  <li class="info-item">
                    <span class="info-label">作者：</span>
                    <span class="info-value">{{ getAuthorText(currentContent?.author) }}</span>
                  </li>
                  <li class="info-item">
                    <span class="info-label">阅读量：</span>
                    <span class="info-value">{{ currentContent?.readCount }} 次</span>
                  </li>
                  <li class="info-item">
                    <span class="info-label">发布时间：</span>
                    <span class="info-value">{{ formatDate(currentContent?.publishTime) }}</span>
                  </li>
                </ul>
              </div>
            </div>

            <!-- 右侧详情区域 -->
            <div class="detail-main">
              <!-- 作品简介 -->
              <div class="detail-section">
                <h4 class="section-title">
                  <i class="el-icon-document"></i> 作品简介
                </h4>
                <div class="section-content desc-content">
                  {{ currentContent?.desc || '<p class="empty-desc">暂无作品简介</p>' }}
                </div>
              </div>

              <!-- 数据统计 -->
              <div class="detail-section">
                <h4 class="section-title">
                  <i class="el-icon-data-analysis"></i> 数据统计
                </h4>
                <div class="stats-grid">
                  <div class="stat-item">
                    <div class="stat-value">{{ currentContent?.readCount || 0 }}</div>
                    <div class="stat-label">总阅读量</div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-value">{{ Math.floor((currentContent?.readCount || 0) * 0.15) }}</div>
                    <div class="stat-label">点赞数</div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-value">{{ Math.floor((currentContent?.readCount || 0) * 0.08) }}</div>
                    <div class="stat-label">评论数</div>
                  </div>
                  <div class="stat-item">
                    <div class="stat-value">{{ Math.floor((currentContent?.readCount || 0) * 0.05) }}</div>
                    <div class="stat-label">收藏数</div>
                  </div>
                </div>
              </div>

              <!-- 操作日志 -->
              <div class="detail-section">
                <h4 class="section-title">
                  <i class="el-icon-timer"></i> 操作日志
                </h4>
                <div class="log-list">
                  <div class="log-item">
                    <span class="log-time">{{ formatDate(currentContent?.publishTime) }}</span>
                    <span class="log-action">作品创建/发布</span>
                    <span class="log-operator">{{ getAuthorText(currentContent?.author) }}</span>
                  </div>
                  <div class="log-item" v-if="currentContent?.status === 'published'">
                    <span class="log-time">{{ formatDate(new Date(Date.now() - 86400000).toISOString()) }}</span>
                    <span class="log-action">审核通过</span>
                    <span class="log-operator">管理员</span>
                  </div>
                  <div class="log-item" v-if="currentContent?.status === 'rejected'">
                    <span class="log-time">{{ formatDate(new Date(Date.now() - 43200000).toISOString()) }}</span>
                    <span class="log-action">审核驳回</span>
                    <span class="log-operator">管理员</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <!-- 弹窗底部 -->
        <div class="detail-modal-footer">
          <div class="footer-left">
            <button 
              class="btn btn-text" 
              @click="closeDetailModal"
            >
              <i class="el-icon-arrow-left"></i> 返回列表
            </button>
          </div>
          <div class="footer-right">
            <button 
              v-if="currentContent?.status === 'review'"
              class="btn btn-success" 
              @click="handleAuditPass(currentContent)"
            >
              <i class="el-icon-check"></i> 审核通过
            </button>
            <button 
              v-if="currentContent?.status === 'review'"
              class="btn btn-warning" 
              @click="handleAuditReject(currentContent)"
            >
              <i class="el-icon-circle-close"></i> 审核驳回
            </button>
            <button 
              class="btn btn-danger" 
              @click="handleDelete(currentContent)"
            >
              <i class="el-icon-delete"></i> 删除作品
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 页面头部 -->
    <div class="page-header">
      <div class="header-content">
        <h1 class="page-title">内容管理</h1>
        <p class="page-desc">管理平台所有文章/内容信息、状态及审核</p>
      </div>
    </div>

    <!-- 筛选区域 -->
    <div class="filter-card card-shadow">
      <div class="filter-header">
        <h3 class="filter-title">筛选条件</h3>
      </div>
      <div class="filter-body">
        <div class="filter-grid">
          <div class="filter-group">
            <label class="filter-label">标题搜索</label>
            <div class="filter-input-wrapper">
              <i class="fa fa-search input-icon"></i>
              <input
                type="text"
                v-model="filters.title"
                placeholder="请输入内容标题"
                class="filter-input"
              >
            </div>
          </div>
          <div class="filter-group">
            <label class="filter-label">内容分类</label>
            <div class="select-wrapper">
              <select v-model="filters.category" class="custom-select">
                <option value="">全部</option>
                <option value="article">文章</option>
                <option value="video">视频</option>
                <option value="image">图文</option>
                <option value="audio">音频</option>
              </select>
            </div>
          </div>
          <div class="filter-group">
            <label class="filter-label">发布状态</label>
            <div class="select-wrapper">
              <select v-model="filters.status" class="custom-select">
                <option value="">全部</option>
                <option value="published">已发布</option>
                <option value="draft">草稿</option>
                <option value="review">审核中</option>
                <option value="rejected">已驳回</option>
              </select>
            </div>
          </div>
          <div class="filter-group">
            <label class="filter-label">作者</label>
            <div class="select-wrapper">
              <select v-model="filters.author" class="custom-select">
                <option value="">全部</option>
                <option value="admin">管理员</option>
                <option value="user1">张三</option>
                <option value="user2">李四</option>
                <option value="user3">王五</option>
              </select>
            </div>
          </div>
          <div class="filter-group">
            <label class="filter-label">阅读量范围</label>
            <div class="select-wrapper">
              <select v-model="filters.readRange" class="custom-select">
                <option value="">全部</option>
                <option value="0-100">0-100</option>
                <option value="101-500">101-500</option>
                <option value="501+">500+</option>
              </select>
            </div>
          </div>
          <div class="filter-group">
            <label class="filter-label">发布时间</label>
            <div class="select-wrapper">
              <select v-model="filters.publishTime" class="custom-select">
                <option value="">全部</option>
                <option value="today">今日</option>
                <option value="week">本周</option>
                <option value="month">本月</option>
                <option value="year">本年</option>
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

    <!-- 内容列表区域 -->
    <div class="list-card card-shadow">
      <div class="list-header">
        <h3 class="list-title">内容列表</h3>
      </div>
      <div class="table-container">
        <table class="data-table">
          <thead>
            <tr class="table-header-row">
              <th>ID</th>
              <th>封面</th>
              <th>标题</th>
              <th>分类</th>
              <th>作者</th>
              <th>阅读量</th>
              <th>发布状态</th>
              <th>发布时间</th>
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
                  :src="content.cover || defaultCover" 
                  alt="封面" 
                  class="cover-img"
                >
              </td>
              <td class="table-cell content-title">{{ content.title }}</td>
              <td class="table-cell">
                <span :class="['tag', getCategoryTagClass(content.category)]">
                  {{ getCategoryText(content.category) }}
                </span>
              </td>
              <td class="table-cell">{{ getAuthorText(content.author) }}</td>
              <td class="table-cell">{{ content.readCount }}</td>
              <td class="table-cell">
                <span :class="['tag', getStatusTagClass(content.status)]">
                  {{ getStatusText(content.status) }}
                </span>
              </td>
              <td class="table-cell">{{ formatDate(content.publishTime) }}</td>
              <td class="table-cell operation-cell">
                <div class="operation-buttons">
                  <!-- 查看详情按钮 -->
                  <button 
                    class="btn btn-icon btn-info"
                    @click="openDetailModal(content)"
                    title="查看详情"
                  >
                    <i class="el-icon-view"></i>
                    <span class="btn-text">详情</span>
                  </button>
                  <!-- 审核按钮（仅审核中显示） -->
                  <button 
                    v-if="content.status === 'review'"
                    class="btn btn-icon btn-primary"
                    @click="handleAudit(content)"
                    title="审核作品"
                  >
                    <i class="el-icon-check"></i>
                    <span class="btn-text">审核</span>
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
                </div>
              </td>
            </tr>
            <tr v-if="contentList.length === 0" class="empty-row">
              <td colspan="9" class="empty-cell">
                <div class="empty-state">
                  <i class="fa fa-file-text-o empty-icon"></i>
                  <p class="empty-text">暂无内容数据</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页区域 -->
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
interface Content {
  id: string;
  cover?: string;
  title: string;
  desc?: string;
  category: 'article' | 'video' | 'image' | 'audio';
  author: 'admin' | 'user1' | 'user2' | 'user3';
  readCount: number;
  status: 'published' | 'draft' | 'review' | 'rejected';
  publishTime: string;
}

interface FilterParams {
  title: string;
  category: '' | 'article' | 'video' | 'image' | 'audio';
  status: '' | 'published' | 'draft' | 'review' | 'rejected';
  author: '' | 'admin' | 'user1' | 'user2' | 'user3';
  readRange: '' | '0-100' | '101-500' | '501+';
  publishTime: '' | 'today' | 'week' | 'month' | 'year';
}

/* ---------------- 常量定义 ---------------- */
const defaultCover = 'https://via.placeholder.com/80/cccccc/666666?text=封面';

// 分类文本映射
const categoryTextMap = {
  article: '文章',
  video: '视频',
  image: '图文',
  audio: '音频'
};

// 状态文本映射
const statusTextMap = {
  published: '已发布',
  draft: '草稿',
  review: '审核中',
  rejected: '已驳回'
};

// 作者文本映射
const authorTextMap = {
  admin: '管理员',
  user1: '张三',
  user2: '李四',
  user3: '王五'
};

/* ---------------- 响应式数据 ---------------- */
const filters = ref<FilterParams>({
  title: '',
  category: '',
  status: '',
  author: '',
  readRange: '',
  publishTime: ''
});

const showDetailModal = ref(false);
const currentContent = ref<Content | undefined>(undefined);

const rawContentList = ref<Content[]>([
  {
    id: '1',
    cover: 'https://via.placeholder.com/80/165DFF/ffffff?text=文章1',
    title: 'Vue3+Element Plus 实战教程',
    desc: '本教程详细讲解Vue3组合式API结合Element Plus组件库的实战开发技巧，包含组件封装、状态管理、路由配置等核心知识点。通过多个实战案例，从基础到进阶，帮助开发者快速掌握Vue3生态的核心技术栈，提升前端开发效率和代码质量。',
    category: 'article',
    author: 'admin',
    readCount: 892,
    status: 'published',
    publishTime: new Date().toISOString()
  },
  {
    id: '2',
    cover: 'https://via.placeholder.com/80/722ED1/ffffff?text=视频1',
    title: '前端性能优化实战视频',
    desc: '通过实际案例讲解前端性能优化的核心方法，包括资源加载优化、渲染优化、代码优化等，提升页面加载速度和用户体验。本视频包含大量实战演示，从网络请求、资源打包、浏览器渲染等多个维度讲解性能优化技巧，适合中高级前端开发者学习。',
    category: 'video',
    author: 'user1',
    readCount: 456,
    status: 'draft',
    publishTime: new Date(Date.now() - 86400000 * 2).toISOString()
  },
  {
    id: '3',
    cover: 'https://via.placeholder.com/80/1890FF/ffffff?text=图文1',
    title: 'UI设计规范图文指南',
    desc: '整理了主流UI设计规范和最佳实践，包含色彩搭配、排版规范、组件设计、交互设计等内容，适合UI设计师和前端开发参考。指南涵盖了移动端和PC端的设计规范，提供了大量设计案例和代码实现方案，是UI/UX设计的必备参考资料。',
    category: 'image',
    author: 'user2',
    readCount: 120,
    status: 'review',
    publishTime: new Date(Date.now() - 86400000 * 5).toISOString()
  },
  {
    id: '4',
    cover: 'https://via.placeholder.com/80/00B42A/ffffff?text=音频1',
    title: '前端面试高频问题音频解析',
    desc: '针对前端面试中常见的知识点和问题进行音频讲解，包括JavaScript基础、框架原理、工程化等，适合面试前快速复习。音频内容由资深前端架构师录制，每个问题都有详细的解析和回答思路，帮助面试者快速掌握核心知识点，提高面试通过率。',
    category: 'audio',
    author: 'user3',
    readCount: 789,
    status: 'rejected',
    publishTime: new Date(Date.now() - 86400000 * 10).toISOString()
  },
  {
    id: '5',
    cover: 'https://via.placeholder.com/80/F53F3F/ffffff?text=文章2',
    title: 'TypeScript 进阶用法',
    desc: '深入讲解TypeScript的高级特性和最佳实践，包括泛型、类型守卫、装饰器、模块管理等，提升代码的可维护性和类型安全性。本文结合实际项目案例，讲解TypeScript在大型前端项目中的应用技巧，帮助开发者写出更健壮、更易维护的代码。',
    category: 'article',
    author: 'admin',
    readCount: 321,
    status: 'review',
    publishTime: new Date(Date.now() - 86400000 * 15).toISOString()
  }
]);

const currentPage = ref(1);
const pageSize = ref(3);
const total = ref(rawContentList.value.length);
const totalPages = computed(() => Math.ceil(total.value / pageSize.value));
const pageList = computed(() => Array.from({ length: totalPages.value }, (_, i) => i + 1));

// 筛选后的内容列表
const contentList = computed(() => {
  let filtered = rawContentList.value.filter(content => {
    if (filters.value.title && !content.title.includes(filters.value.title)) return false;
    if (filters.value.category && content.category !== filters.value.category) return false;
    if (filters.value.status && content.status !== filters.value.status) return false;
    if (filters.value.author && content.author !== filters.value.author) return false;
    
    if (filters.value.readRange) {
      const [min, max] = filters.value.readRange.split('-');
      if (min === '0' && max === '100' && (content.readCount < 0 || content.readCount > 100)) return false;
      if (min === '101' && max === '500' && (content.readCount < 101 || content.readCount > 500)) return false;
      if (min === '501+' && content.readCount < 501) return false;
    }
    return true;
  });
  
  total.value = filtered.length;
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filtered.slice(start, end);
});

/* ---------------- 工具函数 ---------------- */
// 格式化日期
const formatDate = (dateString?: string) => {
  if (!dateString) return '暂无';
  const date = new Date(dateString);
  return date.toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit'
  }) + ' ' + date.toLocaleTimeString('zh-CN', {
    hour: '2-digit',
    minute: '2-digit'
  });
};

// 获取分类文本
const getCategoryText = (category?: string) => {
  if (!category) return '未知';
  return categoryTextMap[category as keyof typeof categoryTextMap] || '未知';
};

// 获取状态文本
const getStatusText = (status?: string) => {
  if (!status) return '未知';
  return statusTextMap[status as keyof typeof statusTextMap] || '未知';
};

// 获取作者文本
const getAuthorText = (author?: string) => {
  if (!author) return '未知';
  return authorTextMap[author as keyof typeof authorTextMap] || '未知';
};

// 获取分类标签样式类
const getCategoryTagClass = (category?: string) => {
  if (!category) return 'tag-gray';
  switch (category) {
    case 'article': return 'tag-blue';
    case 'video': return 'tag-purple';
    case 'image': return 'tag-info';
    case 'audio': return 'tag-green';
    default: return 'tag-gray';
  }
};

// 获取状态标签样式类
const getStatusTagClass = (status?: string) => {
  if (!status) return 'tag-gray';
  switch (status) {
    case 'published': return 'tag-success';
    case 'draft': return 'tag-gray';
    case 'review': return 'tag-warning';
    case 'rejected': return 'tag-danger';
    default: return 'tag-gray';
  }
};

// 获取状态徽章样式类（增强版）
const getStatusBadgeClass = (status?: string) => {
  if (!status) return 'badge-gray';
  switch (status) {
    case 'published': return 'badge-success';
    case 'draft': return 'badge-gray';
    case 'review': return 'badge-warning';
    case 'rejected': return 'badge-danger';
    default: return 'badge-gray';
  }
};

/* ---------------- 核心交互函数 ---------------- */
// 筛选
const handleFilter = () => {
  currentPage.value = 1;
  ElMessage({
    message: '筛选成功',
    type: 'success',
    duration: 1500
  });
};

// 重置
const resetFilter = () => {
  filters.value = {
    title: '',
    category: '',
    status: '',
    author: '',
    readRange: '',
    publishTime: ''
  };
  currentPage.value = 1;
  ElMessage({
    message: '筛选条件已重置',
    type: 'info',
    duration: 1500
  });
};

// 分页
const changePage = (page: number) => {
  if (page < 1 || page > totalPages.value) return;
  currentPage.value = page;
  ElMessage({
    message: `已切换到第 ${page} 页`,
    type: 'info',
    duration: 1000
  });
};

// 打开详情弹窗
const openDetailModal = (content: Content) => {
  currentContent.value = content;
  showDetailModal.value = true;
  // 添加弹窗动画效果
  document.body.style.overflow = 'hidden';
};

// 关闭详情弹窗
const closeDetailModal = () => {
  showDetailModal.value = false;
  currentContent.value = undefined;
  document.body.style.overflow = 'auto';
};

// 审核操作（列表页快速审核）
const handleAudit = async (content: Content) => {
  try {
    const result = await ElMessageBox.confirm(
      `请选择对作品【${content.title}】的审核结果`,
      '审核确认',
      {
        confirmButtonText: '审核通过',
        cancelButtonText: '审核驳回',
        type: 'warning',
        distinguishCancelAndClose: true,
        closeOnClickModal: false
      }
    );

    // 审核通过
    const index = rawContentList.value.findIndex(item => item.id === content.id);
    if (index !== -1) {
      rawContentList.value[index].status = 'published';
    }
    ElMessage({
      message: `作品【${content.title}】审核通过`,
      type: 'success',
      duration: 1500
    });
  } catch (error: any) {
    // 审核驳回
    if (error === 'cancel') {
      const index = rawContentList.value.findIndex(item => item.id === content.id);
      if (index !== -1) {
        rawContentList.value[index].status = 'rejected';
      }
      ElMessage({
        message: `作品【${content.title}】审核驳回`,
        type: 'info',
        duration: 1500
      });
    }
  }
};

// 详情页审核通过
const handleAuditPass = async (content: Content) => {
  if (!content) return;
  try {
    await ElMessageBox.confirm(
      `确定要审核通过作品【${content.title}】吗？`,
      '审核通过确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'success'
      }
    );

    const index = rawContentList.value.findIndex(item => item.id === content.id);
    if (index !== -1) {
      rawContentList.value[index].status = 'published';
    }
    closeDetailModal();
    ElMessage({
      message: `作品【${content.title}】审核通过`,
      type: 'success',
      duration: 1500
    });
  } catch (error) {
    ElMessage({
      message: '已取消审核通过',
      type: 'info',
      duration: 1500
    });
  }
};

// 详情页审核驳回
const handleAuditReject = async (content: Content) => {
  if (!content) return;
  try {
    await ElMessageBox.confirm(
      `确定要驳回作品【${content.title}】吗？`,
      '审核驳回确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );

    const index = rawContentList.value.findIndex(item => item.id === content.id);
    if (index !== -1) {
      rawContentList.value[index].status = 'rejected';
    }
    closeDetailModal();
    ElMessage({
      message: `作品【${content.title}】已驳回`,
      type: 'info',
      duration: 1500
    });
  } catch (error) {
    ElMessage({
      message: '已取消审核驳回',
      type: 'info',
      duration: 1500
    });
  }
};

// 删除内容
const handleDelete = async (content?: Content) => {
  if (!content) return;
  try {
    await ElMessageBox.confirm(
      `确定要删除作品【${content.title}】吗？此操作不可恢复！`,
      '删除确认',
      {
        confirmButtonText: '确定删除',
        cancelButtonText: '取消',
        type: 'warning'
      }
    );

    // 执行删除
    rawContentList.value = rawContentList.value.filter(item => item.id !== content.id);
    if (contentList.value.length === 0 && currentPage.value > 1) {
      currentPage.value -= 1;
    }
    
    // 如果在详情页，关闭弹窗
    if (showDetailModal.value) {
      closeDetailModal();
    }

    ElMessage({
      message: `作品【${content.title}】已删除`,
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

onMounted(() => {
  console.log('内容管理页面初始化完成，交互功能已就绪');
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
  --bg-page: #010101;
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

/* ---------------- 原有样式 ---------------- */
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
  }
  
  .stats-grid {
    grid-template-columns: repeat(2, 1fr);
  }
  
  .log-item {
    grid-template-columns: 120px 1fr 80px;
    font-size: 13px;
  }
  
  .detail-modal-footer {
    flex-direction: column;
    gap: 16px;
  }
  
  .footer-left, .footer-right {
    width: 100%;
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
    gap: 4px !important;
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

  .cover-img {
    width: 60px;
    height: 45px;
  }

  .content-title {
    max-width: 120px;
  }
}
</style>