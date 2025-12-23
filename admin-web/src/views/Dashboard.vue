<template>
  <div class="dashboard">
    <div class="dashboard-header">
      <h2>数据概览</h2>
      <p class="sub-title">统计周期：{{ overview.statDate || '暂无统计日期' }} 平台核心数据汇总</p>
    </div>

    <!-- 加载中提示 -->
    <div v-if="isLoading" class="loading">
      <div class="loading-spinner"></div>
      <p>数据加载中...</p>
    </div>

    <!-- 数据卡片区域 -->
    <div v-else class="stats-grid">
      <!-- 原用户数据卡片 - 每个卡片添加不同颜色的左侧边框 -->
      <div class="stat-card" style="border-left: 4px solid #69B1FF;">
        <div class="card-header">
          <h3>总用户数</h3>
          <span class="tag">累计值</span>
        </div>
        <p class="card-value">{{ formatNumber(overview.totalUserCount) }}</p>
      </div>
      
      <div class="stat-card" style="border-left: 4px solid #00B42A;">
        <div class="card-header">
          <h3>活跃创作者数</h3>
          <span class="tag">≥1篇作品</span>
        </div>
        <p class="card-value">{{ formatNumber(overview.activeCreatorCount) }}</p>
        <div class="trend-wrap">
          <span class="ratio-text">{{ formatRatio(overview.activeCreatorRatio) }} 占总用户</span>
        </div>
      </div>
      
      <div class="stat-card" style="border-left: 4px solid #722ED1;">
        <div class="card-header">
          <h3>总发布作品数</h3>
          <span class="tag">累计值</span>
        </div>
        <p class="card-value">{{ formatNumber(overview.totalPublishWorksCount) }}</p>
      </div>
      
      <div class="stat-card" style="border-left: 4px solid #FF7D00;">
        <div class="card-header">
          <h3>人均发布作品数</h3>
          <span class="tag">平均值</span>
        </div>
        <p class="card-value">{{ overview.avgPublishCount.toFixed(1) }} 篇/人</p>
      </div>
      
      <!-- 最高使用标签卡片 - 独立颜色 -->
      <div class="stat-card" style="border-left: 4px solid #F53F3F;">
        <div class="card-header">
          <h3>最高使用标签</h3>
          <span class="tag">单标签</span>
        </div>
        <p class="card-value">
          {{ hotTagData.topTag?.tagName || '暂无' }}
          <span class="small-text">（{{ formatNumber(hotTagData.topTag?.useCount || 0) }}次）</span>
        </p>
      </div>
    </div>

    <!-- 图表区域 -->
    <div v-show="!isLoading" class="charts-container">
      <!-- 标签使用量分布图表（保留） -->
      <div class="chart-card" v-if="hotTagData.tagList.length > 0">
        <h3>热门标签使用量分布</h3>
        <p class="chart-desc">统计周期内各标签的使用次数排名（条形图）</p>
        <div ref="tagChart" class="chart"></div>
      </div>
      
      <!-- 用户作品数量区间占比饼图（保留） -->
      <div class="chart-card" v-if="distributionList.length > 0">
        <h3>用户作品数量区间占比</h3>
        <p class="chart-desc">各区间用户数占总用户的比例（饼图）</p>
        <div ref="pieChart" class="chart"></div>
      </div>

      <!-- 无数据提示 -->
      <div v-if="distributionList.length === 0 && hotTagData.tagList.length === 0" class="no-chart-data">
        <p>暂无统计数据</p>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
// @ts-ignore
import * as echarts from 'echarts';

// 1. 原用户作品统计接口类型
export interface UserWorkRequest {
  code: number;
  data: {
    distributionList: DistributionList[];
    overview: Overview;
  };
  msg: string;
}
export interface DistributionList {
  color: string;
  publishRange: string;
  userCount: number;
  userRatio: number;
}
export interface Overview {
  activeCreatorCount: number;
  activeCreatorRatio: number;
  avgPublishCount: number;
  statDate: string;
  totalPublishWorksCount: number;
  totalUserCount: number;
}

// 2. 热门标签接口类型
export interface HotTagResponse {
  code: number;
  msg: string;
  data: {
    pagination: {
      currentOffset: number;
      pageSize: number;
      currentCount: number;
      nextOffset: number;
      hasMore: boolean;
    };
    tagList: {
      tagId: string;
      tagName: string;
      useCount: number;
      createTime: string;
      updateTime: string;
    }[];
  };
  nextTag: string;
  timestamp: number;
}

// 状态管理
const isLoading = ref(true);
const overview = ref<Overview>({
  activeCreatorCount: 0,
  activeCreatorRatio: 0,
  avgPublishCount: 0,
  statDate: '',
  totalPublishWorksCount: 0,
  totalUserCount: 0
});
const distributionList = ref<DistributionList[]>([]);
const hotTagData = ref({
  tagList: [] as HotTagResponse['data']['tagList'],
  totalTagCount: 0, // 保留字段但不显示
  topTag: null as HotTagResponse['data']['tagList'][0] | null
});

// 图表容器
const pieChart = ref<HTMLElement | null>(null);
const tagChart = ref<HTMLElement | null>(null);

// 工具函数
const formatNumber = (num: number) => num.toLocaleString();
const formatRatio = (ratio: number) => `${(ratio * 100).toFixed(2)}%`;
const getColorByPublishRange = (publishRange: string) => {
  const rangeColorMap: Record<string, string> = {
    '0篇': '#69B1FF',
    '1-3篇': '#00B42A',
    '4-10篇': '#722ED1',
    '10+篇': '#F53F3F',
    '11-20篇': '#FF4D4F',
    '20+篇': '#FF7D00'
  };
  return rangeColorMap[publishRange] || ['#0FC6C2', '#86909C', '#7BC616', '#9D30FF'][
    publishRange.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0) % 4
  ];
};
const getTagColor = (index: number) => {
  const colors = ['#69B1FF', '#F53F3F', '#722ED1', '#00B42A', '#FF7D00', '#FF4D4F'];
  return colors[index % colors.length];
};

// 热门标签接口请求
const fetchHotTagData = async () => {
  try {
    const token = localStorage.getItem('token') || localStorage.getItem('admin-token');
    
    if (!token || token.trim() === '' || token === 'null') {
      console.warn('⚠️ 未检测到有效Token，标签接口请求已跳过');
      return;
    }

    const requestParams = {
      timeCondition: {
        startTime: "2025-01-01 00:00:00",
        endTime: "2025-12-31 23:59:59"
      },
      pagination: {
        nextTag: null,
        pageSize: 10
      }
    };

    const res = await fetch('/admin/tags/top', {
      method: 'POST',
      headers: {
        'Authorization': token.trim(),
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(requestParams),
      credentials: 'include',
      mode: 'cors'
    });

    const data: HotTagResponse = await res.json();
    console.log('✅ 热门标签接口请求成功：', data);

    if (data.code === 200) {
      hotTagData.value.tagList = data.data.tagList;
      hotTagData.value.totalTagCount = data.data.pagination.currentCount;
      hotTagData.value.topTag = [...data.data.tagList].sort((a, b) => b.useCount - a.useCount)[0] || null;
    }
  } catch (err) {
    console.error('❌ 热门标签接口请求失败：', err);
  }
};

// 用户数据请求
const fetchUserWorkData = async () => {
  try {
    const token = localStorage.getItem('token') || localStorage.getItem('admin-token');
    const headers: Record<string, string> = {
      'Content-Type': 'application/json',
    };
    if (token && token.trim() !== '' && token !== 'null') {
      headers['Authorization'] = token.trim();
    }

    const res = await fetch('http://localhost:8080/admin/userwork/statistics', {
      method: 'GET',
      headers
    });

    const data: UserWorkRequest = await res.json();
    if (data.code === 200) {
      overview.value = data.data.overview;
      distributionList.value = data.data.distributionList;
      await fetchHotTagData();
    } else {
      throw new Error(`用户数据请求失败：${data.msg}`);
    }
  } catch (err) {
    console.error('❌ 用户作品接口请求失败：', err);
    alert('网络错误，无法获取用户数据');
    await fetchHotTagData();
  }
};

// 同时请求两个接口
const fetchAllData = async () => {
  try {
    isLoading.value = true;
    await fetchUserWorkData();
  } finally {
    isLoading.value = false;
  }
};

// 渲染函数
const renderPieChart = () => {
  if (!pieChart.value || !echarts || distributionList.value.length === 0) return;
  const chart = echarts.init(pieChart.value);
  chart.setOption({
    tooltip: { trigger: 'item', formatter: '{b}：{c}人 ({d}%)' },
    legend: { orient: 'horizontal', bottom: 0, left: 'center' },
    series: [{
      type: 'pie',
      radius: ['40%', '75%'],
      center: ['50%', '40%'],
      data: distributionList.value.map(item => ({
        name: item.publishRange,
        value: item.userCount,
        itemStyle: { color: getColorByPublishRange(item.publishRange), borderColor: '#fff', borderWidth: 2 }
      })),
      label: { show: true, formatter: '{b}：{d}%', color: '#333', fontSize: 12 },
      labelLine: { lineStyle: { color: '#666', width: 1 } }
    }]
  });
  window.addEventListener('resize', () => chart.resize());
};

const renderTagChart = () => {
  if (!tagChart.value || !echarts || hotTagData.value.tagList.length === 0) return;
  const chart = echarts.init(tagChart.value);
  const sortedTags = [...hotTagData.value.tagList].sort((a, b) => b.useCount - a.useCount);
  chart.setOption({
    tooltip: { trigger: 'axis', formatter: '{b}：{c}次' },
    grid: { left: '3%', right: '4%', bottom: '3%', containLabel: true },
    xAxis: { type: 'value', name: '使用次数', nameTextStyle: { fontSize: 12 } },
    yAxis: { 
      type: 'category', 
      data: sortedTags.map(item => item.tagName), 
      axisLabel: { interval: 0, fontSize: 11 } 
    },
    series: [{
      type: 'bar',
      data: sortedTags.map(item => item.useCount),
      itemStyle: { color: (params: { dataIndex: number }) => getTagColor(params.dataIndex) },
      label: { show: true, position: 'right', color: '#333', fontSize: 11 }
    }]
  });
  window.addEventListener('resize', () => chart.resize());
};

// 初始化
onMounted(async () => {
  console.log('【初始化】开始加载数据');
  await fetchAllData();
  watch([distributionList, hotTagData], () => {
    renderPieChart();
    renderTagChart();
  }, { immediate: true });
});
</script>

<style scoped>
/* 全局布局优化 */
.dashboard {
  padding: 24px;
  max-width: 1400px;
  margin: 0 auto;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* 头部样式 */
.dashboard-header {
  margin-bottom: 28px;
}

.dashboard-header h2 {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 8px 0;
}

.sub-title {
  font-size: 14px;
  color: #6b7280;
  margin: 0;
}

/* 加载中样式 */
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 80px 0;
  color: #6b7280;
}

.loading-spinner {
  width: 48px;
  height: 48px;
  border: 5px solid #e5e7eb;
  border-top: 5px solid #69B1FF;
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 16px;
}

@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 卡片网格布局 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(260px, 1fr));
  gap: 20px;
  margin-bottom: 32px;
}

/* 卡片样式优化 - 统一样式 */
.stat-card {
  background: #ffffff;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
  transition: all 0.2s ease;
}

.stat-card:hover {
  transform: translateY(-2px);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.12);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.card-header h3 {
  font-size: 15px;
  font-weight: 500;
  color: #4b5563;
  margin: 0;
}

.tag {
  font-size: 12px;
  padding: 3px 10px;
  background: #f3f4f6;
  border-radius: 100px;
  color: #6b7280;
}

.card-value {
  font-size: 28px;
  font-weight: 700;
  color: #1f2937;
  margin: 0;
  line-height: 1.3;
}

.small-text {
  font-size: 14px;
  font-weight: normal;
  color: #86909C;
  margin-left: 8px;
}

.trend-wrap {
  font-size: 13px;
  margin-top: 8px;
}

.ratio-text {
  color: #059669;
  font-weight: 500;
}

/* 图表容器布局 */
.charts-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(500px, 1fr));
  gap: 24px;
}

.chart-card {
  background: #ffffff;
  padding: 24px;
  border-radius: 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

.chart-card h3 {
  font-size: 18px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 8px 0;
}

.chart-desc {
  font-size: 14px;
  color: #6b7280;
  margin: 0 0 20px 0;
}

.chart {
  width: 100%;
  height: 400px;
}

/* 无数据提示 */
.no-chart-data {
  text-align: center;
  padding: 100px 0;
  color: #6b7280;
  font-size: 16px;
  background: #ffffff;
  border-radius: 12px;
  box-shadow: 0 1px 4px rgba(0, 0, 0, 0.08);
}

/* 响应式适配 */
@media (max-width: 1200px) {
  .charts-container {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 768px) {
  .dashboard {
    padding: 16px;
  }
  
  .stats-grid {
    grid-template-columns: 1fr;
    gap: 16px;
  }
  
  .card-value {
    font-size: 24px;
  }
  
  .chart {
    height: 300px;
  }
}
</style>