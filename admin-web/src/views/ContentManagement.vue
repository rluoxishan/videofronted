<template>
  <section class="content-management-container">
    <!-- 详情弹窗 -->
    <div class="modal-overlay" v-if="detailVisible" @click="detailVisible = false">
      <div class="detail-modal simple-modal" @click.stop>
        <div class="detail-modal-header">
          <h2 class="detail-title">{{ currentContent?.content || '作品详情' }}</h2>
          <button class="close-btn" @click="detailVisible = false">
            <i class="el-icon-close"></i>
          </button>
        </div>
        <div class="detail-modal-body simple-body">
          <!-- 媒体资源展示 -->
          <div class="media-container">
            <!-- 视频资源 -->
            <div v-if="isVideoResource(currentContent?.resources?.[0])" class="video-container">
              <img 
                :src="getVideoCoverSync(currentContent?.resources?.[0])" 
                alt="视频封面" 
                class="media-cover"
                @click="openMediaPreview(currentContent?.resources?.[0])"
              >
              <div class="video-play-icon">
                <i class="el-icon-video-play"></i>
              </div>
            </div>
            <!-- 图片资源 -->
            <div v-else class="image-grid">
              <div 
                v-for="(resource, idx) in currentContent?.resources || []" 
                :key="idx" 
                class="image-item"
              >
                <img 
                  :src="getFullResourceUrl(resource?.url)" 
                  :alt="`作品图片${idx+1}`" 
                  class="media-cover"
                  @click="openMediaPreview(resource)"
                >
              </div>
            </div>
          </div>

          <!-- 作品信息 -->
          <div class="info-section">
            <div class="info-row">
              <span class="info-label">ID:</span>
              <span class="info-value">{{ currentContent?.id || '无' }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">作者:</span>
              <span class="info-value">{{ getAuthorText(currentContent?.publisher) }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">发布时间:</span>
              <span class="info-value">{{ formatDate(currentContent?.publish_time) }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">状态:</span>
              <span class="info-value">
                <span :class="['status-tag', getStatusTagClass(currentContent?.status_1)]">
                  {{ getStatusText(currentContent?.status_1) }}
                </span>
              </span>
            </div>
            <!-- 显示驳回原因 -->
            <div class="info-row" v-if="currentContent?.status_1 === 2 && currentContent.rejectReason">
              <span class="info-label">驳回原因:</span>
              <span class="info-value reject-reason">{{ currentContent.rejectReason }}</span>
            </div>
            <div class="info-row">
              <span class="info-label">标签:</span>
              <div class="tag-group">
                <span v-for="tag in currentContent?.tags || []" :key="tag.id" class="tag">{{ tag.name }}</span>
                <span v-if="!(currentContent?.tags && currentContent.tags.length)" class="empty-text">暂无标签</span>
              </div>
            </div>
          </div>

          <!-- 数据统计 -->
          <div class="stats-section">
            <div class="stat-item">
              <span class="stat-value">{{ currentContent?.like_count || 0 }}</span>
              <span class="stat-label">点赞</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ currentContent?.comment_count || 0 }}</span>
              <span class="stat-label">评论</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ currentContent?.view_count || 0 }}</span>
              <span class="stat-label">浏览</span>
            </div>
            <div class="stat-item">
              <span class="stat-value">{{ currentContent?.collect_count || 0 }}</span>
              <span class="stat-label">收藏</span>
            </div>
          </div>
        </div>
        <div class="detail-modal-footer simple-footer">
          <button class="btn btn-default" @click="detailVisible = false">
            返回列表
          </button>
          <div class="btn-group" v-if="currentContent">
            <!-- 状态操作按钮 -->
            <button 
              v-if="currentContent.status_1 !== 1"
              class="btn btn-success" 
              @click="handleSetStatus(currentContent, 1)"
            >
              设为正常
            </button>
            <button 
              v-if="currentContent.status_1 !== 2"
              class="btn btn-warning" 
              @click="openRejectModal(currentContent)"
            >
              驳回
            </button>
          </div>
        </div>
      </div>
    </div>

    <!-- 媒体预览弹窗 -->
    <div class="modal-overlay" v-if="mediaPreviewVisible" @click="mediaPreviewVisible = false">
      <div class="media-preview-container" @click.stop>
        <button class="media-preview-close" @click="mediaPreviewVisible = false">
          <i class="el-icon-close"></i>
        </button>
        <img 
          v-if="previewMediaType === 'image'"
          :src="previewMediaUrl" 
          alt="作品预览" 
          class="preview-img"
        >
        <video 
          v-if="previewMediaType === 'video'"
          :src="previewMediaUrl" 
          controls 
          class="preview-video"
          :poster="previewMediaPoster"
          preload="auto"
          playsinline
        >
          您的浏览器不支持HTML5视频播放
        </video>
      </div>
    </div>

    <!-- 驳回弹窗 -->
    <div class="modal-overlay" v-if="rejectVisible" @click="rejectVisible = false">
      <div class="detail-modal simple-modal reject-modal" @click.stop>
        <div class="detail-modal-header">
          <h2 class="detail-title">驳回作品</h2>
          <button class="close-btn" @click="rejectVisible = false">
            <i class="el-icon-close"></i>
          </button>
        </div>
        <div class="detail-modal-body simple-body">
          <div class="form-group">
            <label class="form-label">驳回原因 <span class="required">*</span></label>
            <textarea 
              v-model="rejectReason" 
              class="form-textarea" 
              placeholder="请输入驳回原因..."
              rows="4"
            ></textarea>
          </div>
        </div>
        <div class="detail-modal-footer simple-footer">
          <button class="btn btn-default" @click="rejectVisible = false">取消</button>
          <button class="btn btn-danger" @click="confirmReject">确认驳回</button>
        </div>
      </div>
    </div>

    <!-- 页面头部 -->
    <div class="page-header">
      <h1 class="page-title">作品管理</h1>
      <p class="page-desc">管理平台所有作品信息、状态及审核</p>
    </div>

    <!-- 筛选区域 -->
    <div class="filter-card">
      <div class="filter-body">
        <div class="filter-grid">
          <div class="filter-group">
            <label class="filter-label">作品标签</label>
            <select v-model="filters.tag" class="custom-select" @change="handleFilter">
              <option value="">全部</option>
              <option value="前端">前端</option>
              <option value="后端">后端</option>
              <option value="UI/UX">UI/UX</option>
              <option value="面试">面试</option>
              <option value="性能优化">性能优化</option>
              <option value="实战教程">实战教程</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">作品状态</label>
            <select v-model="filters.status" class="custom-select" @change="handleFilter">
              <option value="">全部</option>
              <option value="0">审核中</option>
              <option value="1">正常</option>
              <option value="2">驳回</option>
            </select>
          </div>

          <div class="filter-group">
            <label class="filter-label">媒体类型</label>
            <select v-model="filters.mediaType" class="custom-select" @change="handleFilter">
              <option value="">全部</option>
              <option value="image">图片</option>
              <option value="video">视频</option>
            </select>
          </div>
        </div>
        <div class="filter-actions">
          <button class="btn btn-primary" @click="handleFilter">查询</button>
          <button class="btn btn-default" @click="resetFilter">重置</button>
        </div>
      </div>
    </div>

    <!-- 内容列表区域 -->
    <div class="list-card">
      <div class="table-container" :key="currentPageNum">
        <table class="data-table">
          <thead>
            <tr class="table-header-row">
              <th>ID</th>
              <th>资源</th>
              <th>内容</th>
              <th>作者</th>
              <th>状态</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr 
              v-for="(content, index) in contentList" 
              :key="content.id" 
              class="table-body-row"
              :class="index % 2 === 0 ? 'row-even' : 'row-odd'"
            >
              <td class="table-cell">{{ content.id }}</td>
              <td class="table-cell">
                <div class="table-resource-container">
                  <div v-if="isVideoResource(content.resources?.[0])" class="video-cover-container">
                    <img 
                      :src="getVideoCoverSync(content.resources?.[0])" 
                      alt="视频封面" 
                      class="cover-img"
                      @click="openMediaPreview(content.resources?.[0])"
                    >
                    <div class="video-play-icon-sm">
                      <i class="el-icon-video-play"></i>
                    </div>
                  </div>
                  <div v-else class="table-image-grid">
                    <div 
                      v-for="(resource, idx) in (content.resources || []).slice(0, 3)" 
                      :key="idx" 
                      class="table-image-item"
                    >
                      <img 
                        :src="getFullResourceUrl(resource?.url)" 
                        :alt="`图片${idx+1}`" 
                        class="cover-img"
                        @click="openMediaPreview(resource)"
                      >
                    </div>
                    <div v-if="(content.resources?.length || 0) > 3" class="table-image-more">
                      +{{ (content.resources?.length || 0) - 3 }}
                    </div>
                  </div>
                </div>
              </td>
              <td class="table-cell content-title">{{ content.content }}</td>
              <td class="table-cell">{{ getAuthorText(content.publisher) }}</td>
              <td class="table-cell">
                <span :class="['status-tag', getStatusTagClass(content.status_1)]">
                  {{ getStatusText(content.status_1) }}
                </span>
              </td>
              <td class="table-cell operation-cell">
                <div class="operation-btn-group">
                  <button 
                    class="btn btn-primary btn-sm"
                    @click="openDetailModal(content)"
                  >
                    详情
                  </button>
                  <!-- 状态操作按钮组 -->
                  <div class="status-buttons">
                    <button 
                      v-if="content.status_1 !== 1"
                      class="btn btn-success btn-sm"
                      @click="handleSetStatus(content, 1)"
                    >
                      正常
                    </button>
                    <button 
                      v-if="content.status_1 !== 2"
                      class="btn btn-warning btn-sm"
                      @click="openRejectModal(content)"
                    >
                      驳回
                    </button>
                  </div>
                </div>
              </td>
            </tr>
            <!-- 加载中提示 -->
            <tr v-if="isLoading" class="loading-row">
              <td colspan="6" class="loading-cell">
                <div class="loading-content">加载中...</div>
              </td>
            </tr>
            <!-- 空数据提示 -->
            <tr v-if="!contentList.length && !isLoading" class="empty-row">
              <td colspan="6" class="empty-cell">
                <div class="empty-state">
                  <i class="el-icon-file-text empty-icon"></i>
                  <p class="empty-text">暂无作品数据</p>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页组件 -->
      <div class="pagination-container">
        <div class="pagination-info">
          已加载 <strong>{{ totalLoaded }}</strong> 条数据 | 
          第 <strong>{{ currentPageNum }}</strong> 页 | 
          每页 <strong>{{ pageSize }}</strong> 条
        </div>
        <div class="pagination-controls">
          <button
            class="pagination-btn"
            :disabled="currentPageNum === 1 || isLoading"
            @click="handlePrevPage"
          >
            上一页
          </button>
          <button
            class="pagination-btn"
            :disabled="!hasMore || isLoading"
            @click="handleNextPage"
          >
            <span v-if="isLoading">加载中...</span>
            <span v-else>下一页</span>
          </button>
        </div>
      </div>
    </div>
  </section>
</template>



<script setup lang="ts">
// 核心修复：导入缺失的 Ref 和 watch
import { ref, computed, onMounted, Ref, watch } from 'vue';
import axios from 'axios';

// 兼容所有 Axios 版本的类型定义
type AxiosResponse<T = any> = any;

// ===================== 1. 接口类型定义 =====================
// 保持接口定义不变
interface RequestParams {
  nextcursor: string | null;
  page: number;
  pageSize: number;
  [property: string]: any;
}

interface Pagination {
  total: number;
  page: number;
  pageSize: number;
  hasMore: boolean;
}

interface ApiResponse {
  code: number;
  msg: string;
  data: {
    pagination: Pagination;
    list: WorkItem[];
    nextCursor: string;
  };
  [property: string]: any;
}

interface WorkItem {
  id: string;
  content: string;
  publish_time: string;
  status_1: number;
  like_count: number;
  comment_count: number;
  collect_count: number;
  view_count: number;
  rejectReason?: string;
  publisher: Publisher;
  resources: ResourceItem[];
  tags: TagItem[];
  [property: string]: any;
}

interface Publisher {
  id: number;
  avatar: string | null;
  name: string;
  [property: string]: any;
}

interface ResourceItem {
  url: string;
  type: number;
  sort: number;
  coverUrl?: string;
  [property: string]: any;
}

interface TagItem {
  id: string;
  name: string;
  [property: string]: any;
}

// ===================== 2. 全局配置 =====================
const API_BASE_URL = '';
const API_PATH = '/admin/visit/manager';

const request = axios.create({
  baseURL: API_BASE_URL,
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json;charset=UTF-8'
  }
});

// ===================== 3. 状态管理 =====================
const mediaPreviewVisible = ref(false);
const previewMediaUrl = ref('');
const previewMediaType = ref<'image' | 'video'>('image');
const previewMediaPoster = ref('');

const detailVisible = ref(false);
const rejectVisible = ref(false);
const rejectReason = ref('');
const currentContent = ref<WorkItem | null>(null);

const currentPageNum = ref(1);
const pageSize = ref(10);
const currentNextCursor = ref<string | null>('');
const hasMore = ref(true);
const isLoading = ref(false);

const contentListData = ref<WorkItem[]>([]);
const pageCache = ref<Record<number, {
  data: WorkItem[];
  nextCursor: string | null;
}>>({});

const filters = ref<{
  tag: string;
  status: string;
  mediaType: string;
}>({
  tag: '',
  status: '',
  mediaType: ''
});

const defaultCover = 'https://picsum.photos/200/200?random=1';

// ===================== 4. 计算属性 =====================
const contentList = computed(() => contentListData.value);
const totalLoaded = computed(() => {
  return Object.values(pageCache.value).reduce((total, page) => {
    return total + page.data.length;
  }, 0);
});

// ===================== 5. 工具函数 =====================
const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '无';
  try {
    const date = new Date(dateStr);
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
  } catch (e) {
    return dateStr;
  }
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
    0: 'status-pending',
    1: 'status-normal',
    2: 'status-rejected'
  };
  return classMap[status || -1] || 'status-unknown';
};

const getFullResourceUrl = (url?: string): string => {
  if (!url) return defaultCover;
  if (url.startsWith('/') && !url.startsWith('http')) {
    return API_BASE_URL + url;
  }
  return url;
};

const isVideoResource = (resource?: ResourceItem): boolean => {
  if (!resource) return false;
  return resource.type === 0;
};

const getVideoCoverSync = (resource?: ResourceItem): string => {
  if (!resource) return defaultCover;
  if (resource.type === 0) {
    return resource.coverUrl ? getFullResourceUrl(resource.coverUrl) : defaultCover;
  }
  return getFullResourceUrl(resource.url);
};

const openMediaPreview = (resource?: ResourceItem) => {
  if (!resource) return;
  
  previewMediaUrl.value = getFullResourceUrl(resource.url);
  
  if (resource.type === 0) {
    previewMediaType.value = 'video';
    previewMediaPoster.value = resource.coverUrl ? getFullResourceUrl(resource.coverUrl) : defaultCover;
  } else {
    previewMediaType.value = 'image';
    previewMediaPoster.value = '';
  }
  
  mediaPreviewVisible.value = true;
  document.body.style.overflow = 'hidden';
};

// 核心修复：修改 openDetailModal 函数，直接添加滚动控制，不再尝试重新赋值
const openDetailModal = (content: WorkItem) => {
  currentContent.value = content;
  detailVisible.value = true;
  // 滚动到顶部，避免弹窗内容定位问题
  document.body.style.overflow = 'hidden';
};

const openRejectModal = (content: WorkItem) => {
  currentContent.value = content;
  rejectReason.value = content.rejectReason || '';
  rejectVisible.value = true;
  document.body.style.overflow = 'hidden';
};

// ===================== 6. 核心请求函数 =====================
const fetchContentList = async (reset = false): Promise<void> => {
  if (reset) {
    pageCache.value = {};
    currentPageNum.value = 1;
    hasMore.value = true;
    contentListData.value = [];
    currentNextCursor.value = '';
  }
  
  if (!hasMore.value || isLoading.value) return;
  isLoading.value = true;
  
  try {
    const params: RequestParams = {
      nextcursor: currentNextCursor.value,
      page: currentPageNum.value,
      pageSize: pageSize.value
    };
    
    const token = localStorage.getItem('admin-token');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json;charset=UTF-8'
    };
    if (token && token.trim() !== 'null' && token.trim() !== '') {
      headers.Authorization = token.trim();
    }
    
    const response: AxiosResponse<ApiResponse> = await axios.post(
      `${API_BASE_URL}${API_PATH}`,
      params,
      { headers, timeout: 10000 }
    );
    
    if (response.data.code !== 200) {
      throw new Error(`接口返回错误：${response.data.msg || '未知错误'}`);
    }
    
    const result = response.data;
    
    if (result && result.data && Array.isArray(result.data.list)) {
      const pageData = result.data.list || [];
      const nextCursor = result.data.nextCursor || '';
      const paginationHasMore = result.data.pagination?.hasMore || false;
      
      let filteredData = [...pageData];
      
      if (filters.value.tag) {
        filteredData = filteredData.filter(item => 
          item.tags && item.tags.some((tag: TagItem) => tag.name === filters.value.tag)
        );
      }
      
      if (filters.value.status) {
        const statusNum = parseInt(filters.value.status);
        filteredData = filteredData.filter(item => item.status_1 === statusNum);
      }
      
      if (filters.value.mediaType) {
        const isVideo = filters.value.mediaType === 'video';
        filteredData = filteredData.filter(item => 
          item.resources && item.resources.length > 0 && item.resources[0].type === (isVideo ? 0 : 1)
        );
      }
      
      pageCache.value[currentPageNum.value] = {
        data: filteredData,
        nextCursor
      };
      
      contentListData.value = [...filteredData];
      currentNextCursor.value = nextCursor;
      hasMore.value = paginationHasMore || (nextCursor.trim() !== '');
    } else {
      contentListData.value = [];
      hasMore.value = false;
    }
    
  } catch (error: any) {
    console.error('===== 请求错误详情 =====', error);
    
    let errorMsg = '获取作品列表失败';
    if (error.code === 'ERR_NETWORK') {
      errorMsg = '网络错误：请检查Vite代理配置是否生效，或后端服务是否运行在 localhost:8080';
    } else if (error.response?.status === 401) {
      errorMsg = 'Token无效：请检查localStorage中的admin-token是否和Apifox一致';
    } else if (error.response?.status === 500) {
      errorMsg = `后端错误：${error.response.data?.msg || '未知错误'}`;
    } else {
      errorMsg = error.message || errorMsg;
    }
    alert(errorMsg);
    
    if (reset) contentListData.value = [];
    hasMore.value = false;
    
  } finally {
    isLoading.value = false;
  }
};

// ===================== 7. 分页控制函数 =====================
const handlePrevPage = () => {
  if (currentPageNum.value > 1 && !isLoading.value) {
    isLoading.value = true;
    currentPageNum.value--;
    
    try {
      const cachedPage = pageCache.value[currentPageNum.value];
      if (cachedPage) {
        contentListData.value = [...cachedPage.data];
        currentNextCursor.value = cachedPage.nextCursor;
        hasMore.value = true;
      } else {
        fetchContentList(false);
      }
    } catch (error) {
      console.error('加载上一页失败:', error);
      currentPageNum.value++;
      alert('加载上一页失败，请重试');
    } finally {
      isLoading.value = false;
    }
  }
};

const handleNextPage = async () => {
  if (hasMore.value && !isLoading.value) {
    currentPageNum.value++;
    try {
      await fetchContentList(false);
    } catch (error) {
      console.error('加载下一页失败:', error);
      currentPageNum.value--;
      alert('加载下一页失败，请重试');
    }
  } else if (!hasMore.value) {
    alert('已加载全部数据');
  }
};

// ===================== 8. 筛选控制函数 =====================
const handleFilter = () => {
  fetchContentList(true);
};

const resetFilter = () => {
  filters.value = {
    tag: '',
    status: '',
    mediaType: ''
  };
  fetchContentList(true);
};

// ===================== 9. 状态操作函数 =====================
const handleSetStatus = (content: WorkItem, status: number) => {
  if (!content.id) {
    alert('作品ID不能为空');
    return;
  }
  
  isLoading.value = true;
  
  setTimeout(() => {
    const updateStatus = (item: WorkItem) => {
      item.status_1 = status;
      if (status === 2) {
        item.rejectReason = rejectReason.value;
      } else {
        delete item.rejectReason;
      }
    };
    
    const index = contentListData.value.findIndex(item => item.id === content.id);
    if (index !== -1) {
      updateStatus(contentListData.value[index]);
    }
    
    Object.values(pageCache.value).forEach(page => {
      const item = page.data.find(i => i.id === content.id);
      if (item) updateStatus(item);
    });
    
    if (currentContent.value && currentContent.value.id === content.id) {
      updateStatus(currentContent.value);
    }
    
    alert(status === 1 ? '作品已设为正常状态' : '作品已驳回');
    rejectVisible.value = false;
    isLoading.value = false;
    document.body.style.overflow = '';
    
  }, 800);
};

const confirmReject = () => {
  if (!rejectReason.value.trim()) {
    alert('请输入驳回原因');
    return;
  }
  
  if (currentContent.value) {
    handleSetStatus(currentContent.value, 2);
  }
};

// ===================== 10. 页面初始化 =====================
onMounted(() => {
  fetchContentList(true);
  
  // 监听弹窗关闭事件，恢复页面滚动
  watch([detailVisible, rejectVisible, mediaPreviewVisible], () => {
    if (!detailVisible.value && !rejectVisible.value && !mediaPreviewVisible.value) {
      document.body.style.overflow = '';
    }
  });
});
</script>

<style scoped>
/* 保持样式内容不变 */
.content-management-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: 100vh;
}

.simple-modal {
  background: #fff;
  border-radius: 8px;
  width: 90%;
  max-width: 900px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  position: relative;
  animation: modalFadeIn 0.3s ease-out;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

/* 弹窗居中样式 - 核心优化 */
.modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1000;
  padding: 20px;
  overflow-y: auto;
}

/* 弹窗动画 */
@keyframes modalFadeIn {
  from {
    opacity: 0;
    transform: translateY(-20px) scale(0.98);
  }
  to {
    opacity: 1;
    transform: translateY(0) scale(1);
  }
}

.simple-body {
  padding: 20px;
  border-top: 1px solid #f0f0f0;
  border-bottom: 1px solid #f0f0f0;
  overflow-y: auto;
  flex: 1;
}

.simple-footer {
  padding: 15px 20px;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
  background-color: #f9f9f9;
  border-radius: 0 0 8px 8px;
}

/* 详情弹窗头部 */
.detail-modal-header {
  padding: 16px 20px;
  display: flex;
  justify-content: space-between;
  align-items: center;
  border-bottom: 1px solid #f0f0f0;
  background-color: #f9f9f9;
  border-radius: 8px 8px 0 0;
}

.detail-title {
  margin: 0;
  font-size: 18px;
  color: #333;
  font-weight: 600;
  max-width: 80%;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

.close-btn {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #999;
  padding: 0;
  width: 32px;
  height: 32px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  transition: all 0.2s;
}

.close-btn:hover {
  background-color: #e8e8e8;
  color: #666;
}

/* 页面头部 */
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

.custom-select {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  background-color: white;
  font-size: 14px;
  color: #333;
  cursor: pointer;
  transition: border-color 0.2s;
}

.custom-select:focus {
  outline: none;
  border-color: #1890ff;
}

.filter-actions {
  display: flex;
  gap: 10px;
}

/* 列表区域 */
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

.content-title {
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

/* 资源展示 */
.table-resource-container {
  display: flex;
  align-items: center;
}

.cover-img {
  width: 60px;
  height: 60px;
  object-fit: cover;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.2s;
}

.cover-img:hover {
  transform: scale(1.05);
}

.table-image-grid {
  display: flex;
  position: relative;
}

.table-image-item {
  margin-right: 4px;
}

.table-image-more {
  position: absolute;
  right: 0;
  top: 0;
  width: 60px;
  height: 60px;
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 4px;
  font-size: 14px;
}

.video-cover-container {
  position: relative;
}

.video-play-icon-sm {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: white;
  font-size: 16px;
  background-color: rgba(0, 0, 0, 0.5);
  width: 24px;
  height: 24px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 状态标签 */
.status-tag {
  padding: 2px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: white;
  font-weight: 500;
}

.status-pending {
  background-color: #faad14;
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

/* 操作按钮 */
.operation-btn-group {
  display: flex;
  align-items: center;
  flex-wrap: nowrap;
  gap: 4px;
}

.status-buttons {
  display: flex;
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

/* 空数据/加载中 */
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
}

.pagination-btn:hover:not(:disabled) {
  border-color: #1890ff;
  color: #1890ff;
}

.pagination-btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 媒体预览 */
.media-preview-container {
  position: relative;
  max-width: 90%;
  max-height: 90vh;
  animation: modalFadeIn 0.3s ease-out;
}

.media-preview-close {
  position: absolute;
  top: -40px;
  right: 0;
  background: none;
  border: none;
  color: white;
  font-size: 24px;
  cursor: pointer;
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border-radius: 50%;
  background-color: rgba(0, 0, 0, 0.5);
  transition: background-color 0.2s;
}

.media-preview-close:hover {
  background-color: rgba(0, 0, 0, 0.7);
}

.preview-img, .preview-video {
  max-width: 100%;
  max-height: 90vh;
  border-radius: 8px;
}

/* 驳回弹窗 */
.reject-modal {
  max-width: 500px;
}

.form-group {
  margin-bottom: 16px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  color: #333;
  font-weight: 500;
}

.required {
  color: #ff4d4f;
}

.form-textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  resize: vertical;
  box-sizing: border-box;
  font-size: 14px;
  min-height: 100px;
  transition: border-color 0.2s;
}

.form-textarea:focus {
  outline: none;
  border-color: #1890ff;
}

/* 媒体容器 */
.media-container {
  margin-bottom: 20px;
}

.media-cover {
  max-width: 100%;
  border-radius: 4px;
  cursor: pointer;
  transition: transform 0.2s;
}

.media-cover:hover {
  transform: scale(1.01);
}

.image-grid {
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
  gap: 10px;
  margin-top: 10px;
}

.video-container {
  position: relative;
  display: inline-block;
  max-width: 100%;
}

.video-play-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  background-color: rgba(0, 0, 0, 0.5);
  color: white;
  width: 40px;
  height: 40px;
  border-radius: 50%;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  transition: all 0.2s;
}

.video-container:hover .video-play-icon {
  background-color: rgba(0, 0, 0, 0.7);
  transform: translate(-50%, -50%) scale(1.1);
}

/* 信息区域 */
.info-section {
  margin-bottom: 20px;
}

.info-row {
  margin-bottom: 12px;
  display: flex;
  align-items: flex-start;
}

.info-label {
  width: 80px;
  color: #666;
  flex-shrink: 0;
  font-weight: 500;
}

.info-value {
  flex-grow: 1;
  color: #333;
}

.reject-reason {
  color: #ff4d4f;
  font-weight: 500;
}

.tag-group {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
  flex-grow: 1;
}

.tag {
  background-color: #f0f2f5;
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
  color: #666;
  transition: all 0.2s;
}

.tag:hover {
  background-color: #e8e8e8;
}

/* 数据统计 */
.stats-section {
  display: flex;
  gap: 20px;
  flex-wrap: wrap;
  padding-top: 10px;
  border-top: 1px dashed #eee;
}

.stat-item {
  text-align: center;
  flex: 1;
  min-width: 80px;
}

.stat-value {
  display: block;
  font-size: 24px;
  font-weight: bold;
  color: #333;
}

.stat-label {
  color: #666;
  font-size: 14px;
}

/* 修复小屏幕适配 */
@media (max-width: 768px) {
  .simple-modal {
    width: 95%;
    max-height: 95vh;
  }
  
  .filter-grid {
    flex-direction: column;
    gap: 12px;
  }
  
  .filter-group {
    min-width: 100%;
  }
  
  .stats-section {
    gap: 10px;
  }
  
  .stat-item {
    min-width: 60px;
  }
  
  .stat-value {
    font-size: 18px;
  }
}
</style>