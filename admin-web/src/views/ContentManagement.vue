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
              />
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
                />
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
            <!-- 显示操作原因 -->
            <div class="info-row" v-if="currentContent?.status_1 === 0 && currentContent.operateReason">
              <span class="info-label">下架原因:</span>
              <span class="info-value reject-reason">{{ currentContent.operateReason }}</span>
            </div>
            <div class="info-row" v-else-if="currentContent?.status_1 === 1 && currentContent.operateReason">
              <span class="info-label">恢复正常原因:</span>
              <span class="info-value">{{ currentContent.operateReason }}</span>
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
            <!-- 状态切换按钮：根据status_1显示不同文字 -->
            <button 
              class="btn"
              :class="currentContent.status_1 === 1 ? 'btn-warning' : 'btn-success'"
              @click="openStatusModal(currentContent)"
            >
              {{ currentContent.status_1 === 1 ? '下架' : '设为正常' }}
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
        />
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

    <!-- 状态操作弹窗（下架/正常） -->
    <div class="modal-overlay" v-if="operateVisible" @click="operateVisible = false">
      <div class="detail-modal simple-modal reject-modal" @click.stop>
        <div class="detail-modal-header">
          <h2 class="detail-title">{{ operateTargetStatus === 0 ? '下架作品' : '恢复作品正常状态' }}</h2>
          <button class="close-btn" @click="operateVisible = false">
            <i class="el-icon-close"></i>
          </button>
        </div>
        <div class="detail-modal-body simple-body">
          <!-- 下架时显示理由输入框（无字数限制） -->
          <div v-if="operateTargetStatus === 0" class="form-group">
            <label class="form-label">下架原因 <span class="required">*</span></label>
            <textarea 
              v-model="operateReason" 
              class="form-textarea" 
              placeholder="请输入下架原因..."
              rows="4"
            ></textarea>
          </div>
          
          <!-- 设为正常时显示提示文本 -->
          <div v-else class="normal-tip">
            <p>确认将该作品恢复为正常展示状态？</p>
            <p class="tip-text">系统将自动填写操作理由，无需手动输入。</p>
          </div>
        </div>
        <div class="detail-modal-footer simple-footer">
          <button class="btn btn-default" @click="operateVisible = false">取消</button>
          <button 
            class="btn" 
            :class="operateTargetStatus === 0 ? 'btn-danger' : 'btn-success'"
            @click="confirmOperate"
            :disabled="operateTargetStatus === 0 && !operateReason.trim()"
          >
            {{ operateTargetStatus === 0 ? '确认下架' : '确认恢复正常' }}
          </button>
        </div>
      </div>
    </div>

    <!-- 页面头部 -->
  

    <!-- 高级筛选区域（最终修复版） -->
    <div class="filter-card">
      <div class="filter-body">
        <div class="filter-grid">
          <!-- 发布时间范围 -->
          <div class="filter-group">
            <label class="filter-label">发布时间范围</label>
            <el-date-picker
              v-model="searchParams.publish_time_range"
              type="daterange"
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD HH:mm:ss"
              :picker-options="datePickerOptions"
              clearable
            ></el-date-picker>
          </div>

          <!-- 核心修复：作品状态筛选（单选，仅正常/下架） -->
          <div class="filter-group">
            <label class="filter-label">作品状态</label>
            <el-select
              v-model="statusFilterSingle"
              placeholder="选择状态"
              clearable
            >
              <el-option label="正常" value="1"></el-option>
              <el-option label="已下架" value="0"></el-option>
            </el-select>
          </div>

          <!-- 标签筛选（支持并集搜索，逗号分隔） -->
          <div class="filter-group">
            <label class="filter-label">作品标签（并集搜索）</label>
            <el-autocomplete
              v-model="tagFilterInput"
              placeholder="输入标签关键词（多个标签用逗号分隔）"
              :fetch-suggestions="queryTags"
              clearable
              @select="handleTagSelect"
              @clear="handleTagClear"
              @input="handleTagInput"
            />
            <div class="tag-tips">
              <small>提示：输入多个标签用逗号分隔，将搜索包含任意一个标签的作品</small>
            </div>
          </div>
        </div>

        <!-- 数据范围筛选 -->
        <div class="filter-grid mt-20">
          <!-- 点赞数范围 -->
          <div class="filter-group">
            <label class="filter-label">点赞数范围</label>
            <div class="number-range">
              <el-input
                v-model.number="searchParams.like_count_range[0]"
                placeholder="最小值"
                type="number"
                min="0"
                clearable
              ></el-input>
              <span class="range-sep">-</span>
              <el-input
                v-model.number="searchParams.like_count_range[1]"
                placeholder="最大值"
                type="number"
                min="0"
                clearable
              ></el-input>
            </div>
          </div>

          <!-- 评论数范围 -->
          <div class="filter-group">
            <label class="filter-label">评论数范围</label>
            <div class="number-range">
              <el-input
                v-model.number="searchParams.comment_count_range[0]"
                placeholder="最小值"
                type="number"
                min="0"
                clearable
              ></el-input>
              <span class="range-sep">-</span>
              <el-input
                v-model.number="searchParams.comment_count_range[1]"
                placeholder="最大值"
                type="number"
                min="0"
                clearable
              ></el-input>
            </div>
          </div>

          <!-- 浏览数范围 -->
          <div class="filter-group">
            <label class="filter-label">浏览数范围</label>
            <div class="number-range">
              <el-input
                v-model.number="searchParams.view_count_range[0]"
                placeholder="最小值"
                type="number"
                min="0"
                clearable
              ></el-input>
              <span class="range-sep">-</span>
              <el-input
                v-model.number="searchParams.view_count_range[1]"
                placeholder="最大值"
                type="number"
                min="0"
                clearable
              ></el-input>
            </div>
          </div>
        </div>

        <div class="filter-actions">
          <button class="btn btn-primary" @click="handleSearch">搜索</button>
          <button class="btn btn-default" @click="resetSearch">重置</button>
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
                    />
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
                      />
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
                  <button 
                    class="btn btn-sm"
                    :class="content.status_1 === 1 ? 'btn-warning' : 'btn-success'"
                    @click="openStatusModal(content)"
                  >
                    {{ content.status_1 === 1 ? '下架' : '设为正常' }}
                  </button>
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

      <!-- 加载更多按钮（替代原分页） -->
      <div class="load-more-container">
        <div class="load-more-info">
          共加载 <strong>{{ totalLoaded }}</strong> 条数据
        </div>
        <button
          class="load-more-btn"
          :disabled="!hasMore || isLoading"
          @click="handleLoadMore"
        >
          <span v-if="isLoading">加载中...</span>
          <span v-else-if="hasMore">加载更多</span>
          <span v-else>已加载全部数据</span>
        </button>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import axios from 'axios';
import { ElDatePicker, ElSelect, ElOption, ElInput, ElAutocomplete } from 'element-plus';

// 兼容 Axios 类型
type AxiosResponse<T = any> = any;

// ===================== 1. 接口类型定义 =====================
interface Request {
  /**
   * 评论数范围
   */
  comment_count_range: number[];
  /**
   * 点赞数范围
   */
  like_count_range: number[];
  /**
   * 发布时间范围
   */
  publish_time_range: string[];
  /**
   * 作品状态
   */
  status_list: number[];
  /**
   * 标签列表（并集搜索）
   */
  tags: string[];
  /**
   * 浏览数范围
   */
  view_count_range: number[];
  /**
   * 作品数范围
   */
  work_count_range: number[];
  [property: string]: any;
}

interface SearchResponse {
  code: number;
  data: {
    list: WorkItem[];
    nextCursor: string;
  };
  msg: string;
}

interface WorkItem {
  id: string;
  content: string;
  publish_time: string;
  status_1: number; // 0=下架，1=正常
  status?: number;
  like_count: number;
  comment_count: number;
  collect_count: number;
  view_count: number;
  operateReason?: string;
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

interface OperateStatusParams {
  workid: string;
  status: number;
  reason: string;
}

interface OperateStatusResponse {
  code: number;
  msg: string;
}

// ===================== 2. 全局配置 =====================
const API_BASE_URL = ''; 
const OPERATE_STATUS_API = '/admin/work/status/operate';
const SEARCH_WORKS_API = '/admin/management/works'; 

// 标签池（实际项目从接口获取）
const ALL_TAGS = ref<string[]>(['前端', '后端', 'UI/UX', '面试', '性能优化', '实战教程']);

const NORMAL_DEFAULT_REASON = '管理员操作恢复作品正常展示状态，作品内容合规无违规问题';
const PAGE_SIZE = 10; 

// 日期选择器配置
const datePickerOptions = ref({
  disabledDate: (date: Date) => {
    return date.getTime() > Date.now();
  },
  shortcuts: [
    {
      text: '近7天',
      onClick(picker: any) {
        const end = new Date();
        const start = new Date();
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 7);
        picker.$emit('pick', [start, end]);
      }
    },
    {
      text: '近30天',
      onClick(picker: any) {
        const end = new Date();
        const start = new Date();
        start.setTime(start.getTime() - 3600 * 1000 * 24 * 30);
        picker.$emit('pick', [start, end]);
      }
    },
    {
      text: '本月',
      onClick(picker: any) {
        const end = new Date();
        const start = new Date(new Date().getFullYear(), new Date().getMonth(), 1);
        picker.$emit('pick', [start, end]);
      }
    },
    {
      text: '上月',
      onClick(picker: any) {
        const now = new Date();
        const start = new Date(now.getFullYear(), now.getMonth() - 1, 1);
        const end = new Date(now.getFullYear(), now.getMonth(), 0);
        picker.$emit('pick', [start, end]);
      }
    }
  ]
});

// ===================== 3. 状态管理 =====================
// 媒体预览
const mediaPreviewVisible = ref(false);
const previewMediaUrl = ref('');
const previewMediaType = ref<'image' | 'video'>('image');
const previewMediaPoster = ref('');

// 弹窗
const detailVisible = ref(false);
const operateVisible = ref(false);
const operateReason = ref('');
const operateTargetStatus = ref(0);

// 当前作品
const currentContent = ref<WorkItem | null>(null);

// 加载更多状态（替代分页）
const currentPageNum = ref(1);
const pageSize = ref(PAGE_SIZE);
const currentNextCursor = ref<string | null>('');
const hasMore = ref(true);
const isLoading = ref(false);

const contentListData = ref<WorkItem[]>([]);
const pageCache = ref<Record<number, {
  data: WorkItem[];
  nextCursor: string | null;
}>>({});

// 核心修复：标签输入筛选 + 状态单选筛选
const tagFilterInput = ref(''); // 标签输入框值（支持逗号分隔）
const statusFilterSingle = ref<string>(''); // 状态单选值（''=全部，'0'=下架，'1'=正常）

// 搜索参数（严格匹配接口定义）
const searchParams = ref<Request>({
  comment_count_range: [],
  like_count_range: [],
  publish_time_range: [],
  status_list: [],
  tags: [], // 标签列表（并集搜索）
  view_count_range: [],
  work_count_range: [],
});

const defaultCover = 'https://picsum.photos/200/200?random=1';

// ===================== 4. 计算属性 =====================
const contentList = computed(() => contentListData.value);
const totalLoaded = computed(() => {
  return Object.values(pageCache.value).reduce((total, page) => {
    return total + page.data.length;
  }, 0);
});

// 解析标签输入为数组（并集）
const parseTagsFromInput = (input: string): string[] => {
  return input
    .split(',') // 按逗号分隔
    .map(tag => tag.trim()) // 去除首尾空格
    .filter(tag => tag); // 过滤空标签
};

// ===================== 5. 工具函数 =====================
// 格式化日期
const formatDate = (dateStr?: string): string => {
  if (!dateStr) return '无';
  try {
    const date = new Date(dateStr);
    return `${date.getFullYear()}-${(date.getMonth() + 1).toString().padStart(2, '0')}-${date.getDate().toString().padStart(2, '0')}`;
  } catch (e) {
    return dateStr;
  }
};

// 获取作者名称
const getAuthorText = (publisher?: Publisher): string => {
  return publisher?.name || '未知作者';
};

// 核心修复：状态文本（严格映射0=下架/1=正常）
const getStatusText = (status_1?: number): string => {
  if (status_1 === 0) return '已下架';
  if (status_1 === 1) return '正常';
  return '未知状态';
};

// 状态样式
const getStatusTagClass = (status_1?: number): string => {
  if (status_1 === 0) return 'status-rejected';
  if (status_1 === 1) return 'status-normal';
  return 'status-unknown';
};

// 资源URL
const getFullResourceUrl = (url?: string): string => {
  if (!url) return defaultCover;
  if (url.startsWith('/') && !url.startsWith('http')) {
    return API_BASE_URL + url;
  }
  return url;
};

// 判断视频资源
const isVideoResource = (resource?: ResourceItem): boolean => {
  if (!resource) return false;
  return resource.type === 0;
};

// 视频封面
const getVideoCoverSync = (resource?: ResourceItem): string => {
  if (!resource) return defaultCover;
  if (resource.type === 0) {
    return resource.coverUrl ? getFullResourceUrl(resource.coverUrl) : defaultCover;
  }
  return getFullResourceUrl(resource.url);
};

// 打开媒体预览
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

// 打开详情弹窗
const openDetailModal = (content: WorkItem) => {
  currentContent.value = content;
  detailVisible.value = true;
  document.body.style.overflow = 'hidden';
};

// 打开状态弹窗
const openStatusModal = (content: WorkItem) => {
  currentContent.value = content;
  operateTargetStatus.value = content.status_1 === 1 ? 0 : 1;
  operateReason.value = content.operateReason || '';
  operateVisible.value = true;
  document.body.style.overflow = 'hidden';
};

// 标签模糊查询（兼容TS类型）
const queryTags = (queryString: string, callback: (suggestions: Record<string, any>[]) => void) => {
  // 只对最后一个标签进行联想（处理逗号分隔的情况）
  const lastTag = queryString.split(',').pop()?.trim() || '';
  const results = lastTag
    ? ALL_TAGS.value.filter(tag => tag.includes(lastTag))
    : ALL_TAGS.value;
  
  // 转换为Record<string, any>类型，解决TS类型报错
  callback(results.map(tag => ({ value: tag }) as Record<string, any>));
};

// 选择标签回调（兼容TS类型）
const handleTagSelect = (item: Record<string, any>) => {
  const tagValue = item?.value ?? '';
  const tags = parseTagsFromInput(tagFilterInput.value);
  
  // 替换最后一个标签或追加新标签
  if (tags.length > 0) {
    tags.pop();
    tags.push(tagValue);
  } else {
    tags.push(tagValue);
  }
  
  tagFilterInput.value = tags.join(', '); // 格式化显示
  searchParams.value.tags = tags; // 更新标签列表（并集）
};

// 清空标签输入
const handleTagClear = () => {
  tagFilterInput.value = '';
  searchParams.value.tags = [];
};

// 标签输入实时解析
const handleTagInput = () => {
  searchParams.value.tags = parseTagsFromInput(tagFilterInput.value);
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
    // 组装搜索参数（严格匹配接口定义）
    const requestParams: Request = {
      ...searchParams.value,
      comment_count_range: searchParams.value.comment_count_range.filter(Boolean),
      like_count_range: searchParams.value.like_count_range.filter(Boolean),
      view_count_range: searchParams.value.view_count_range.filter(Boolean),
      work_count_range: searchParams.value.work_count_range.filter(Boolean),
      // 核心：单选状态转后端需要的数组格式
      status_list: statusFilterSingle.value ? [Number(statusFilterSingle.value)] : [],
      // 核心：标签并集搜索（tags数组）
      tags: searchParams.value.tags,
      // 分页参数（接口扩展字段）
      nextCursor: currentNextCursor.value,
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
    
    const response: AxiosResponse<SearchResponse> = await axios.post(
      `${API_BASE_URL}${SEARCH_WORKS_API}`,
      requestParams,
      { headers, timeout: 10000 }
    );
    
    if (response.data.code !== 200) {
      throw new Error(`搜索失败：${response.data.msg || '未知错误'}`);
    }
    
    const result = response.data;
    
    if (result && result.data && Array.isArray(result.data.list)) {
      const pageData = result.data.list || [];
      const nextCursor = result.data.nextCursor || '';
      
      // 加载更多逻辑：追加数据（而非替换）
      if (currentPageNum.value === 1 || reset) {
        contentListData.value = [...pageData];
      } else {
        contentListData.value = [...contentListData.value, ...pageData];
      }
      
      pageCache.value[currentPageNum.value] = {
        data: pageData,
        nextCursor
      };
      
      currentNextCursor.value = nextCursor;
      hasMore.value = !!nextCursor && pageData.length >= pageSize.value;
    } else {
      if (currentPageNum.value === 1 || reset) {
        contentListData.value = [];
      }
      hasMore.value = false;
    }
    
  } catch (error: any) {
    console.error('===== 搜索请求错误详情 =====', error);
    
    let errorMsg = '获取作品列表失败';
    if (error.code === 'ERR_NETWORK') {
      errorMsg = '网络错误：请检查后端服务是否运行';
    } else if (error.response?.status === 401) {
      errorMsg = 'Token无效：请重新登录';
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

// ===================== 7. 加载更多函数（替代分页） =====================
const handleLoadMore = async () => {
  if (hasMore.value && !isLoading.value) {
    const oldPage = currentPageNum.value;
    currentPageNum.value++;
    
    try {
      await fetchContentList(false);
    } catch (error) {
      console.error('加载更多失败:', error);
      currentPageNum.value = oldPage;
      alert('加载更多失败，请重试');
    }
  } else if (!hasMore.value) {
    alert('已加载全部数据');
  }
};

// ===================== 8. 搜索控制函数 =====================
const handleSearch = () => {
  // 解析标签输入为数组（并集）
  searchParams.value.tags = parseTagsFromInput(tagFilterInput.value);
  fetchContentList(true);
};

const resetSearch = () => {
  // 重置所有搜索参数（严格匹配接口定义）
  searchParams.value = {
    comment_count_range: [],
    like_count_range: [],
    publish_time_range: [],
    status_list: [],
    tags: [],
    view_count_range: [],
    work_count_range: [],
  };
  // 重置筛选状态
  statusFilterSingle.value = '';
  tagFilterInput.value = '';
  fetchContentList(true);
};

// ===================== 9. 操作作品状态函数 =====================
const handleSetStatus = async (content: WorkItem, targetStatus: number, reason: string) => {
  if (!content.id) {
    alert('作品ID不能为空');
    return;
  }
  
  if (targetStatus === 0 && !reason.trim()) {
    alert('下架原因不能为空');
    return;
  }
  
  isLoading.value = true;

  try {
    const params: OperateStatusParams = {
      workid: content.id,
      status: targetStatus,
      reason: reason.trim()
    };

    const token = localStorage.getItem('admin-token');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json;charset=UTF-8'
    };
    if (token && token.trim() !== 'null' && token.trim() !== '') {
      headers.Authorization = token.trim();
    }

    const response: AxiosResponse<OperateStatusResponse> = await axios.post(
      `${API_BASE_URL}${OPERATE_STATUS_API}`,
      params,
      { headers, timeout: 10000 }
    );

    if (response.data.code !== 200) {
      throw new Error(`操作失败：${response.data.msg || '未知错误'}`);
    }

    // 更新本地状态
    const updateStatus = (item: WorkItem) => {
      item.status_1 = targetStatus;
      item.operateReason = reason.trim();
    };

    // 更新列表
    const index = contentListData.value.findIndex(item => item.id === content.id);
    if (index !== -1) {
      updateStatus(contentListData.value[index]);
    }

    // 更新缓存
    Object.values(pageCache.value).forEach(page => {
      const item = page.data.find(i => i.id === content.id);
      if (item) updateStatus(item);
    });

    // 更新弹窗数据
    if (currentContent.value && currentContent.value.id === content.id) {
      updateStatus(currentContent.value);
    }

    const successMsg = targetStatus === 1 
      ? '作品已恢复为正常展示状态' 
      : '作品已成功下架';
    alert(response.data.msg || successMsg);
    operateVisible.value = false;

  } catch (error: any) {
    console.error('操作状态失败:', error);
    let errorMsg = '操作作品状态失败';
    if (error.response?.data?.msg) {
      errorMsg = error.response.data.msg;
    } else if (error.message) {
      errorMsg = error.message;
    }
    alert(errorMsg);

  } finally {
    isLoading.value = false;
    document.body.style.overflow = '';
  }
};

// 确认操作
const confirmOperate = () => {
  if (!currentContent.value) return;

  if (operateTargetStatus.value === 0) {
    handleSetStatus(currentContent.value, 0, operateReason.value);
  } else {
    handleSetStatus(currentContent.value, 1, NORMAL_DEFAULT_REASON);
  }
};

// ===================== 10. 初始化 =====================
onMounted(() => {
  fetchContentList(true);
  
  watch([detailVisible, operateVisible, mediaPreviewVisible], () => {
    if (!detailVisible.value && !operateVisible.value && !mediaPreviewVisible.value) {
      document.body.style.overflow = '';
    }
  });
});
</script>

<style scoped>
/* 基础样式 */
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

/* 标签提示样式 */
.tag-tips {
  margin-top: 4px;
  font-size: 12px;
  color: #999;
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

.content-title {
  max-width: 200px;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
}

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

/* 状态标签样式 */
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

/* 加载更多样式（替代分页） */
.load-more-container {
  padding: 16px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  border-top: 1px solid #eee;
}

.load-more-info {
  color: #666;
  font-size: 14px;
  margin-bottom: 10px;
}

.load-more-btn {
  padding: 8px 24px;
  border: 1px solid #ddd;
  background-color: white;
  border-radius: 4px;
  cursor: pointer;
  font-size: 14px;
  transition: all 0.2s;
}

.load-more-btn:hover:not(:disabled) {
  border-color: #1890ff;
  color: #1890ff;
}

.load-more-btn:disabled {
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
  max-height: none;
}

.form-textarea:focus {
  outline: none;
  border-color: #1890ff;
}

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

.normal-tip {
  padding: 10px 0;
  line-height: 1.6;
}

.tip-text {
  color: #666;
  font-size: 14px;
  margin-top: 8px;
}

.btn:disabled {
  opacity: 0.6;
  cursor: not-allowed;
}

/* 响应式 */
@media (max-width: 768px) {
  .simple-modal {
    width: 95%;
    max-height: 90vh;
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