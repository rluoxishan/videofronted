<template>
  <section id="content-management" class="fade-in">
    <!-- 顶部标题 -->
    <div class="mb-6">
      <h2 class="text-[clamp(1.5rem,3vw,2rem)] font-bold text-dark">作品管理</h2>
      <p class="text-dark-2 mt-1">查询、管理系统所有作品资源</p>
    </div>

    <!-- 搜索和筛选 -->
    <div class="bg-white rounded-lg p-4 mb-6 card-shadow">
      <div class="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <!-- 基础筛选区 -->
        <div class="flex flex-col sm:flex-row gap-4 flex-wrap">
          <!-- 文案搜索 -->
          <div class="relative">
            <input
              type="text"
              placeholder="搜索标题/ID/作者/文案"
              class="pl-10 pr-4 py-2 border border-light-2 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary w-full sm:w-64"
              v-model="keyword"
            />
            <i class="fa fa-search absolute left-3 top-1/2 transform -translate-y-1/2 text-dark-2"></i>
          </div>

          <!-- 标签筛选 -->
          <select
            v-model="tag"
            class="border border-light-2 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white"
          >
            <option value="">所有标签</option>
            <option value="funny">搞笑</option>
            <option value="tech">科技</option>
            <option value="life">生活</option>
            <option value="education">教育</option>
            <option value="game">游戏</option>
          </select>

          <!-- 作品状态 -->
          <select
            v-model="status"
            class="border border-light-2 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white"
          >
            <option value="">所有状态</option>
            <option value="auditing">审核中</option>
            <option value="normal">正常</option>
            <option value="rejected">驳回</option>
          </select>

          <!-- 发布时间筛选 -->
          <div class="flex items-center gap-2">
            <input
              type="date"
              v-model="startTime"
              class="border border-light-2 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              placeholder="开始时间"
            />
            <span class="text-dark-2">-</span>
            <input
              type="date"
              v-model="endTime"
              class="border border-light-2 rounded-lg px-4 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary"
              placeholder="结束时间"
            />
          </div>

          <!-- 数值区间筛选组 -->
          <div class="flex items-center gap-2">
            <div class="flex flex-col gap-1">
              <label class="text-xs text-dark-2">点赞数</label>
              <div class="flex items-center gap-1">
                <input
                  type="number"
                  v-model.number="likeCount.min"
                  placeholder="最小值"
                  class="w-20 border border-light-2 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
                />
                <span class="text-dark-2">-</span>
                <input
                  type="number"
                  v-model.number="likeCount.max"
                  placeholder="最大值"
                  class="w-20 border border-light-2 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
                />
              </div>
            </div>

            <div class="flex flex-col gap-1">
              <label class="text-xs text-dark-2">评论数</label>
              <div class="flex items-center gap-1">
                <input
                  type="number"
                  v-model.number="commentCount.min"
                  placeholder="最小值"
                  class="w-20 border border-light-2 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
                />
                <span class="text-dark-2">-</span>
                <input
                  type="number"
                  v-model.number="commentCount.max"
                  placeholder="最大值"
                  class="w-20 border border-light-2 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
                />
              </div>
            </div>

            <div class="flex flex-col gap-1">
              <label class="text-xs text-dark-2">浏览数</label>
              <div class="flex items-center gap-1">
                <input
                  type="number"
                  v-model.number="viewCount.min"
                  placeholder="最小值"
                  class="w-20 border border-light-2 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
                />
                <span class="text-dark-2">-</span>
                <input
                  type="number"
                  v-model.number="viewCount.max"
                  placeholder="最大值"
                  class="w-20 border border-light-2 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
                />
              </div>
            </div>

            <div class="flex flex-col gap-1">
              <label class="text-xs text-dark-2">作品数</label>
              <div class="flex items-center gap-1">
                <input
                  type="number"
                  v-model.number="workCount.min"
                  placeholder="最小值"
                  class="w-20 border border-light-2 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
                />
                <span class="text-dark-2">-</span>
                <input
                  type="number"
                  v-model.number="workCount.max"
                  placeholder="最大值"
                  class="w-20 border border-light-2 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary text-sm"
                />
              </div>
            </div>
          </div>
        </div>

        <div class="flex gap-3">
          <button
            class="px-4 py-2 border border-light-2 rounded-lg text-dark-2 hover:bg-light-1 btn-transition"
            @click="resetFilter"
          >
            <i class="fa fa-refresh mr-1"></i> 重置
          </button>
          <button
            class="px-4 py-2 border border-light-2 rounded-lg text-dark-2 hover:bg-light-1 btn-transition"
            @click="handleFilter"
          >
            <i class="fa fa-filter mr-1"></i> 筛选
          </button>
         </div>
      </div>
    </div>

    <!-- 作品列表 -->
    <div class="bg-white rounded-lg card-shadow overflow-hidden">
      <div class="overflow-x-auto">
        <table class="min-w-full">
          <thead>
            <tr class="bg-light-1">
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider w-12">
                <input type="checkbox" class="rounded text-primary focus:ring-primary" />
              </th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">作品信息</th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">作者信息</th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">数据统计</th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">发布信息</th>
              <th class="py-3 px-4 text-left text-xs font-medium text-dark-2 uppercase tracking-wider">作品状态</th>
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
                    <p class="text-xs text-dark-2">#{{ content.id }} | 标签: {{ tagText[content.tag] }}</p>
                    <p class="text-xs text-dark-2 mt-1 truncate w-48">{{ content.contentDesc }}</p>
                  </div>
                </div>
              </td>
              <td class="py-3 px-4 text-sm">
                <p class="font-medium text-dark">{{ content.author.name }}</p>
                <p class="text-xs text-dark-2">ID: {{ content.author.id }} | 作品数: {{ content.author.workCount }}</p>
                <p class="text-xs text-dark-2">粉丝数: {{ content.author.fansCount }}</p>
              </td>
              <td class="py-3 px-4 text-sm text-dark-2">
                <p>点赞: {{ content.likeCount }} | 评论: {{ content.commentCount }}</p>
                <p>浏览: {{ content.viewCount }} | 收藏: {{ content.collectCount }}</p>
              </td>
              <td class="py-3 px-4 text-sm text-dark-2">
                <p>{{ formatDate(content.publishTime) }}</p>
                <p class="text-xs">标签: {{ tagText[content.tag] }}</p>
              </td>
              <td class="py-3 px-4">
                <span
                  class="px-2 py-1 text-xs rounded-full"
                  :class="statusBadge[content.status]"
                >
                  {{ statusText[content.status] }}
                </span>
                <!-- 状态操作下拉框 -->
                <div class="mt-2">
                  <select
                    class="text-xs border border-light-2 rounded-lg px-2 py-1 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary bg-white"
                    @change="handleStatusChange(content, (($event.target as HTMLSelectElement)?.value) || '')"
                  >
                    <option value="">操作状态</option>
                    <option value="auditing" :disabled="content.status === 'auditing'">设为审核中</option>
                    <option value="normal" :disabled="content.status === 'normal'">允许发布</option>
                    <option value="rejected" :disabled="content.status === 'rejected'">驳回</option>
                  </select>
                </div>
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
                    title="编辑作品"
                    @click="openEditDialog(content)"
                  >
                    <i class="fa fa-pencil"></i>
                  </button>
                  <button
                    class="text-danger hover:text-danger/80 btn-transition"
                    title="删除作品"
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
            :class="{ 'bg-primary text': p === currentPage }"
            @click="goPage(p)"
          >
            {{ p }}
          </button>
        </div>
      </div>
    </div>

    <!-- 驳回理由弹窗 -->
    <teleport to="body">
      <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" v-if="showRejectDialog">
        <div class="bg-white rounded-lg w-full max-w-md p-6">
          <h3 class="text-lg font-medium text-dark mb-4">驳回作品</h3>
          <div class="mb-4">
            <p class="text-sm text-dark-2 mb-2">作品名称: {{ currentContent?.title }}</p>
            <label class="block text-sm font-medium text-dark-2 mb-1">驳回原因</label>
            <select
              v-model="rejectReason.type"
              class="w-full border border-light-2 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary mb-3"
            >
              <option value="">请选择驳回原因</option>
              <option value="sensitive">敏感内容</option>
              <option value="violation">违规</option>
              <option value="other">其他</option>
            </select>
            <label class="block text-sm font-medium text-dark-2 mb-1">备注说明</label>
            <textarea
              v-model="rejectReason.remark"
              class="w-full border border-light-2 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-primary/30 focus:border-primary h-24 resize-none"
              placeholder="请输入驳回备注（选填）"
            ></textarea>
          </div>
          <div class="flex justify-end gap-3">
            <button
              class="px-4 py-2 border border-light-2 rounded-lg text-dark-2 hover:bg-light-1 btn-transition"
              @click="showRejectDialog = false"
            >
              取消
            </button>
            <button
              class="px-4 py-2 bg-danger text-white rounded-lg hover:bg-danger/80 btn-transition"
              @click="confirmReject"
              :disabled="!rejectReason.type"
            >
              确认驳回
            </button>
          </div>
        </div>
      </div>
    </teleport>

    <!-- 作品详情弹窗 -->
    <teleport to="body">
      <div class="fixed inset-0 bg-black/50 flex items-center justify-center z-50" v-if="showDetailDialog">
        <div class="bg-white rounded-lg w-full max-w-3xl p-6 max-h-[90vh] overflow-y-auto">
          <div class="flex justify-between items-center mb-4">
            <h3 class="text-xl font-medium text-dark">作品详情</h3>
            <button
              class="text-dark-2 hover:text-dark btn-transition"
              @click="showDetailDialog = false"
            >
              <i class="fa fa-times"></i>
            </button>
          </div>

          <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <!-- 作品基础信息 -->
            <div>
              <div class="mb-4">
                <img :src="currentContent?.cover || defaultCover" alt="作品封面" class="w-full h-48 object-cover rounded-lg mb-2" />
                <h4 class="text-lg font-medium">{{ currentContent?.title }}</h4>
                <p class="text-sm text-dark-2">#{{ currentContent?.id }} | {{ currentContent ? tagText[currentContent.tag] : '无' }}</p>
              </div>

              <div class="space-y-2">
                <p class="text-sm"><span class="text-dark-2">作品文案：</span>{{ currentContent?.contentDesc }}</p>
                <p class="text-sm"><span class="text-dark-2">发布时间：</span>{{ formatDate(currentContent?.publishTime) }}</p>
                <p class="text-sm"><span class="text-dark-2">作品状态：</span>
                  <span
                    class="px-2 py-1 text-xs rounded-full ml-2"
                    :class="currentContent ? statusBadge[currentContent.status] : ''"
                  >
                    {{ currentContent ? statusText[currentContent.status] : '' }}
                  </span>
                </p>
              </div>
            </div>

            <!-- 作者及数据信息 -->
            <div>
              <!-- 作者信息 -->
              <div class="border-b border-light-2 pb-4 mb-4">
                <h4 class="font-medium mb-2">作者信息</h4>
                <div class="flex items-center gap-3 mb-2" v-if="currentContent">
                  <img :src="currentContent.author.avatar || defaultAvatar" alt="作者头像" class="w-12 h-12 rounded-full object-cover" />
                  <div>
                    <p class="font-medium">{{ currentContent.author.name }}</p>
                    <p class="text-xs text-dark-2">ID: {{ currentContent.author.id }}</p>
                  </div>
                </div>
                <div class="grid grid-cols-3 gap-2 text-sm" v-if="currentContent">
                  <div class="bg-light-1 p-2 rounded text-center">
                    <p class="font-medium">{{ currentContent.author.workCount }}</p>
                    <p class="text-xs text-dark-2">作品数</p>
                  </div>
                  <div class="bg-light-1 p-2 rounded text-center">
                    <p class="font-medium">{{ currentContent.author.fansCount }}</p>
                    <p class="text-xs text-dark-2">粉丝数</p>
                  </div>
                  <div class="bg-light-1 p-2 rounded text-center">
                    <p class="font-medium">{{ currentContent.author.likeCount }}</p>
                    <p class="text-xs text-dark-2">获赞数</p>
                  </div>
                </div>
              </div>

              <!-- 作品数据统计 -->
              <div v-if="currentContent">
                <h4 class="font-medium mb-2">数据统计</h4>
                <div class="grid grid-cols-2 gap-3 text-sm">
                  <div class="bg-light-1 p-3 rounded">
                    <p class="text-dark-2">点赞数</p>
                    <p class="font-medium text-lg">{{ currentContent.likeCount }}</p>
                  </div>
                  <div class="bg-light-1 p-3 rounded">
                    <p class="text-dark-2">评论数</p>
                    <p class="font-medium text-lg">{{ currentContent.commentCount }}</p>
                  </div>
                  <div class="bg-light-1 p-3 rounded">
                    <p class="text-dark-2">浏览数</p>
                    <p class="font-medium text-lg">{{ currentContent.viewCount }}</p>
                  </div>
                  <div class="bg-light-1 p-3 rounded">
                    <p class="text-dark-2">收藏数</p>
                    <p class="font-medium text-lg">{{ currentContent.collectCount }}</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div class="mt-6 flex justify-end">
            <button
              class="px-4 py-2 bg-primary text-white rounded-lg hover:bg-secondary btn-transition"
              @click="showDetailDialog = false"
            >
              关闭
            </button>
          </div>
        </div>
      </div>
    </teleport>
  </section>
</template>

<script setup lang="ts">
import { ref, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
// 手动引入 Element Plus 样式（解决样式缺失问题）
import 'element-plus/dist/index.css';

/* ---------------- 补充接口定义 ---------------- */
// 作者信息接口
interface AuthorInfo {
  id: string;
  name: string;
  avatar?: string;
  workCount: number; // 作者作品数
  fansCount: number; // 粉丝数
  likeCount: number; // 获赞数
}

// 作品接口
interface ContentItem {
  id: string;
  title: string;
  contentDesc: string; // 作品文案
  cover?: string;
  tag: 'funny' | 'tech' | 'life' | 'education' | 'game'; // 作品标签
  status: 'auditing' | 'normal' | 'rejected'; // 作品状态
  publishTime: string;
  likeCount: number; // 点赞数
  commentCount: number; // 评论数
  viewCount: number; // 浏览数
  collectCount: number; // 收藏数
  author: AuthorInfo;
}

// 驳回理由接口
interface RejectReason {
  type: 'sensitive' | 'violation' | 'other' | ''; // 驳回类型
  remark: string; // 备注
}

/* ---------------- 类型与常量 ---------------- */
const defaultCover = 'https://via.placeholder.com/120/cccccc/666666?text=封面';
const defaultAvatar = 'https://via.placeholder.com/120/cccccc/666666?text=头像';

// 状态文本映射
const statusText = {
  auditing: '审核中',
  normal: '正常',
  rejected: '驳回'
};

// 标签文本映射
const tagText = {
  funny: '搞笑',
  tech: '科技',
  life: '生活',
  education: '教育',
  game: '游戏'
};

// 状态徽章样式映射
const statusBadge = {
  auditing: 'bg-warning/10 text-warning',
  normal: 'bg-success/10 text-success',
  rejected: 'bg-danger/10 text-danger'
};

// 驳回原因文本映射
const rejectReasonText = {
  sensitive: '敏感内容',
  violation: '违规',
  other: '其他'
};

/* ---------------- 筛选条件数据 ---------------- */
const keyword = ref(''); // 文案/标题/ID/作者搜索
const tag = ref(''); // 标签筛选
const status = ref(''); // 状态筛选
const startTime = ref(''); // 发布开始时间
const endTime = ref(''); // 发布结束时间

// 数值区间筛选
const likeCount = ref({ min: 0, max: 0 }); // 点赞数区间
const commentCount = ref({ min: 0, max: 0 }); // 评论数区间
const viewCount = ref({ min: 0, max: 0 }); // 浏览数区间
const workCount = ref({ min: 0, max: 0 }); // 作者作品数区间

/* ---------------- 列表数据 ---------------- */
const contentList = ref<ContentItem[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);
const pages = ref<number[]>([]);

/* ---------------- 弹窗相关 ---------------- */
const showRejectDialog = ref(false); // 驳回弹窗
const showDetailDialog = ref(false); // 详情弹窗
const currentContent = ref<ContentItem | null>(null); // 当前操作的作品
const rejectReason = ref<RejectReason>({ type: '', remark: '' }); // 驳回理由

/* ---------------- 格式化工具函数 ---------------- */
// 格式化日期
const formatDate = (dateStr?: string) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
};

/* ---------------- 假数据生成 ---------------- */
const mockContents = (page: number, size: number, filters?: any) => {
  const list: ContentItem[] = [];
  const tags = ['funny', 'tech', 'life', 'education', 'game'] as const;
  const statuses = ['auditing', 'normal', 'rejected'] as const;

  // 模拟总数据量
  const totalCount = 128;

  // 生成列表数据
  for (let i = 0; i < size; i++) {
    const index = (page - 1) * size + i;
    const authorWorkCount = Math.floor(Math.random() * 100); // 作者作品数

    // 应用筛选条件（前端模拟筛选）
    if (filters) {
      // 这里简化处理，实际项目中筛选应该在后端完成
      const likeCountVal = Math.floor(Math.random() * 10000);
      const commentCountVal = Math.floor(Math.random() * 500);
      const viewCountVal = Math.floor(Math.random() * 100000);

      // 数值区间筛选判断
      const likeCheck = !filters.likeCount.min || likeCountVal >= filters.likeCount.min;
      const likeMaxCheck = !filters.likeCount.max || likeCountVal <= filters.likeCount.max;
      const commentCheck = !filters.commentCount.min || commentCountVal >= filters.commentCount.min;
      const commentMaxCheck = !filters.commentCount.max || commentCountVal <= filters.commentCount.max;
      const viewCheck = !filters.viewCount.min || viewCountVal >= filters.viewCount.min;
      const viewMaxCheck = !filters.viewCount.max || viewCountVal <= filters.viewCount.max;
      const workCheck = !filters.workCount.min || authorWorkCount >= filters.workCount.min;
      const workMaxCheck = !filters.workCount.max || authorWorkCount <= filters.workCount.max;

      if (!(likeCheck && likeMaxCheck && commentCheck && commentMaxCheck && viewCheck && viewMaxCheck && workCheck && workMaxCheck)) {
        continue;
      }
    }

    list.push({
      id: `${page}-${i}`,
      title: `作品标题${index + 1}`,
      contentDesc: `这是作品${index + 1}的文案内容，包含了丰富的作品信息和描述...`,
      cover: `https://picsum.photos/id/${1024 + i}/200/120`,
      tag: tags[index % tags.length],
      status: statuses[index % statuses.length],
      publishTime: new Date(Date.now() - Math.floor(Math.random() * 30 * 24 * 60 * 60 * 1000)).toISOString(), // 30天内随机时间
      likeCount: Math.floor(Math.random() * 10000),
      commentCount: Math.floor(Math.random() * 500),
      viewCount: Math.floor(Math.random() * 100000),
      collectCount: Math.floor(Math.random() * 1000),
      author: {
        id: `author-${index % 20}`,
        name: `作者${index % 20 + 1}`,
        avatar: `https://picsum.photos/id/${2000 + i}/100/100`,
        workCount: authorWorkCount,
        fansCount: Math.floor(Math.random() * 100000),
        likeCount: Math.floor(Math.random() * 1000000)
      }
    });
  }

  return { list: list.slice(0, size), total: totalCount };
};

/* ---------------- 逻辑 ---------------- */
// 获取列表数据
const fetchList = () => {
  // 构建筛选参数
  const filters = {
    keyword: keyword.value,
    tag: tag.value,
    status: status.value,
    startTime: startTime.value,
    endTime: endTime.value,
    likeCount: likeCount.value,
    commentCount: commentCount.value,
    viewCount: viewCount.value,
    workCount: workCount.value
  };

  const res = mockContents(currentPage.value, pageSize.value, filters);
  contentList.value = res.list;
  total.value = res.total;

  // 生成分页按钮数组
  pages.value = [];
  const pageCount = Math.ceil(total.value / pageSize.value);
  const displayPages = 7; // 显示7个分页按钮
  let startPage = Math.max(1, currentPage.value - Math.floor(displayPages / 2));
  let endPage = startPage + displayPages - 1;

  if (endPage > pageCount) {
    endPage = pageCount;
    startPage = Math.max(1, endPage - displayPages + 1);
  }

  for (let i = startPage; i <= endPage; i++) {
    pages.value.push(i);
  }
};

// 筛选处理
const handleFilter = () => {
  currentPage.value = 1;
  fetchList();
  // 自定义提示样式，避免 Element 默认样式冲突
  ElMessage({
    message: '筛选条件已应用',
    type: 'success',
    customClass: 'custom-el-message',
    duration: 2000
  });
};

// 重置筛选条件
const resetFilter = () => {
  keyword.value = '';
  tag.value = '';
  status.value = '';
  startTime.value = '';
  endTime.value = '';
  likeCount.value = { min: 0, max: 0 };
  commentCount.value = { min: 0, max: 0 };
  viewCount.value = { min: 0, max: 0 };
  workCount.value = { min: 0, max: 0 };
  currentPage.value = 1;
  fetchList();
  ElMessage({
    message: '筛选条件已重置',
    type: 'info',
    customClass: 'custom-el-message',
    duration: 2000
  });
};

// 分页跳转
const goPage = (p: number) => {
  currentPage.value = p;
  fetchList();
};

// 查看作品详情
const viewDetail = (content: ContentItem) => {
  currentContent.value = content;
  showDetailDialog.value = true;
};

// 编辑作品
const openEditDialog = (content: ContentItem) => {
  ElMessage({
    message: `编辑作品: ${content.title}`,
    type: 'info',
    customClass: 'custom-el-message',
    duration: 2000
  });
};

// 删除作品
const deleteContent = (content: ContentItem) => {
  ElMessageBox.confirm(
    `确定删除作品 ${content.title}？`,
    '提示',
    {
      type: 'warning',
      customClass: 'custom-el-message-box',
      confirmButtonText: '确认',
      cancelButtonText: '取消'
    }
  ).then(() => {
    // 模拟删除
    contentList.value = contentList.value.filter(item => item.id !== content.id);
    total.value -= 1;
    ElMessage({
      message: '作品已删除',
      type: 'success',
      customClass: 'custom-el-message',
      duration: 2000
    });
  }).catch(() => {
    ElMessage({
      message: '已取消删除',
      type: 'info',
      customClass: 'custom-el-message',
      duration: 2000
    });
  });
};

// 新增作品（预留）
const openAddDialog = () => {
  ElMessage({
    message: '打开新增作品弹窗',
    type: 'info',
    customClass: 'custom-el-message',
    duration: 2000
  });
};

// 处理状态变更
const handleStatusChange = (content: ContentItem, newStatus: string) => {
  if (!newStatus) return;

  // 如果是驳回操作，打开驳回弹窗
  if (newStatus === 'rejected') {
    currentContent.value = content;
    rejectReason.value = { type: '', remark: '' };
    showRejectDialog.value = true;
    return;
  }

  // 其他状态变更
  ElMessageBox.confirm(
    `确定将作品「${content.title}」设为${statusText[newStatus as keyof typeof statusText]}？`,
    '提示',
    {
      type: 'warning',
      customClass: 'custom-el-message-box',
      confirmButtonText: '确认',
      cancelButtonText: '取消'
    }
  ).then(() => {
    // 模拟状态变更
    content.status = newStatus as 'auditing' | 'normal' | 'rejected';
    ElMessage({
      message: `作品已设为${statusText[newStatus as keyof typeof statusText]}`,
      type: 'success',
      customClass: 'custom-el-message',
      duration: 2000
    });
    
    // 模拟发送通知给用户
    if (newStatus === 'normal') {
      ElMessage({
        message: `用户${content.author.name}已收到作品发布通知`,
        type: 'info',
        customClass: 'custom-el-message',
        duration: 2000
      });
    }
  }).catch(() => {
    ElMessage({
      message: '已取消操作',
      type: 'info',
      customClass: 'custom-el-message',
      duration: 2000
    });
  });
};

// 确认驳回
const confirmReject = () => {
  if (!currentContent.value || !rejectReason.value.type) return;

  ElMessageBox.confirm(
    `确定驳回作品「${currentContent.value.title}」？
    驳回原因：${rejectReasonText[rejectReason.value.type as keyof typeof rejectReasonText]}
    备注：${rejectReason.value.remark || '无'}`,
    '确认驳回',
    {
      type: 'warning',
      customClass: 'custom-el-message-box',
      confirmButtonText: '确认',
      cancelButtonText: '取消'
    }
  ).then(() => {
    // 模拟驳回操作
    if (currentContent.value) {
      currentContent.value.status = 'rejected';
    }
    showRejectDialog.value = false;
    
    // 模拟发送驳回通知给用户
    if (currentContent.value) {
      ElMessage({
        message: `作品已驳回，用户${currentContent.value.author.name}已收到驳回通知：
        原因：${rejectReasonText[rejectReason.value.type as keyof typeof rejectReasonText]}
        备注：${rejectReason.value.remark || '无'}`,
        type: 'success',
        customClass: 'custom-el-message',
        duration: 3000
      });
    }
    
    rejectReason.value = { type: '', remark: '' };
  }).catch(() => {
    ElMessage({
      message: '已取消驳回',
      type: 'info',
      customClass: 'custom-el-message',
      duration: 2000
    });
  });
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

/* ---- 修复 Element Plus 提示样式冲突 ---- */
:deep(.custom-el-message) {
  min-width: 280px;
  box-shadow: 0 3px 12px rgba(0, 0, 0, 0.15);
  border-radius: 4px;
}
:deep(.custom-el-message .el-message__icon) {
  font-size: 16px !important;
  margin-right: 8px;
}
:deep(.custom-el-message .el-message__content) {
  font-size: 14px;
  line-height: 1.5;
}
:deep(.custom-el-message-box) {
  --el-message-box-width: 420px;
  --el-message-box-border-radius: 6px;
}
:deep(.custom-el-message-box .el-message-box__content) {
  font-size: 14px;
}
:deep(.el-icon) {
  font-size: 1em !important;
}

/* ---- 页面容器 ---- */
#content-management {
  padding: 24px;
  background: var(--bg);
  min-height: calc(100vh - 60px);
}

/* ---- 筛选区域样式优化 ---- */
.flex-wrap {
  flex-wrap: wrap;
}
.grid {
  display: grid;
}
.grid-cols-1 {
  grid-template-columns: repeat(1, minmax(0, 1fr));
}
.md\:grid-cols-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.gap-2 {
  gap: 0.5rem;
}
.gap-3 {
  gap: 0.75rem;
}
.gap-6 {
  gap: 1.5rem;
}
.truncate {
  overflow: hidden;
  text-overflow: ellipsis;
  white-space: nowrap;
}
.w-48 {
  width: 12rem;
}
.w-20 {
  width: 5rem;
}
.h-24 {
  height: 6rem;
}
.h-48 {
  height: 12rem;
}
.max-w-md {
  max-width: 28rem;
}
.max-w-3xl {
  max-width: 48rem;
}
.max-h-\[90vh\] {
  max-height: 90vh;
}
.overflow-y-auto {
  overflow-y: auto;
}
.rounded-full {
  border-radius: 9999px;
}
.object-cover {
  object-fit: cover;
}
.text-center {
  text-align: center;
}
.justify-end {
  justify-content: flex-end;
}
.items-center {
  align-items: center;
}
.border-b {
  border-bottom: 1px solid var(--light-2);
}
.pb-4 {
  padding-bottom: 1rem;
}
.mb-2 {
  margin-bottom: 0.5rem;
}
.mb-4 {
  margin-bottom: 1rem;
}
.mt-2 {
  margin-top: 0.5rem;
}
.mt-6 {
  margin-top: 1.5rem;
}
.ml-2 {
  margin-left: 0.5rem;
}

/* ---- 原有样式保留 ---- */
/* 搜索筛选区域 */
.bg-white {
  background-color: var(--card);
}
.rounded-lg {
  border-radius: 0.5rem;
}
.p-4 {
  padding: 1rem;
}
.mb-6 {
  margin-bottom: 1.5rem;
}
.card-shadow {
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
.relative {
  position: relative;
}
.pl-10 {
  padding-left: 2.5rem;
}
.pr-4 {
  padding-right: 1rem;
}
.py-2 {
  padding-top: 0.5rem;
  padding-bottom: 0.5rem;
}
.border {
  border: 1px solid var(--light-2);
}
.border-light-2 {
  border-color: var(--light-2);
}
:focus {
  outline: none;
  box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.3);
  border-color: var(--primary);
}
.w-full {
  width: 100%;
}
.sm\:w-64 {
  width: 16rem;
}
.absolute {
  position: absolute;
}
.left-3 {
  left: 0.75rem;
}
.top-1\/2 {
  top: 50%;
}
.transform {
  transform: translateY(-50%);
}
.-translate-y-1\/2 {
  transform: translateY(-50%);
}
.text-dark-2 {
  color: var(--text-2);
}
.px-4 {
  padding-left: 1rem;
  padding-right: 1rem;
}
.bg-white {
  background-color: var(--card);
}
.hover\:bg-light-1:hover {
  background-color: var(--light-1);
}
.text-dark-2 {
  color: var(--text-2);
}
.bg-primary {
  background-color: var(--primary);
}
.text-white {
  color: rgb(255, 1, 1);
}
.hover\:bg-secondary:hover {
  background-color: var(--secondary);
}
.mr-1 {
  margin-right: 0.25rem;
}

/* 表格样式 */
.overflow-x-auto {
  overflow-x: auto;
}
.min-w-full {
  min-width: 100%;
}
.bg-light-1 {
  background-color: var(--light-1);
}
.py-3 {
  padding-top: 0.75rem;
  padding-bottom: 0.75rem;
}
.px-4 {
  padding-left: 1rem;
  padding-right: 1rem;
}
.text-left {
  text-align: left;
}
.text-xs {
  font-size: 0.75rem;
  line-height: 1rem;
}
.font-medium {
  font-weight: 500;
}
.uppercase {
  text-transform: uppercase;
}
.tracking-wider {
  letter-spacing: 0.05em;
}
.w-12 {
  width: 3rem;
}
.divide-y {
  border-bottom: 1px solid var(--light-2);
}
.divide-light-2 {
  border-color: var(--light-2);
}
.table-hover-row {
  transition: background-color 0.2s ease;
}
.table-hover-row:hover {
  background-color: var(--light-1);
}
.w-10 {
  width: 2.5rem;
}
.h-10 {
  height: 2.5rem;
}
.rounded {
  border-radius: 0.25rem;
}
.mr-3 {
  margin-right: 0.75rem;
}
.object-cover {
  object-fit: cover;
}
.font-medium {
  font-weight: 500;
}
.text-dark {
  color: var(--text);
}
.text-sm {
  font-size: 0.875rem;
  line-height: 1.25rem;
}
.px-2 {
  padding-left: 0.5rem;
  padding-right: 0.5rem;
}
.py-1 {
  padding-top: 0.25rem;
  padding-bottom: 0.25rem;
}
.rounded-full {
  border-radius: 9999px;
}
.bg-info\/10 {
  background-color: rgba(140, 147, 157, 0.1);
}
.text-info {
  color: var(--info);
}
.bg-warning\/10 {
  background-color: rgba(255, 125, 0, 0.1);
}
.text-warning {
  color: var(--warning);
}
.bg-success\/10 {
  background-color: rgba(0, 180, 42, 0.1);
}
.text-success {
  color: var(--success);
}
.bg-danger\/10 {
  background-color: rgba(245, 63, 63, 0.1);
}
.text-danger {
  color: var(--danger);
}
.mt-1 {
  margin-top: 0.25rem;
}
.space-x-2 {
  gap: 0.5rem;
}
.text-primary {
  color: var(--primary);
}
.hover\:text-secondary:hover {
  color: var(--secondary);
}
.hover\:text-warning\/80:hover {
  color: rgba(255, 125, 0, 0.8);
}
.hover\:text-success\/80:hover {
  color: rgba(0, 180, 42, 0.8);
}
.hover\:text-danger\/80:hover {
  color: rgba(245, 63, 63, 0.8);
}

/* 分页样式 */
.px-6 {
  padding-left: 1.5rem;
  padding-right: 1.5rem;
}
.border-t {
  border-top: 1px solid var(--light-2);
}
.w-9 {
  width: 2.25rem;
}
.h-9 {
  height: 2.25rem;
}
.items-center {
  align-items: center;
}
.justify-center {
  justify-content: center;
}
.space-x-1 {
  gap: 0.25rem;
}
.hover\:border-primary:hover {
  border-color: var(--primary);
}
.hover\:text-primary:hover {
  color: var(--primary);
}
.bg-primary {
  background-color: var(--primary);
}
.text-white {
  color: white;
}

/* 弹窗样式 */
.fixed {
  position: fixed;
}
.inset-0 {
  top: 0;
  right: 0;
  bottom: 0;
  left: 0;
}
.bg-black\/50 {
  background-color: rgba(0, 0, 0, 0.5);
}
.z-50 {
  z-index: 50;
}
.max-w-md {
  max-width: 28rem;
}
.p-6 {
  padding: 1.5rem;
}
.text-lg {
  font-size: 1.125rem;
  line-height: 1.75rem;
}
.mb-4 {
  margin-bottom: 1rem;
}
.block {
  display: block;
}
.mb-1 {
  margin-bottom: 0.25rem;
}
.px-3 {
  padding-left: 0.75rem;
  padding-right: 0.75rem;
}
.mb-3 {
  margin-bottom: 0.75rem;
}
.h-24 {
  height: 6rem;
}
.resize-none {
  resize: none;
}
.disabled\:opacity-50:disabled {
  opacity: 0.5;
}
.hover\:bg-danger\/80:hover {
  background-color: rgba(245, 63, 63, 0.8);
}
.text-xl {
  font-size: 1.25rem;
  line-height: 1.75rem;
}
.hover\:text-dark:hover {
  color: var(--text);
}
.grid-cols-1 {
  grid-template-columns: repeat(1, minmax(0, 1fr));
}
.md\:grid-cols-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.gap-6 {
  gap: 1.5rem;
}
.w-full {
  width: 100%;
}
.h-48 {
  height: 12rem;
}
.mb-2 {
  margin-bottom: 0.5rem;
}
.space-y-2 {
  gap: 0.5rem;
}
.grid-cols-3 {
  grid-template-columns: repeat(3, minmax(0, 1fr));
}
.gap-2 {
  gap: 0.5rem;
}
.p-2 {
  padding: 0.5rem;
}
.border-b {
  border-bottom: 1px solid var(--light-2);
}
.pb-4 {
  padding-bottom: 1rem;
}
.mb-4 {
  margin-bottom: 1rem;
}
.w-12 {
  width: 3rem;
}
.h-12 {
  height: 3rem;
}
.grid-cols-2 {
  grid-template-columns: repeat(2, minmax(0, 1fr));
}
.gap-3 {
  gap: 0.75rem;
}
.p-3 {
  padding: 0.75rem;
}
.text-lg {
  font-size: 1.125rem;
  line-height: 1.75rem;
}
.mt-6 {
  margin-top: 1.5rem;
}
</style>