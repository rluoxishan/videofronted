<template>
  <div class="work-management-page">
    <!-- 页面标题 -->
    <div class="page-header">
      <h1>作品管理</h1>
      <p>筛选、查看和管理平台所有作品</p>
      <!-- 新增：显示接口状态提示 -->
      <p v-if="!loading && workList.length === 0" style="color: #999; margin-top: 10px;">
        {{ emptyTip }}
      </p>
    </div>

    <!-- 筛选区域 -->
    <div class="filter-card">
      <el-form :model="filterForm" inline @submit.prevent="handleSearch">
        <!-- 标签分类筛选 -->
        <el-form-item label="标签分类">
          <el-select
            v-model="filterForm.tagId"
            placeholder="请选择标签"
            clearable
            style="width: 180px"
          >
            <el-option label="全部标签" value="" />
            <el-option
              v-for="tag in tagList"
              :key="tag.id"
              :label="tag.name"
              :value="tag.id"
            />
          </el-select>
        </el-form-item>

        <!-- 点赞数区间 -->
        <el-form-item label="点赞数">
          <el-input
            v-model.number="filterForm.likeMin"
            placeholder="最小值"
            clearable
            style="width: 80px"
          />
          <span class="range-separator">-</span>
          <el-input
            v-model.number="filterForm.likeMax"
            placeholder="最大值"
            clearable
            style="width: 80px"
          />
        </el-form-item>

        <!-- 评论数区间 -->
        <el-form-item label="评论数">
          <el-input
            v-model.number="filterForm.commentMin"
            placeholder="最小值"
            clearable
            style="width: 80px"
          />
          <span class="range-separator">-</span>
          <el-input
            v-model.number="filterForm.commentMax"
            placeholder="最大值"
            clearable
            style="width: 80px"
          />
        </el-form-item>

        <!-- 浏览数区间 -->
        <el-form-item label="浏览数">
          <el-input
            v-model.number="filterForm.viewMin"
            placeholder="最小值"
            clearable
            style="width: 80px"
          />
          <span class="range-separator">-</span>
          <el-input
            v-model.number="filterForm.viewMax"
            placeholder="最大值"
            clearable
            style="width: 80px"
          />
        </el-form-item>

        <!-- 发布时间区间 -->
        <el-form-item label="发布时间">
          <el-date-picker
            v-model="publishTimeRange"
            type="daterange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="YYYY-MM-DD"
            value-format="YYYY-MM-DD"
            clearable
          />
        </el-form-item>

        <!-- 作品状态筛选（适配后端status_1数字类型） -->
        <el-form-item label="作品状态">
          <el-select
            v-model="filterForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 120px"
          >
            <el-option label="全部状态" value="" />
            <el-option label="正常" value="1" />
            <el-option label="驳回" value="2" />
            <el-option label="下架" value="3" />
          </el-select>
        </el-form-item>

        <!-- 操作按钮 -->
        <el-form-item>
          <el-button type="primary" @click="handleSearch">查询</el-button>
          <el-button @click="handleReset">重置</el-button>
          <!-- 新增：手动触发刷新按钮 -->
          <el-button type="text" @click="loadWorkList">刷新数据</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 作品列表 -->
    <div class="work-list-card">
      <el-table
        :data="workList"
        v-loading="loading"
        border
        stripe
        style="width: 100%"
        @row-click="handleRowClick"
      >
        <el-table-column label="作品标题" min-width="200">
          <template #default="scope">
            {{ scope.row.content ? scope.row.content.substring(0, 30) + (scope.row.content.length > 30 ? '...' : '') : '无标题' }}
          </template>
        </el-table-column>
        <el-table-column label="标签" width="150">
          <template #default="scope">
            <el-tag
              v-for="tag in scope.row.tags"
              :key="tag.id"
              size="small"
              type="info"
            >
              {{ tag.name }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="publisher.name" label="作者" width="120" />
        <el-table-column prop="like_count" label="点赞数" width="80" />
        <el-table-column prop="comment_count" label="评论数" width="80" />
        <el-table-column prop="view_count" label="浏览数" width="80" />
        <el-table-column prop="publish_time" label="发布时间" width="180" />
        <el-table-column label="状态" width="100">
          <template #default="scope">
            <el-tag
              :type="getStatusType(scope.row.status_1)"
            >
              {{ getStatusText(scope.row.status_1) }}
            </el-tag>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="250">
          <template #default="scope">
            <el-button
              type="text"
              size="small"
              @click.stop="openDetailModal(scope.row)"
            >
              详情
            </el-button>
            <el-select
              v-model="scope.row.status_1"
              size="small"
              @change="handleStatusChange(scope.row)"
              style="width: 100px"
            >
              <el-option label="正常" :value="1" />
              <el-option label="下架" :value="3" />
              <el-option label="驳回" :value="2" />
            </el-select>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-container">
        <el-pagination
          :current-page="currentPage"
          :page-size="pageSize"
          :page-sizes="[10, 20, 50]"
          :total="total"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
          :disabled="!hasMore"
        />
      </div>
    </div>

    <!-- 作品详情弹窗 -->
    <el-dialog
      v-model="detailVisible"
      title="作品详情"
      width="800px"
      destroy-on-close
    >
      <div v-if="currentWork" class="work-detail">
        <!-- 作品基本信息 -->
        <div class="detail-section">
          <h3>作品信息</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="内容">
              {{ currentWork.content || '无内容' }}
            </el-descriptions-item>
            <el-descriptions-item label="发布时间">
              {{ currentWork.publish_time || '未填写' }}
            </el-descriptions-item>
            <el-descriptions-item label="状态">
              <el-tag :type="getStatusType(currentWork.status_1)">
                {{ getStatusText(currentWork.status_1) }}
              </el-tag>
            </el-descriptions-item>
            <el-descriptions-item label="作品ID">
              {{ currentWork.id || '无' }}
            </el-descriptions-item>
            <el-descriptions-item label="点赞数" :span="2">
              {{ currentWork.like_count || 0 }}
            </el-descriptions-item>
            <el-descriptions-item label="评论数" :span="2">
              {{ currentWork.comment_count || 0 }}
            </el-descriptions-item>
            <el-descriptions-item label="浏览数" :span="2">
              {{ currentWork.view_count || 0 }}
            </el-descriptions-item>
            <el-descriptions-item label="收藏数" :span="2">
              {{ currentWork.collect_count || 0 }}
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <!-- 作者信息 -->
        <div class="detail-section">
          <h3>作者信息</h3>
          <el-descriptions :column="2" border>
            <el-descriptions-item label="昵称">
              {{ currentWork.publisher?.name || '未填写' }}
            </el-descriptions-item>
            <el-descriptions-item label="ID">
              {{ currentWork.publisher?.id || '未填写' }}
            </el-descriptions-item>
            <el-descriptions-item label="头像">
              <img 
                v-if="currentWork.publisher?.avatar" 
                :src="currentWork.publisher.avatar" 
                alt="作者头像" 
                style="width: 50px; height: 50px; border-radius: 50%"
                crossorigin="anonymous"
                referrerpolicy="no-referrer"
              />
              <span v-else>无头像</span>
            </el-descriptions-item>
          </el-descriptions>
        </div>

        <!-- 作品资源 -->
        <div v-if="currentWork.resources && currentWork.resources.length" class="detail-section">
          <h3>作品资源</h3>
          <div class="resource-list">
            <div 
              v-for="(res, index) in currentWork.resources" 
              :key="index" 
              class="resource-item"
            >
              <span class="resource-type">
                {{ res.type === 1 ? '图片' : res.type === 2 ? '视频' : '未知类型' }}
              </span>
              <img 
                v-if="res.type === 1 && res.url" 
                :src="res.url" 
                alt="作品资源" 
                style="max-width: 200px; max-height: 200px; margin-top: 10px"
                crossorigin="anonymous"
                referrerpolicy="no-referrer"
              />
              <video 
                v-if="res.type === 2 && res.url" 
                :src="res.url" 
                controls 
                style="max-width: 200px; max-height: 200px; margin-top: 10px"
                crossorigin="anonymous"
              >
                您的浏览器不支持视频播放
              </video>
            </div>
          </div>
        </div>

        <!-- 驳回原因 -->
        <div
          v-if="currentWork.status_1 === 2 && currentWork.rejectReason"
          class="detail-section reject-reason"
        >
          <h3 style="color: #f56c6c">驳回原因</h3>
          <el-descriptions :column="1" border>
            <el-descriptions-item label="驳回类型">
              {{
                currentWork.rejectReason.type === 'sensitive'
                  ? '敏感内容'
                  : currentWork.rejectReason.type === 'violation'
                  ? '违规'
                  : '其他'
              }}
            </el-descriptions-item>
            <el-descriptions-item label="备注说明">
              {{ currentWork.rejectReason.remark }}
            </el-descriptions-item>
          </el-descriptions>
        </div>
      </div>
    </el-dialog>

    <!-- 驳回理由填写弹窗 -->
    <el-dialog
      v-model="rejectVisible"
      title="填写驳回理由"
      width="500px"
      destroy-on-close
    >
      <el-form :model="rejectForm" label-width="80px" ref="rejectFormRef">
        <el-form-item label="驳回原因" required>
          <el-radio-group
            v-model="rejectForm.type"
            @change="handleRejectTypeChange"
          >
            <el-radio label="sensitive">敏感内容</el-radio>
            <el-radio label="violation">违规</el-radio>
            <el-radio label="other">其他</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          label="备注说明"
          required
          :rules="[
            { required: true, message: '请填写备注说明', trigger: 'blur' },
          ]"
        >
          <el-input
            v-model="rejectForm.remark"
            type="textarea"
            rows="4"
            placeholder="请填写驳回的具体原因..."
          />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="rejectVisible = false">取消</el-button>
        <el-button
          type="primary"
          @click="confirmReject"
          :disabled="!rejectForm.type || !rejectForm.remark"
        >
          确认驳回
        </el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox, FormInstance } from 'element-plus';
import axios from 'axios';

// ====================== 类型定义 ======================
interface Publisher {
  id?: number;
  name?: string;
  avatar: null | string;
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
  rejectReason?: {
    type: 'sensitive' | 'violation' | 'other';
    remark: string;
  };
  [property: string]: any;
}

interface Data {
  hasmore: string;
  list: List[];
  nextCursor: string;
  [property: string]: any;
}

interface Request {
  code: number;
  data: Data;
  msg: string;
  [property: string]: any;
}

interface WorkFilterParams {
  tagId?: string;
  likeMin?: number;
  likeMax?: number;
  commentMin?: number;
  commentMax?: number;
  viewMin?: number;
  viewMax?: number;
  publishStartTime?: string;
  publishEndTime?: string;
  status?: string;
  nextCursor?: string;
  size: number;
}

// ====================== axios配置 ======================
// 新增：配置axios拦截器，打印所有请求/响应日志
axios.interceptors.request.use(
  (config) => {
    console.log('【请求参数】', config.url, config.params);
    return config;
  },
  (error) => {
    console.error('【请求错误】', error);
    return Promise.reject(error);
  }
);

axios.interceptors.response.use(
  (response) => {
    console.log('【响应数据】', response.config.url, response.data);
    return response;
  },
  (error) => {
    console.error('【响应错误】', error.response?.status, error.response?.data);
    return Promise.reject(error);
  }
);

const api = axios.create({
  baseURL: '/api', // 确认：Vite代理是否配置了/api -> http://localhost:8080
  timeout: 10000,
  headers: {
    'Content-Type': 'application/json'
  }
});

// ====================== 响应式数据 ======================
const tagList = ref<Tag[]>([
  { id: '1', name: '原创' },
  { id: '2', name: '转载' },
  { id: '3', name: '短视频' },
  { id: '4', name: '图文' }
]);

const filterForm = reactive<WorkFilterParams>({
  tagId: '',
  likeMin: undefined,
  likeMax: undefined,
  commentMin: undefined,
  commentMax: undefined,
  viewMin: undefined,
  viewMax: undefined,
  publishStartTime: undefined,
  publishEndTime: undefined,
  status: '',
  nextCursor: '',
  size: 10,
});

const publishTimeRange = ref<[string, string] | null>(null);
const workList = ref<List[]>([]);
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const hasMore = ref(true);
const nextCursor = ref('');
// 新增：空数据提示
const emptyTip = ref('加载中...');

const detailVisible = ref(false);
const rejectVisible = ref(false);
const currentWork = ref<List | null>(null);

const rejectForm = reactive({
  type: undefined as 'sensitive' | 'violation' | 'other' | undefined,
  remark: '',
});
const rejectFormRef = ref<FormInstance>();

// ====================== 工具方法 ======================
const getStatusText = (status: number | undefined) => {
  switch (status) {
    case 1: return '正常';
    case 2: return '驳回';
    case 3: return '下架';
    default: return '未知';
  }
};

const getStatusType = (status: number | undefined) => {
  switch (status) {
    case 1: return 'success';
    case 2: return 'danger';
    case 3: return 'warning';
    default: return 'info';
  }
};

// ====================== 核心方法 ======================
const loadWorkList = async () => {
  try {
    loading.value = true;
    emptyTip.value = '加载中...';
    console.log('【开始加载作品列表】', filterForm);

    // 组装请求参数：只传递后端需要的参数，移除空值
    const requestParams = {
      size: pageSize.value,
      nextCursor: nextCursor.value || '',
      // 只传递有值的筛选参数
      ...(filterForm.tagId && { tagId: filterForm.tagId }),
      ...(filterForm.status && { status: filterForm.status }),
      ...(filterForm.likeMin !== undefined && { likeMin: filterForm.likeMin }),
      ...(filterForm.likeMax !== undefined && { likeMax: filterForm.likeMax }),
      ...(filterForm.commentMin !== undefined && { commentMin: filterForm.commentMin }),
      ...(filterForm.commentMax !== undefined && { commentMax: filterForm.commentMax }),
      ...(filterForm.viewMin !== undefined && { viewMin: filterForm.viewMin }),
      ...(filterForm.viewMax !== undefined && { viewMax: filterForm.viewMax }),
      ...(filterForm.publishStartTime && { publishStartTime: filterForm.publishStartTime }),
      ...(filterForm.publishEndTime && { publishEndTime: filterForm.publishEndTime }),
    };

    // 关键：直接请求后端原始地址测试（绕过代理，定位是否是代理问题）
    // 注释掉上面的api.get，取消下面这行注释，测试是否能拿到数据
    // const res = await axios.get<Request>('http://localhost:8080/visit/recommend', { params: requestParams });
    
    const res = await api.get<Request>('/visit/recommend', { 
      params: requestParams 
    });

    // 1. 检查响应是否存在
    if (!res.data) {
      emptyTip.value = '接口返回空数据';
      console.error('【接口返回空】', res);
      return;
    }

    // 2. 检查返回码（兼容后端可能的成功码：200/0/1）
    const successCodes = [200, 0, 1];
    if (!successCodes.includes(res.data.code)) {
      emptyTip.value = `接口返回错误：${res.data.msg || '未知错误'}`;
      ElMessage.warning(`获取数据失败：${res.data.msg || '未知错误'}`);
      console.error('【接口返回错误码】', res.data.code, res.data.msg);
      return;
    }

    // 3. 检查data是否存在
    const responseData = res.data.data;
    if (!responseData) {
      emptyTip.value = '接口data字段为空';
      console.error('【data字段为空】', res.data);
      return;
    }

    // 4. 检查list是否存在
    const list = responseData.list || [];
    if (list.length === 0) {
      emptyTip.value = '暂无符合条件的作品数据';
      console.log('【list为空】', responseData);
    } else {
      emptyTip.value = '';
    }

    // 5. 处理数据
    if (currentPage.value === 1) {
      workList.value = list;
    } else {
      workList.value = [...workList.value, ...list];
    }

    // 6. 处理分页
    const hasMoreStr = responseData.hasmore || 'false';
    hasMore.value = hasMoreStr.toLowerCase() === 'true' || hasMoreStr === '1';
    nextCursor.value = responseData.nextCursor || '';
    total.value = workList.value.length + (hasMore.value ? pageSize.value : 0);

  } catch (error) {
    // 捕获所有异常（包括网络错误、跨域错误）
    emptyTip.value = '加载失败：请检查接口地址或网络';
    console.error('【加载作品列表异常】', error);
    ElMessage.error('加载作品数据失败，请查看控制台日志');
    workList.value = [];
    hasMore.value = false;
  } finally {
    loading.value = false;
  }
};

const updateWorkStatus = async (work: List, reason?: any) => {
  try {
    await api.put(`/visit/recommend/${work.id}/status`, {
      status_1: work.status_1,
      rejectReason: reason
    });
    ElMessage.success(`作品已设置为${getStatusText(work.status_1)}状态`);
    loadWorkList();
  } catch (error) {
    ElMessage.error('状态更新失败');
    console.error('状态更新接口请求失败:', error);
    if (reason) work.status_1 = 1; 
  }
};

// ====================== 页面操作 ======================
const handleSearch = () => {
  if (publishTimeRange.value) {
    filterForm.publishStartTime = publishTimeRange.value[0];
    filterForm.publishEndTime = publishTimeRange.value[1];
  } else {
    filterForm.publishStartTime = undefined;
    filterForm.publishEndTime = undefined;
  }
  currentPage.value = 1;
  nextCursor.value = '';
  hasMore.value = true;
  loadWorkList();
};

const handleReset = () => {
  Object.assign(filterForm, {
    tagId: '',
    likeMin: undefined,
    likeMax: undefined,
    commentMin: undefined,
    commentMax: undefined,
    viewMin: undefined,
    viewMax: undefined,
    publishStartTime: undefined,
    publishEndTime: undefined,
    status: '',
    nextCursor: '',
    size: 10,
  });
  publishTimeRange.value = null;
  rejectForm.type = undefined;
  rejectForm.remark = '';
  currentPage.value = 1;
  nextCursor.value = '';
  hasMore.value = true;
  pageSize.value = 10;
  loadWorkList();
};

const handleSizeChange = (val: number) => {
  pageSize.value = val;
  filterForm.size = val;
  currentPage.value = 1;
  nextCursor.value = '';
  loadWorkList();
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  loadWorkList();
};

const handleRowClick = (row: List) => {
  openDetailModal(row);
};

const openDetailModal = (row: List) => {
  currentWork.value = { ...row };
  detailVisible.value = true;
};

const handleStatusChange = async (row: List) => {
  const originalStatus = row.status_1;
  try {
    if (row.status_1 === 2) {
      currentWork.value = row;
      rejectVisible.value = true;
      row.status_1 = originalStatus;
    } else {
      await ElMessageBox.confirm(
        `确定要将作品设置为${getStatusText(row.status_1)}状态吗？`,
        '确认操作',
        { type: 'warning' }
      );
      await updateWorkStatus(row);
    }
  } catch (error) {
    ElMessage.info('已取消操作');
    row.status_1 = originalStatus;
  }
};

const handleRejectTypeChange = (val: string) => {
  rejectForm.type = val as 'sensitive' | 'violation' | 'other';
};

const confirmReject = async () => {
  if (!currentWork.value || !rejectForm.type || !rejectForm.remark) return;
  
  try {
    currentWork.value.status_1 = 2;
    currentWork.value.rejectReason = {
      type: rejectForm.type,
      remark: rejectForm.remark
    };
    await updateWorkStatus(currentWork.value, currentWork.value.rejectReason);
    rejectVisible.value = false;
  } catch (error) {
    ElMessage.error('驳回操作失败');
    console.error('驳回接口请求失败:', error);
  }
};

// ====================== 初始化 ======================
onMounted(() => {
  console.log('【页面初始化】开始加载作品数据');
  loadWorkList();
});
</script>

<style scoped>
.work-management-page {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.page-header {
  margin-bottom: 20px;
}

.page-header h1 {
  margin: 0 0 5px 0;
  color: #1f2937;
}

.page-header p {
  margin: 0;
  color: #6b7280;
  font-size: 14px;
}

.filter-card {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  margin-bottom: 20px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.range-separator {
  margin: 0 0 0 5px;
  color: #999;
}

.work-list-card {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px rgba(0, 0, 0, 0.05);
}

.pagination-container {
  margin-top: 20px;
  text-align: right;
}

.work-detail {
  padding: 10px 0;
}

.detail-section {
  margin-bottom: 20px;
}

.detail-section h3 {
  margin: 0 0 10px 0;
  font-size: 16px;
  color: #333;
  border-bottom: 1px solid #eee;
  padding-bottom: 5px;
}

.resource-list {
  display: flex;
  flex-wrap: wrap;
  gap: 20px;
}

.resource-item {
  flex: 1;
  min-width: 200px;
}

.resource-type {
  color: #666;
  font-size: 14px;
}

.reject-reason h3 {
  color: #f56c6c;
}

@media (max-width: 768px) {
  .el-form-item {
    margin-bottom: 15px;
  }
  
  .range-separator {
    display: inline-block;
    margin: 0 8px;
  }
}
</style>