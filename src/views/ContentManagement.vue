<template>
  <section id="content-management" class="fade-in">
    <!-- 顶部标题 -->
    <div class="mb-6">
      <h2 class="text-[clamp(1.5rem,3vw,2rem)] font-bold text-dark">内容管理</h2>
      <p class="text-dark-2 mt-1">查询、管理系统所有内容资源</p>
    </div>

    <!-- 搜索和筛选 -->
    <div class="bg-white rounded-lg p-4 mb-6 card-shadow">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div class="flex flex-col sm:flex-row gap-4">
          <div class="relative">
            <input
              type="text"
              placeholder="搜索标题/ID/作者"
              class="pl-10 pr-4 py-2 border border-light-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary w-full sm:w-64"
              v-model="keyword"
            />
            <i class="fa fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-dark-2"></i>
          </div>

          <select
            v-model="category"
            class="border border-light-2 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white"
          >
            <option value="">所有分类</option>
            <option value="article">文章</option>
            <option value="image">图片</option>
            <option value="video">视频</option>
            <option value="audio">音频</option>
          </select>

          <select
            v-model="status"
            class="border border-light-2 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white"
          >
            <option value="">所有状态</option>
            <option value="draft">草稿</option>
            <option value="pending">待审核</option>
            <option value="published">已发布</option>
            <option value="rejected">已驳回</option>
          </select>
        </div>

        <div class="flex gap-3">
          <button
            class="px-4 py-2 border border-light-2 rounded-lg text-dark-2 hover:bg-light-1 btn-transition"
            @click="handleFilter"
          >
            <i class="fa fa-filter mr-1"></i> 筛选
          </button>
          <button
            class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary btn-transition"
            @click="openAddDialog"
          >
            <i class="fa fa-plus mr-1"></i> 新增内容
          </button>
        </div>
      </div>
    </div>

    <!-- 内容列表 -->
    <div class="bg-white rounded-lg card-shadow overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full">
          <thead>
            <tr class="bg-light-1">
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider w-12">
                <input type="checkbox" class="rounded text-primary focus:ring-primary" />
              </th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">内容信息</th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">发布信息</th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">内容状态</th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">操作</th>
            </tr>
          </thead>

          <tbody class="divide-y divide-light-2">
            <tr
              v-for="content in contentList"
              :key="content.id"
              class="table-hover-row transition-colors"
            >
              <td class="py-3 px-4">
                <input type="checkbox" class="rounded text-primary focus:ring-primary" />
              </td>
              <td class="py-3 px-4">
                <div class="flex items-center">
                  <img :src="content.cover || defaultCover" alt="cover" class="w-10 h-10 rounded mr-3 object-cover" />
                  <div>
                    <p class="font-medium text-dark">{{ content.title }}</p>
                    <p class="text-xs text-dark-2">#{{ content.id }} | {{ content.author }}</p>
                  </div>
                </div>
              </td>
              <td class="py-3 px-4 text-sm text-dark-2">
                <p>{{ content.publishTime.split('T')[0] }}</p>
                <p>浏览: {{ content.viewCount }} | 评论: {{ content.commentCount }}</p>
              </td>
              <td class="py-3 px-4">
                <span
                  class="px-2 py-1 text-xs rounded-full"
                  :class="statusBadge[content.status]"
                >
                  {{ statusText[content.status] }}
                </span>
                <p class="text-xs text-dark-2 mt-1">{{ categoryText[content.category] }}</p>
              </td>
              <td class="py-3 px-4">
                <div class="flex space-x-2">
                  <button
                    class="text-primary hover:text-secondary btn-transition"
                    title="查看详情"
                    @click="viewDetail(content)"
                  >
                    <i class="fa fa-eye"></i>
                  </button>
                  <button
                    class="text-warning hover:text-warning/80 btn-transition"
                    title="编辑内容"
                    @click="openEditDialog(content)"
                  >
                    <i class="fa fa-pencil"></i>
                  </button>
                  <button
                    v-if="content.status === 'pending'"
                    class="text-success hover:text-success/80 btn-transition"
                    title="审核内容"
                    @click="approveContent(content)"
                  >
                    <i class="fa fa-check-circle"></i>
                  </button>
                  <button
                    class="text-danger hover:text-danger/80 btn-transition"
                    title="删除内容"
                    @click="deleteContent(content)"
                  >
                    <i class="fa fa-trash"></i>
                  </button>
                </div>
              </td>
            </tr>
          </tbody>
        </table>
      </div>

      <!-- 分页 -->
      <div class="px-6 py-4 border-t border-light-2 flex items-center justify-between">
        <div class="text-sm text-dark-2">显示 1 到 {{ contentList.length }} 条，共 {{ total }} 条</div>
        <div class="flex space-x-1">
          <button
            v-for="p in pages"
            :key="p"
            class="w-9 h-9 flex items-center justify-center rounded border border-light-2 text-dark hover:border-primary hover:text-primary transition"
            :class="{ 'bg-primary text-white': p === currentPage }"
            @click="goPage(p)"
          >
            {{ p }}
          </button>
        </div>
      </div>
    </div>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';

/* ---------------- 补充 ContentItem 接口定义 ---------------- */
interface ContentItem {
  id: string;
  title: string;
  author: string;
  cover?: string;
  category: 'article' | 'image' | 'video' | 'audio';
  status: 'draft' | 'pending' | 'published' | 'rejected';
  publishTime: string;
  viewCount: number;
  commentCount: number;
}

/* ---------------- 类型与常量 ---------------- */
const defaultCover = 'https://via.placeholder.com/120/cccccc/666666?text=封面';
// 状态文本映射
const statusText = { 
  draft: '草稿', 
  pending: '待审核', 
  published: '已发布', 
  rejected: '已驳回' 
};
// 分类文本映射
const categoryText = { 
  article: '文章', 
  image: '图片', 
  video: '视频', 
  audio: '音频' 
};
// 状态徽章样式映射
const statusBadge = {
  draft:    'bg-info/10 text-info',
  pending:  'bg-warning/10 text-warning',
  published:'bg-success/10 text-success',
  rejected: 'bg-danger/10 text-danger'
};

/* ---------------- 数据 ---------------- */
const keyword = ref('');
const category = ref('');
const status = ref('');
const contentList = ref<ContentItem[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const pages = ref<number[]>([]);

/* ---------------- 假数据 ---------------- */
const mockContents = (page: number, size: number) => {
  const list: ContentItem[] = [];
  for (let i = 0; i < size; i++) {
    list.push({
      id: `${page}-${i}`,
      title: `内容标题${page}-${i}`,
      author: `作者${page}-${i}`,
      cover: `https://picsum.photos/id/${1024 + i}/200/120`,
      category: ['article', 'image', 'video', 'audio'][i % 4] as 'article' | 'image' | 'video' | 'audio',
      status: ['draft', 'pending', 'published', 'rejected'][i % 4] as 'draft' | 'pending' | 'published' | 'rejected',
      publishTime: new Date().toISOString(),
      viewCount: Math.floor(Math.random() * 10000),
      commentCount: Math.floor(Math.random() * 500)
    });
  }
  return { list, total: 8642 };
};

/* ---------------- 逻辑 ---------------- */
const fetchList = () => {
  const res = mockContents(currentPage.value, pageSize.value);
  contentList.value = res.list;
  total.value = res.total;
  
  // 生成分页按钮数组
  pages.value = [];
  for (let i = 1; i <= 7; i++) {
    pages.value.push(i);
  }
};

const handleFilter = () => {
  currentPage.value = 1;
  fetchList();
};

const goPage = (p: number) => {
  currentPage.value = p;
  fetchList();
};

// 查看详情
const viewDetail = (content: ContentItem) => ElMessage.info(`查看 ${content.title}`);
// 编辑内容
const openEditDialog = (content: ContentItem) => ElMessage.info(`编辑 ${content.title}`);
// 审核内容
const approveContent = (content: ContentItem) => ElMessage.info(`审核 ${content.title}`);
// 删除内容
const deleteContent = (content: ContentItem) => {
  ElMessageBox.confirm(`确定删除内容 ${content.title}？`, '提示', { type: 'warning' })
    .then(() => ElMessage.success('已删除'))
    .catch(() => ElMessage.info('已取消'));
};

// 新增内容
const openAddDialog = () => {
  ElMessage.info('打开新增内容弹窗');
};

onMounted(() => fetchList());
</script>

<style scoped>
/* ---- 统一变量 ---- */
:root {
  --primary: #165dff;
  --secondary: #1565c0;
  --success: #00b42a;
  --warning: #ff9800;
  --danger: #f53f3f;
  --info: #8c939d;
  --bg: #f5f7fa;
  --card: #ffffff;
  --text: #1d2129;
  --text-2: #4e5969;
  --light-1: #f2f3f5;
  --light-2: #e5e6eb;
  --border: #e5e6eb;
  --shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

/* ---- 通用样式 ---- */
.btn-transition {
  transition: all 0.2s ease-in-out;
}
.table-hover-row:hover {
  background-color: var(--light-1);
}

/* ---- 页面容器 ---- */
#content-management {
  padding: 24px;
  background: var(--bg);
  min-height: calc(100vh - 60px);
}

/* ---- 标题样式 ---- */
.title-wrapper {
  margin-bottom: 1.5rem;
}
.title-main {
  font-size: clamp(1.5rem, 3vw, 2rem);
  font-weight: bold;
  color: var(--text);
  margin-bottom: 0.25rem;
}
.title-desc {
  color: var(--text-2);
}

/* ---- 搜索筛选区域 ---- */
.search-container {
  background: var(--card);
  border-radius: 0.5rem;
  padding: 1rem;
  margin-bottom: 1.5rem;
  box-shadow: var(--shadow);
}
.flex {
  display: flex;
}
.flex-col {
  flex-direction: column;
}
.md\:flex-row {
  flex-direction: row;
}
.md\:items-center {
  align-items: center;
}
.justify-between {
  justify-content: space-between;
}
.gap-4 {
  gap: 1rem;
}
.gap-3 {
  gap: 0.75rem;
}
.relative {
  position: relative;
}
.search-input {
  padding-left: 2.5rem;
  padding-right: 1rem;
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
  border: 1px solid var(--light-2);
  border-radius: 0.5rem;
  width: 100%;
}
.sm\:w-64 {
  width: 16rem;
}
.search-icon {
  position: absolute;
  left: 0.75rem;
  top: 50%;
  transform: translateY(-50%);
  color: var(--text-2);
}
.select-control {
  border: 1px solid var(--light-2);
  border-radius: 0.5rem;
  padding: 0.5rem 1rem;
  background: var(--card);
}
.btn-filter {
  padding: 0.5rem 1rem;
  border: 1px solid var(--light-2);
  border-radius: 0.5rem;
  color: var(--text-2);
  background: var(--card);
}
.btn-filter:hover {
  background: var(--light-1);
}
.btn-add {
  padding: 0.5rem 1rem;
  border-radius: 0.5rem;
  color: #ffffff;
  background: var(--primary);
}
.btn-add:hover {
  background: var(--secondary);
}

/* ---- 表格样式 ---- */
.table-container {
  background: var(--card);
  border-radius: 0.5rem;
  box-shadow: var(--shadow);
  overflow: hidden;
}
.overflow-x-auto {
  overflow-x: auto;
}
.table {
  width: 100%;
  min-width: 100%;
}
.table-thead {
  background: var(--light-1);
}
.table-th {
  padding: 0.75rem 1rem;
  text-align: left;
  font-size: 0.75rem;
  font-weight: 500;
  color: var(--text-2);
  text-transform: uppercase;
  letter-spacing: 0.05em;
}
.table-th.w-12 {
  width: 3rem;
}
.table-tbody {
  border-top: 1px solid var(--light-2);
}
.table-tr {
  border-bottom: 1px solid var(--light-2);
  transition: background-color 0.15s ease;
}
.table-td {
  padding: 0.75rem 1rem;
}
.cover-wrapper {
  display: flex;
  align-items: center;
}
.cover-img {
  width: 2.5rem;
  height: 2.5rem;
  border-radius: 0.25rem;
  margin-right: 0.75rem;
  object-fit: cover;
}
.content-title {
  font-weight: 500;
  color: var(--text);
  margin-bottom: 0.125rem;
}
.content-info {
  font-size: 0.75rem;
  color: var(--text-2);
}
.publish-info {
  font-size: 0.875rem;
  color: var(--text-2);
  line-height: 1.5;
}
.status-badge {
  display: inline-block;
  padding: 0.25rem 0.5rem;
  font-size: 0.75rem;
  border-radius: 999px;
  margin-bottom: 0.25rem;
}
.status-draft {
  background-color: rgba(140, 147, 157, 0.1);
  color: var(--info);
}
.status-pending {
  background-color: rgba(255, 125, 0, 0.1);
  color: var(--warning);
}
.status-published {
  background-color: rgba(0, 180, 42, 0.1);
  color: var(--success);
}
.status-rejected {
  background-color: rgba(245, 63, 63, 0.1);
  color: var(--danger);
}
.category-text {
  font-size: 0.75rem;
  color: var(--text-2);
}
.action-buttons {
  display: flex;
  gap: 0.5rem;
}
.btn-action {
  transition: color 0.2s ease;
}
.btn-view {
  color: var(--primary);
}
.btn-view:hover {
  color: var(--secondary);
}
.btn-edit {
  color: var(--warning);
}
.btn-edit:hover {
  color: rgba(255, 125, 0, 0.8);
}
.btn-approve {
  color: var(--success);
}
.btn-approve:hover {
  color: rgba(0, 180, 42, 0.8);
}
.btn-delete {
  color: var(--danger);
}
.btn-delete:hover {
  color: rgba(245, 63, 63, 0.8);
}

/* ---- 分页样式 ---- */
.pagination-container {
  padding: 1rem 1.5rem;
  border-top: 1px solid var(--light-2);
  display: flex;
  align-items: center;
  justify-content: space-between;
}
.pagination-text {
  font-size: 0.875rem;
  color: var(--text-2);
}
.pagination-buttons {
  display: flex;
  gap: 0.25rem;
}
.pagination-btn {
  width: 2.25rem;
  height: 2.25rem;
  display: flex;
  align-items: center;
  justify-content: center;
  border: 1px solid var(--light-2);
  border-radius: 0.25rem;
  color: var(--text);
  transition: border-color 0.2s ease, color 0.2s ease;
}
.pagination-btn:hover {
  border-color: var(--primary);
  color: var(--primary);
}
.pagination-btn.active {
  background-color: var(--primary);
  color: #ffffff;
  border-color: var(--primary);
}

/* ---- 焦点样式 ---- */
:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.3);
  border-color: var(--primary);
}
</style>