<template>
  <div class="reject-modal-overlay" v-if="visible" @click.self="handleClose">
    <div class="reject-modal">
      <div class="modal-header">
        <h3 class="modal-title">驳回作品</h3>
        <button class="close-btn" @click="handleClose">
          <i class="el-icon-close"></i>
        </button>
      </div>

      <div class="modal-body">
        <div class="form-item">
          <label class="form-label">作品ID</label>
          <div class="form-value">{{ currentContent?.id || '未知' }}</div>
        </div>

        <div class="form-item">
          <label class="form-label required">驳回原因</label>
          <el-textarea
            v-model="rejectReason"
            placeholder="请输入驳回原因（必填）"
            rows="4"
            maxlength="500"
            show-word-limit
            @input="validateReason"
          ></el-textarea>
          <span v-if="!reasonValid" class="error-tip">请输入驳回原因（至少5个字）</span>
        </div>
      </div>

      <div class="modal-footer">
        <button class="btn btn-cancel" @click="handleClose">取消</button>
        <button 
          class="btn btn-confirm" 
          @click="handleConfirm"
          :disabled="!reasonValid"
        >
          确认驳回
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 核心修复1：彻底删除冲突的导入代码（必须完全删除，包括注释）
// import { defineProps, defineEmits } from 'vue'; // 这行是错误根源，直接删除

// 核心修复2：导入必要的 Vue API 和类型
import { ref, computed, watch } from 'vue';
// 修正 ContentItem 导入路径（根据你的项目结构调整层级）
import type { ContentItem } from '../../../types/content';

// Props 定义（直接使用 defineProps，无需导入）
const props = defineProps<{
  visible: boolean;          // 弹窗是否显示
  currentContent: ContentItem | null; // 当前要驳回的作品
}>();

// Emits 定义（直接使用 defineEmits，无需导入）
const emit = defineEmits<{
  (e: 'close'): void;                       // 关闭弹窗
  (e: 'confirm', id: string, reason: string): void; // 确认驳回
}>();

// 响应式数据
const rejectReason = ref('');        // 驳回原因
const reasonValid = ref(false);      // 驳回原因是否验证通过

// 监听弹窗显示状态，重置表单
watch(
  () => props.visible,
  (newVal) => {
    if (newVal) {
      // 弹窗打开时重置
      rejectReason.value = '';
      reasonValid.value = false;
    }
  },
  { immediate: true }
);

// 验证驳回原因
const validateReason = () => {
  // 至少5个字符
  reasonValid.value = rejectReason.value.trim().length >= 5;
};

// 关闭弹窗
const handleClose = () => {
  emit('close');
};

// 确认驳回
const handleConfirm = () => {
  if (!reasonValid.value || !props.currentContent?.id) return;
  
  emit('confirm', props.currentContent.id, rejectReason.value.trim());
  // 提交后关闭弹窗
  handleClose();
};
</script>

<style scoped>
/* 遮罩层 */
.reject-modal-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.6);
  display: flex;
  align-items: center;
  justify-content: center;
  z-index: 1500;
  padding: 20px;
  backdrop-filter: blur(2px);
}

/* 弹窗容器 */
.reject-modal {
  background-color: #fff;
  border-radius: 8px;
  width: 100%;
  max-width: 500px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  position: relative;
}

/* 弹窗头部 */
.modal-header {
  padding: 20px 24px;
  border-bottom: 1px solid #e5e7eb;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.modal-title {
  font-size: 18px;
  font-weight: 600;
  color: #303133;
  margin: 0;
}

.close-btn {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  border: none;
  background-color: transparent;
  color: #909399;
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: color 0.3s, background-color 0.3s;
}

.close-btn:hover {
  color: #303133;
  background-color: #f9fafb;
}

/* 弹窗内容区 */
.modal-body {
  padding: 24px;
}

.form-item {
  margin-bottom: 20px;
}

.form-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.form-label.required::after {
  content: '*';
  color: #f56c6c;
  margin-left: 4px;
}

.form-value {
  padding: 12px;
  background-color: #f9fafb;
  border-radius: 4px;
  color: #303133;
  font-size: 14px;
}

.error-tip {
  display: block;
  margin-top: 4px;
  font-size: 12px;
  color: #f56c6c;
}

/* 弹窗底部 */
.modal-footer {
  padding: 16px 24px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
}

.btn {
  padding: 10px 20px;
  border-radius: 4px;
  border: none;
  cursor: pointer;
  font-size: 14px;
  font-weight: 500;
  transition: background-color 0.3s;
}

.btn-cancel {
  background-color: #f9fafb;
  color: #606266;
}

.btn-cancel:hover {
  background-color: #f3f4f6;
}

.btn-confirm {
  background-color: #f56c6c;
  color: #fff;
}

.btn-confirm:disabled {
  background-color: #fcd5d5;
  cursor: not-allowed;
}

.btn-confirm:not(:disabled):hover {
  background-color: #e45555;
}
</style>