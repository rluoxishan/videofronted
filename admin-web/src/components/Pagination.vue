<template>
  <div class="pagination-container">
    <div class="pagination-info" v-if="pageResult.total > 0">
      共 {{ pageResult.total }} 条数据 · 第 {{ pageResult.page }}/{{ pageResult.totalPages }} 页
    </div>
    <div class="pagination-info" v-else>
      共 0 条数据
    </div>
    <div class="pagination-controls">
      <button 
        class="pagination-btn" 
        @click="handlePageChange(1)"
        :disabled="pageResult.page === 1"
      >
        首页
      </button>
      <button 
        class="pagination-btn" 
        @click="handlePageChange(pageResult.page - 1)"
        :disabled="pageResult.page === 1"
      >
        上一页
      </button>
      <div class="pagination-numbers">
        <button 
          v-for="num in pageNumbers" 
          :key="num"
          class="pagination-number"
          :class="{ active: num === pageResult.page }"
          @click="handlePageChange(num)"
        >
          {{ num }}
        </button>
      </div>
      <button 
        class="pagination-btn" 
        @click="handlePageChange(pageResult.page + 1)"
        :disabled="pageResult.page === pageResult.totalPages"
      >
        下一页
      </button>
      <button 
        class="pagination-btn" 
        @click="handlePageChange(pageResult.totalPages)"
        :disabled="pageResult.page === pageResult.totalPages || pageResult.total === 0"
      >
        尾页
      </button>
      <div class="pagination-jump">
        <span>跳至</span>
        <input 
          type="number" 
          v-model.number="jumpPage"
          class="pagination-input"
          :min="1"
          :max="pageResult.totalPages || 1"
          @change="handleJumpPage"
        >
        <span>页</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 1. 导入 ref（之前遗漏了）
import { defineProps, defineEmits, computed, watch, ref } from 'vue';
import type { PageResult } from '@/types';

// 定义props
const props = defineProps({
  pageResult: {
    type: Object as () => PageResult,
    required: true,
    default: () => ({
      list: [],
      total: 0,
      page: 1,
      size: 10,
      totalPages: 0
    })
  }
});

// 2. 正确定义emit：接收返回值（之前直接调用没赋值）
const emit = defineEmits(['page-change']);

// 跳转页码输入值（现在ref已导入，无报错）
const jumpPage = ref(props.pageResult.page);

// 监听pageResult变化，更新跳转页码
watch(
  () => props.pageResult.page,
  (newPage) => {
    jumpPage.value = newPage;
  }
);

// 计算显示的页码列表（最多显示5个页码）
const pageNumbers = computed(() => {
  const { page, totalPages } = props.pageResult;
  const numbers: number[] = [];
  
  // 总页数小于等于5，显示所有页码
  if (totalPages <= 5) {
    for (let i = 1; i <= totalPages; i++) {
      numbers.push(i);
    }
    return numbers;
  }
  
  // 总页数大于5，显示当前页前后2个页码
  if (page <= 3) {
    // 当前页在前面，显示1-5
    return [1, 2, 3, 4, 5];
  }
  if (page >= totalPages - 2) {
    // 当前页在后面，显示最后5个
    return [totalPages - 4, totalPages - 3, totalPages - 2, totalPages - 1, totalPages];
  }
  // 当前页在中间，显示前后2个
  return [page - 2, page - 1, page, page + 1, page + 2];
});

// 处理页码变化
const handlePageChange = (page: number) => {
  // 边界校验
  if (page < 1 || page > props.pageResult.totalPages) return;
  if (page === props.pageResult.page) return;
  // 3. 正确调用emit（之前没赋值导致找不到emit）
  emit('page-change', page);
};

// 处理跳转页码
const handleJumpPage = () => {
  let page = jumpPage.value;
  // 边界处理
  if (isNaN(page)) page = 1;
  if (page < 1) page = 1;
  if (page > props.pageResult.totalPages) page = props.pageResult.totalPages;
  // 更新输入值
  jumpPage.value = page;
  // 触发页码变化
  handlePageChange(page);
};
</script>

<style scoped>
.pagination-container {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 16px 20px;
  background-color: var(--white);
  border-top: 1px solid var(--light-2);
}

.pagination-info {
  font-size: 14px;
  color: var(--dark-2);
}

.pagination-controls {
  display: flex;
  align-items: center;
  gap: 10px;
}

.pagination-btn {
  padding: 6px 12px;
  border: 1px solid var(--light-2);
  border-radius: 6px;
  background-color: var(--white);
  color: var(--dark-2);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}

.pagination-btn:disabled {
  color: var(--light-3);
  cursor: not-allowed;
  background-color: var(--light-1);
}

.pagination-btn:not(:disabled):hover {
  border-color: var(--primary);
  color: var(--primary);
}

.pagination-numbers {
  display: flex;
  gap: 4px;
}

.pagination-number {
  width: 36px;
  height: 36px;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--light-2);
  border-radius: 6px;
  background-color: var(--white);
  color: var(--dark-2);
  font-size: 14px;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
}

.pagination-number.active {
  background-color: var(--primary);
  color: var(--white);
  border-color: var(--primary);
}

.pagination-number:not(.active):hover {
  border-color: var(--primary);
  color: var(--primary);
}

.pagination-jump {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 14px;
  color: var(--dark-2);
}

.pagination-input {
  width: 60px;
  height: 36px;
  padding: 0 8px;
  border: 1px solid var(--light-2);
  border-radius: 6px;
  font-size: 14px;
  text-align: center;
  transition: border-color 0.2s ease-in-out;
}

.pagination-input:focus {
  outline: none;
  border-color: var(--primary);
  box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.1);
}
</style>