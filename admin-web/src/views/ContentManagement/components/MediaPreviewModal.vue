<template>
  <div class="media-preview-overlay" v-if="visible" @click.self="handleClose">
    <div class="media-preview-modal">
      <!-- 关闭按钮 -->
      <button class="close-btn" @click="handleClose">
        <i class="el-icon-close"></i>
      </button>

      <!-- 媒体内容区域 -->
      <div class="media-content">
        <!-- 图片预览 -->
        <img 
          v-if="isImage" 
          :src="fullMediaUrl" 
          alt="媒体预览" 
          class="preview-image"
          :style="{ maxHeight: previewHeight + 'px' }"
        >
        
        <!-- 视频预览 -->
        <video 
          v-else-if="isVideo" 
          :src="fullMediaUrl" 
          class="preview-video"
          controls
          autoplay
          :style="{ maxHeight: previewHeight + 'px' }"
        >
          您的浏览器不支持视频播放
        </video>

        <!-- 未知类型提示 -->
        <div v-else class="unknown-media">
          <i class="el-icon-file-error"></i>
          <p>不支持的媒体类型</p>
        </div>
      </div>

      <!-- 操作按钮区 -->
      <div class="preview-actions">
        <button class="btn btn-text" @click="handleClose">
          <i class="el-icon-arrow-left"></i> 返回
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 核心修复1：彻底删除冲突的导入代码（包括注释）
// import { defineProps, defineEmits } from 'vue'; // 这行必须完全删除！

// 核心修复2：导入必要的 Vue API 和类型
import { computed, ref } from 'vue';

// 定义媒体资源类型（按需扩展）
interface MediaResource {
  url: string;
  type?: string; // image/video
  cover?: string;
}

// Props 定义（直接使用 defineProps，无需导入）
const props = defineProps<{
  visible: boolean;
  media: MediaResource | null; // 当前预览的媒体资源
  previewHeight?: number; // 预览区域最大高度，默认 600px
}>();

// Emits 定义（直接使用 defineEmits，无需导入）
const emit = defineEmits<{
  (e: 'close'): void; // 关闭弹窗事件
}>();

// 计算属性：判断是否为图片
const isImage = computed(() => {
  if (!props.media) return false;
  const { type, url } = props.media;
  return type === 'image' || /\.(jpg|jpeg|png|gif|webp)$/i.test(url);
});

// 计算属性：判断是否为视频
const isVideo = computed(() => {
  if (!props.media) return false;
  const { type, url } = props.media;
  return type === 'video' || /\.(mp4|mov|avi|webm)$/i.test(url);
});

// 计算属性：完整的媒体URL
const fullMediaUrl = computed(() => {
  if (!props.media?.url) return '';
  const url = props.media.url;
  // 拼接基础URL（如果是相对路径）
  return url.startsWith('http') ? url : import.meta.env.VITE_BASE_URL + url;
});

// 默认预览高度
const previewHeight = ref(props.previewHeight || 600);

// 关闭弹窗
const handleClose = () => {
  emit('close');
};
</script>

<style scoped>
/* 遮罩层样式 */
.media-preview-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.85);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 2000;
  padding: 20px;
  backdrop-filter: blur(4px);
}

/* 弹窗容器 */
.media-preview-modal {
  background-color: #fff;
  border-radius: 8px;
  max-width: 90vw;
  max-height: 90vh;
  width: fit-content;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.2);
  position: relative;
}

/* 关闭按钮 */
.close-btn {
  position: absolute;
  top: 10px;
  right: 10px;
  width: 36px;
  height: 36px;
  border-radius: 50%;
  border: none;
  background-color: rgba(0, 0, 0, 0.5);
  color: #fff;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 10;
  transition: background-color 0.3s;
}

.close-btn:hover {
  background-color: rgba(0, 0, 0, 0.8);
}

/* 媒体内容区域 */
.media-content {
  padding: 20px;
  display: flex;
  align-items: center;
  justify-content: center;
}

/* 图片预览 */
.preview-image {
  max-width: 80vw;
  max-height: 70vh;
  object-fit: contain;
  border-radius: 4px;
}

/* 视频预览 */
.preview-video {
  max-width: 80vw;
  max-height: 70vh;
  border-radius: 4px;
}

/* 未知媒体类型 */
.unknown-media {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 40px;
  color: #909399;
}

.unknown-media i {
  font-size: 48px;
  margin-bottom: 16px;
}

/* 操作按钮区 */
.preview-actions {
  padding: 16px 20px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-start;
}

.btn {
  padding: 8px 16px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  display: flex;
  align-items: center;
  gap: 8px;
}

.btn-text {
  background-color: #f9fafb;
  color: #303133;
}

.btn-text:hover {
  background-color: #f3f4f6;
}
</style>