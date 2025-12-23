<template>
  <div class="content-filter-container">
    <div class="filter-card">
      <div class="filter-row">
        <!-- 关键词搜索 -->
        <div class="filter-item">
          <label class="filter-label">关键词</label>
          <el-input
            v-model="filterForm.keyword"
            placeholder="请输入作品名称/ID"
            clearable
            @input="handleInputChange"
          >
            <template #prefix>
              <i class="el-icon-search"></i>
            </template>
          </el-input>
        </div>

        <!-- 状态筛选 -->
        <div class="filter-item">
          <label class="filter-label">审核状态</label>
          <el-select
            v-model="filterForm.status"
            placeholder="全部状态"
            clearable
            @change="handleFilterChange"
          >
            <el-option label="全部状态" value=""></el-option>
            <el-option label="待审核" value="0"></el-option>
            <el-option label="已发布" value="1"></el-option>
            <el-option label="已驳回" value="2"></el-option>
          </el-select>
        </div>

        <!-- 类型筛选 -->
        <div class="filter-item">
          <label class="filter-label">作品类型</label>
          <el-select
            v-model="filterForm.type"
            placeholder="全部类型"
            clearable
            @change="handleFilterChange"
          >
            <el-option label="全部类型" value=""></el-option>
            <el-option label="图片" value="image"></el-option>
            <el-option label="视频" value="video"></el-option>
          </el-select>
        </div>

        <!-- 数据范围筛选 -->
        <div class="filter-item">
          <label class="filter-label">数据范围</label>
          <el-select
            v-model="filterForm.dataRange"
            placeholder="全部数据"
            clearable
            @change="handleFilterChange"
          >
            <el-option label="全部数据" value=""></el-option>
            <el-option label="今日" value="today"></el-option>
            <el-option label="本周" value="week"></el-option>
            <el-option label="本月" value="month"></el-option>
          </el-select>
        </div>
      </div>

      <div class="filter-actions">
        <el-button type="primary" @click="handleSearch">
          <i class="el-icon-search"></i> 搜索
        </el-button>
        <el-button @click="handleReset">
          <i class="el-icon-refresh"></i> 重置
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 1. 彻底删除冲突的导入（解决 2440 错误）
// 注意：以下两行必须完全删除，不能保留注释！
// import { defineProps, defineEmits } from 'vue'; 

// 2. 修正 ContentParams 导入路径（解决 2614 错误）
// 请根据你的实际目录结构调整路径层级！
// 验证方法：按住 Ctrl 点击路径，能跳转到 src/types/content.ts 即正确
import type { ContentParams } from '../../../types/content';

// 3. 显式定义 FilterParams 类型，确保包含所有用到的属性（解决 2339 错误）
// 不依赖继承，直接完整定义，避免继承失效问题
interface FilterParams {
  keyword?: string;    // 关键词
  status?: string;     // 审核状态（0/1/2）- 明确声明，解决 2339 错误
  type?: string;       // 作品类型（image/video）- 明确声明，解决 2339 错误
  dataRange?: string;  // 数据范围（today/week/month）
  page?: number;       // 页码
  size?: number;       // 每页条数
}

// 4. 定义默认筛选参数（确保所有属性初始化）
const defaultFilter: FilterParams = {
  keyword: '',
  status: '',    // 显式初始化
  type: '',      // 显式初始化
  dataRange: '',
  page: 1,
  size: 10
};

// 5. 定义 Props（直接使用 defineProps，无需导入）
const props = defineProps<{
  initFilter?: FilterParams;
}>();

// 6. 定义 Emits（直接使用 defineEmits，无需导入）
const emit = defineEmits<{
  (e: 'search', filter: FilterParams): void;
  (e: 'reset'): void;
}>();

// 7. 引入 ref（之前遗漏，导致 filterForm 未定义）
import { ref } from 'vue';

// 8. 初始化筛选表单（确保类型正确关联）
const filterForm = ref<FilterParams>({
  ...defaultFilter,
  ...props.initFilter
});

// 9. 防抖函数（完整定义，避免运行时错误）
function debounce<T extends (...args: any[]) => any>(
  func: T,
  wait: number
): (...args: Parameters<T>) => void {
  let timeout: NodeJS.Timeout | null = null;
  return (...args: Parameters<T>) => {
    if (timeout) clearTimeout(timeout);
    timeout = setTimeout(() => func(...args), wait);
  };
}

// 10. 事件处理函数
const handleInputChange = debounce(() => {
  emit('search', { ...filterForm.value });
}, 500);

const handleFilterChange = () => {
  emit('search', { ...filterForm.value });
};

const handleSearch = () => {
  emit('search', { ...filterForm.value });
};

const handleReset = () => {
  filterForm.value = { ...defaultFilter };
  emit('reset');
};
</script>

<style scoped>
.content-filter-container {
  margin-bottom: 20px;
}

.filter-card {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 12px 0 rgba(0, 0, 0, 0.05);
}

.filter-row {
  display: flex;
  flex-wrap: wrap;
  gap: 16px;
  margin-bottom: 20px;
}

.filter-item {
  flex: 1;
  min-width: 200px;
}

.filter-label {
  display: block;
  margin-bottom: 8px;
  font-size: 14px;
  color: #606266;
  font-weight: 500;
}

.filter-actions {
  display: flex;
  gap: 12px;
  justify-content: flex-end;
}

/* 适配 Element Plus 样式 */
:deep(.el-input), :deep(.el-select) {
  width: 100%;
}

:deep(.el-button) {
  padding: 8px 20px;
}
</style>