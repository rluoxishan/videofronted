<template>
  <div class="content-table-container">
    <el-table
      :data="tableData"
      border
      stripe
      :loading="loading"
      @row-click="handleRowClick"
      empty-text="暂无符合条件的作品数据"
    >
      <!-- 序号列 -->
      <el-table-column type="index" label="序号" width="80" align="center" />

      <!-- 作品ID -->
      <el-table-column prop="id" label="作品ID" min-width="120" align="center">
        <template #default="scope">
          <span class="id-text">{{ scope.row.id }}</span>
        </template>
      </el-table-column>

      <!-- 作品名称 -->
      <el-table-column prop="content" label="作品名称" min-width="200">
        <template #default="scope">
          <span class="content-text">{{ scope.row.content || '未命名' }}</span>
        </template>
      </el-table-column>

      <!-- 作品预览 -->
      <el-table-column label="作品预览" width="120" align="center">
        <template #default="scope">
          <div class="preview-container" @click.stop="handlePreview(scope.row)">
            <img 
              :src="getPreviewUrl(scope.row.resources?.[0])" 
              alt="作品预览" 
              class="preview-img"
            >
            <el-icon class="preview-icon"><View /></el-icon>
          </div>
        </template>
      </el-table-column>

      <!-- 作者 -->
      <el-table-column label="作者" min-width="100" align="center">
        <template #default="scope">
          {{ scope.row.publisher?.nickname || scope.row.publisher?.username || '未知' }}
        </template>
      </el-table-column>

      <!-- 审核状态（核心修复：Tag type 属性） -->
      <el-table-column label="审核状态" width="100" align="center">
        <template #default="scope">
          <el-tag :type="getStatusTagType(scope.row.status_1)">
            {{ getStatusText(scope.row.status_1) }}
          </el-tag>
        </template>
      </el-table-column>

      <!-- 数据统计 -->
      <el-table-column label="数据统计" width="200" align="center">
        <template #default="scope">
          <div class="stats-container">
            <span class="stat-item">点赞: {{ scope.row.like_count || 0 }}</span>
            <span class="stat-item">评论: {{ scope.row.comment_count || 0 }}</span>
            <span class="stat-item">浏览: {{ scope.row.view_count || 0 }}</span>
          </div>
        </template>
      </el-table-column>

      <!-- 发布时间 -->
      <el-table-column prop="publish_time" label="发布时间" width="180" align="center">
        <template #default="scope">
          {{ formatDate(scope.row.publish_time) }}
        </template>
      </el-table-column>

      <!-- 操作列 -->
      <el-table-column label="操作" width="200" align="center">
        <template #default="scope">
          <el-button 
            type="primary" 
            size="small" 
            @click.stop="handleDetail(scope.row)"
            icon="View"
          >
            详情
          </el-button>
          <el-button 
            v-if="scope.row.status_1 === 0"
            type="success" 
            size="small" 
            @click.stop="handleAllowPublish(scope.row)"
            icon="Check"
          >
            发布
          </el-button>
          <el-button 
            v-if="scope.row.status_1 === 0 || scope.row.status_1 === 1"
            type="warning" 
            size="small" 
            @click.stop="handleReject(scope.row)"
            icon="CircleClose"
          >
            驳回
          </el-button>
          <el-button 
            type="danger" 
            size="small" 
            @click.stop="handleDelete(scope.row)"
            icon="Delete"
          >
            删除
          </el-button>
        </template>
      </el-table-column>
    </el-table>

    <!-- 分页组件 -->
    <div class="pagination-container" v-if="total > 0">
      <el-pagination
        v-model:current-page="currentPage"
        v-model:page-size="pageSize"
        :page-sizes="[10, 20, 50, 100]"
        :total="total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
// 1. 引入必要依赖
import { ref } from 'vue';
import { ElTable, ElTableColumn, ElTag, ElButton, ElPagination, ElIcon } from 'element-plus';
import { View, Check, CircleClose, Delete } from '@element-plus/icons-vue';

// 2. 修正 ContentItem 导入路径
import type { ContentItem } from '../../../types/content';

// 3. 核心修复：定义 TagType 类型（匹配 Element Plus 规范）
type TagType = 'warning' | 'success' | 'danger' | 'primary' | 'info';

// 4. 工具函数
const formatDate = (dateStr?: string) => {
  if (!dateStr) return '未知';
  return new Date(dateStr).toLocaleString();
};

const getStatusText = (status?: number) => {
  const statusMap = { 0: '待审核', 1: '已发布', 2: '已驳回' };
  return statusMap[status as keyof typeof statusMap] || '未知';
};

// 核心修复：显式声明返回值为 TagType，确保类型匹配
const getStatusTagType = (status?: number): TagType => {
  const typeMap: Record<number, TagType> = { 
    0: 'warning',
    1: 'success',
    2: 'danger'
  };
  return typeMap[status as number] || 'info'; // 兜底值，确保类型合法
};

const getPreviewUrl = (resource?: any) => {
  if (!resource) return '';
  const url = resource.cover || resource.url;
  return url.startsWith('http') ? url : import.meta.env.VITE_BASE_URL + url;
};

// 5. Props 定义
const props = defineProps<{
  tableData: ContentItem[];
  loading: boolean;
  total: number;
  currentPage: number;
  pageSize: number;
}>();

// 6. Emits 定义
const emit = defineEmits<{
  (e: 'detail', row: ContentItem): void;
  (e: 'preview', row: ContentItem): void;
  (e: 'allow-publish', row: ContentItem): void;
  (e: 'reject', row: ContentItem): void;
  (e: 'delete', row: ContentItem): void;
  (e: 'size-change', size: number): void;
  (e: 'current-change', page: number): void;
}>();

// 7. 事件处理函数
const handleRowClick = (row: ContentItem) => {
  emit('detail', row);
};

const handleDetail = (row: ContentItem) => {
  emit('detail', row);
};

const handlePreview = (row: ContentItem) => {
  emit('preview', row);
};

const handleAllowPublish = (row: ContentItem) => {
  emit('allow-publish', row);
};

const handleReject = (row: ContentItem) => {
  emit('reject', row);
};

const handleDelete = (row: ContentItem) => {
  emit('delete', row);
};

const handleSizeChange = (size: number) => {
  emit('size-change', size);
};

const handleCurrentChange = (page: number) => {
  emit('current-change', page);
};
</script>

<style scoped>
.content-table-container {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
  padding: 20px;
  margin-bottom: 20px;
}

:deep(.el-table) {
  --el-table-header-text-color: #606266;
  --el-table-row-hover-bg-color: #f8f9fa;
}

:deep(.el-table th) {
  background-color: #fafafa;
  font-weight: 500;
}

.id-text {
  color: #909399;
  font-size: 13px;
}

.content-text {
  font-weight: 500;
  color: #303133;
}

.preview-container {
  position: relative;
  width: 60px;
  height: 60px;
  border-radius: 4px;
  overflow: hidden;
  cursor: pointer;
}

.preview-img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.preview-icon {
  position: absolute;
  top: 50%;
  left: 50%;
  transform: translate(-50%, -50%);
  color: #fff;
  font-size: 18px;
  opacity: 0;
  transition: opacity 0.3s;
  background: rgba(0, 0, 0, 0.5);
  width: 100%;
  height: 100%;
  display: flex;
  align-items: center;
  justify-content: center;
}

.preview-container:hover .preview-icon {
  opacity: 1;
}

.stats-container {
  display: flex;
  gap: 8px;
  font-size: 12px;
  color: #606266;
}

.stat-item {
  display: inline-block;
}

.pagination-container {
  margin-top: 20px;
  display: flex;
  justify-content: flex-end;
}

:deep(.el-pagination) {
  --el-pagination-text-color: #606266;
}
</style>