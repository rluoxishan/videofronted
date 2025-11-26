<template>
  <div class="modal-overlay" v-if="show">
    <div class="modal-container">
      <div class="modal-header">
        <h3 class="modal-title">确认删除</h3>
        <button class="modal-close" @click="$emit('cancel')">
          <i class="fa fa-times"></i>
        </button>
      </div>
      <div class="modal-body">
        <p class="modal-message">{{ message }}</p>
      </div>
      <div class="modal-footer">
        <button class="modal-btn cancel-btn" @click="$emit('cancel')">
          取消
        </button>
        <button class="modal-btn confirm-btn" @click="$emit('confirm')">
          确认删除
        </button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { defineProps } from 'vue'; // 移除多余的 emit 导入

// 定义props
const props = defineProps({
  show: {
    type: Boolean,
    default: false
  },
  message: {
    type: String,
    default: '您确定要执行此操作吗？此操作不可撤销。'
  }
});

// 定义emit（直接调用 defineEmits，无需赋值给变量）
defineEmits(['cancel', 'confirm']);
</script>

<style scoped>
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
  animation: fadeIn 0.3s ease-in-out;
}

.modal-container {
  background-color: var(--white);
  border-radius: 8px;
  width: 100%;
  max-width: 400px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.15);
  overflow: hidden;
  animation: scaleIn 0.3s ease-in-out;
}

.modal-header {
  padding: 16px 20px;
  border-bottom: 1px solid var(--light-2);
  display: flex;
  align-items: center;
  justify-content: space-between;
}

.modal-title {
  font-size: 16px;
  font-weight: 600;
  color: var(--dark);
}

.modal-close {
  background: none;
  border: none;
  font-size: 18px;
  color: var(--dark-3);
  cursor: pointer;
  transition: color 0.2s ease-in-out;
}

.modal-close:hover {
  color: var(--danger);
}

.modal-body {
  padding: 20px;
}

.modal-message {
  font-size: 14px;
  color: var(--dark-2);
  line-height: 1.5;
}

.modal-footer {
  padding: 16px 20px;
  border-top: 1px solid var(--light-2);
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.modal-btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  border: none;
}

.cancel-btn {
  background-color: var(--light-1);
  color: var(--dark-2);
}

.cancel-btn:hover {
  background-color: var(--light-2);
}

.confirm-btn {
  background-color: var(--danger);
  color: var(--white);
}

.confirm-btn:hover {
  background-color: #e03131; /* 加深红色 */
}

/* 动画效果 */
@keyframes fadeIn {
  from { opacity: 0; }
  to { opacity: 1; }
}

@keyframes scaleIn {
  from { transform: scale(0.95); opacity: 0; }
  to { transform: scale(1); opacity: 1; }
}
</style>