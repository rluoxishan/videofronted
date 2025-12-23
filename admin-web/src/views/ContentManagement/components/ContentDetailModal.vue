<template>
  <div class="detail-modal-overlay" v-if="visible">
    <div class="detail-modal">
      <div class="detail-modal-header">
        <div class="header-left">
          <h2 class="detail-title">{{ currentContent?.content || '作品详情' }}</h2>
          <p class="detail-subtitle">ID: {{ currentContent?.id || '无' }}</p>
        </div>
        <button class="close-btn" @click="$emit('close')">
          <i class="el-icon-close"></i>
        </button>
      </div>

      <div class="detail-modal-body">
        <div class="detail-content-wrapper">
          <!-- 左侧资源预览 -->
          <div class="detail-sidebar">
            <div class="multi-resource-container">
              <!-- 视频资源 -->
              <div v-if="isVideoResource(currentContent?.resources?.[0])" class="video-cover-container">
                <img 
                  :src="getVideoCoverSync(currentContent?.resources?.[0])" 
                  alt="视频封面" 
                  class="detail-cover"
                  @click="$emit('open-media-preview', currentContent?.resources?.[0])"
                >
                <div class="video-play-icon">
                  <i class="el-icon-video-play"></i>
                </div>
              </div>
              
              <!-- 图片资源 -->
              <div v-else class="image-grid-container">
                <div 
                  v-for="(resource, idx) in currentContent?.resources || []" 
                  :key="idx" 
                  class="image-grid-item"
                >
                  <img 
                    :src="getFullResourceUrl(resource?.url)" 
                    alt="作品图片" 
                    class="detail-cover"
                    @click="$emit('open-media-preview', resource)"
                  >
                </div>
              </div>
              
              <div class="cover-overlay">
                <span class="category-tag">{{ currentContent?.tags?.[0]?.name || '未分类' }}</span>
              </div>
            </div>

            <!-- 作品信息 -->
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
              </ul>
            </div>
          </div>

          <!-- 右侧详情内容 -->
          <div class="detail-main">
            <!-- 作品标签 -->
            <div class="detail-section">
              <h3 class="section-title">
                <i class="el-icon-tags"></i> 作品标签
              </h3>
              <div class="tag-list">
                <span v-for="tag in currentContent?.tags || []" :key="tag.id" class="tag tag-info">{{ tag.name }}</span>
                <span v-if="!(currentContent?.tags && currentContent.tags.length)" class="empty-text">暂无标签</span>
              </div>
            </div>

            <!-- 数据统计 -->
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
          </div>
        </div>
      </div>

      <div class="detail-modal-footer">
        <div class="footer-left">
          <button class="btn btn-text" @click="$emit('close')">
            <i class="el-icon-arrow-left"></i> 返回列表
          </button>
        </div>
        <div class="footer-right">
          <button 
            v-if="currentContent?.status_1 === 0"
            class="btn btn-success" 
            @click="$emit('allow-publish', currentContent)"
          >
            <i class="el-icon-check"></i> 允许发布
          </button>
          <button 
            v-if="currentContent?.status_1 === 0 || currentContent?.status_1 === 1"
            class="btn btn-warning" 
            @click="$emit('reject', currentContent)"
          >
            <i class="el-icon-circle-close"></i> 驳回
          </button>
          <button 
            class="btn btn-danger" 
            @click="$emit('delete', currentContent)"
            v-if="currentContent"
          >
            <i class="el-icon-delete"></i> 删除作品
          </button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 核心修复1：删除 defineProps/defineEmits 的手动导入（Vue 3 setup 语法中无需导入）
// import { defineProps, defineEmits } from 'vue'; // 这行是错误的，直接删除

// 核心修复2：修正 ContentItem 类型的导入路径（从项目根目录的 types 文件夹导入）
// 路径说明：从当前文件（components/ContentDetailModal.vue）出发，向上三级到 src/，再进入 types/content.ts
import type { ContentItem } from '../../../types/content';

// 工具函数
const getFullResourceUrl = (url?: string) => {
  if (!url) return '';
  return url.startsWith('http') ? url : import.meta.env.VITE_BASE_URL + url;
};

const isVideoResource = (resource?: any) => {
  return resource?.type === 'video' || (resource?.url && resource.url.endsWith('.mp4'));
};

const getVideoCoverSync = (resource?: any) => {
  return resource?.cover || getFullResourceUrl(resource?.url) || '';
};

const getAuthorText = (publisher?: any) => {
  return publisher?.nickname || publisher?.username || '未知作者';
};

const formatDate = (dateStr?: string) => {
  if (!dateStr) return '未知';
  return new Date(dateStr).toLocaleString();
};

const getStatusText = (status?: number) => {
  const statusMap = { 0: '待审核', 1: '已发布', 2: '已驳回' };
  return statusMap[status as keyof typeof statusMap] || '未知';
};

const getStatusTagClass = (status?: number) => {
  const classMap = { 0: 'tag-warning', 1: 'tag-success', 2: 'tag-danger' };
  return classMap[status as keyof typeof classMap] || 'tag-gray';
};

// Props 定义（直接使用，无需导入 defineProps）
const props = defineProps<{
  visible: boolean;
  currentContent: ContentItem | null;
}>();

// Emits 定义（直接使用，无需导入 defineEmits）
const emit = defineEmits<{
  (e: 'close'): void;
  (e: 'allow-publish', content: ContentItem): void;
  (e: 'reject', content: ContentItem): void;
  (e: 'delete', content: ContentItem): void;
  (e: 'open-media-preview', resource: any): void;
}>();
</script>

<style scoped>
/* 弹窗基础样式 */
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
}

/* 弹窗内容区 */
.detail-modal-body {
  padding: 0;
}

.detail-content-wrapper {
  display: grid;
  grid-template-columns: 320px 1fr;
}

.detail-sidebar {
  padding: 32px;
  border-right: 1px solid var(--border-light);
  display: flex;
  flex-direction: column;
  gap: 24px;
}

.detail-main {
  padding: 32px;
  display: flex;
  flex-direction: column;
  gap: 28px;
}

/* 资源预览样式 */
.multi-resource-container {
  position: relative;
  border-radius: var(--radius-lg);
  overflow: hidden;
  box-shadow: var(--shadow-sm);
}

.detail-cover {
  width: 100%;
  height: 200px;
  object-fit: cover;
  transition: transform 0.3s ease;
}

.image-grid-container {
  display: grid;
  grid-template-columns: repeat(2, 1fr);
  gap: 2px;
}

/* 信息卡片样式 */
.info-card {
  background-color: white;
  border-radius: var(--radius-lg);
  padding: 20px;
  box-shadow: var(--shadow-sm);
  border: 1px solid var(--border-light);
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

/* 底部按钮区 */
.detail-modal-footer {
  padding: 24px 32px;
  border-top: 1px solid var(--border-light);
  background-color: var(--gray-light);
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.footer-left, .footer-right {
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
}

.btn-success {
  background-color: var(--success-color);
  color: white;
}

.btn-warning {
  background-color: var(--warning-color);
  color: white;
}

.btn-danger {
  background-color: var(--danger-color);
  color: white;
}
</style>