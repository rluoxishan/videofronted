<template>
  <div class="dashboard">
    <h2>数据概览（{{ overview.statDate || '暂无统计日期' }}）</h2>
    <p class="sub-title">统计周期：{{ overview.statDate || '暂无' }} 平台核心数据汇总</p>

    <!-- 加载中提示 -->
    <div v-if="isLoading" class="loading">
      <div class="loading-spinner"></div>
      <p>数据加载中...</p>
    </div>

    <!-- 数据卡片区域（仅展示接口返回数据） -->
    <div v-else class="stats-grid">
      <!-- 总用户数 -->
      <div class="stat-card">
        <div class="card-header">
          <h3>总用户数</h3>
          <span class="tag">累计值</span>
        </div>
        <p class="card-value">{{ formatNumber(overview.totalUserCount) }}</p>
      </div>

      <!-- 活跃创作者数 -->
      <div class="stat-card">
        <div class="card-header">
          <h3>活跃创作者数</h3>
          <span class="tag">≥1篇作品</span>
        </div>
        <p class="card-value">{{ formatNumber(overview.activeCreatorCount) }}</p>
        <div class="trend-wrap">
          <span class="ratio-text">{{ formatRatio(overview.activeCreatorRatio) }} 占总用户</span>
        </div>
      </div>

      <!-- 总发布作品数 -->
      <div class="stat-card">
        <div class="card-header">
          <h3>总发布作品数</h3>
          <span class="tag">累计值</span>
        </div>
        <p class="card-value">{{ formatNumber(overview.totalPublishWorksCount) }}</p>
      </div>

      <!-- 人均发布作品数 -->
      <div class="stat-card">
        <div class="card-header">
          <h3>人均发布作品数</h3>
          <span class="tag">平均值</span>
        </div>
        <p class="card-value">{{ overview.avgPublishCount.toFixed(1) }} 篇/人</p>
      </div>
    </div>

    <!-- 图表区域（仅当有数据时展示） -->
    <div v-show="!isLoading && distributionList.length > 0" class="charts-container">
      <div class="chart-card">
        <h3>用户作品数量区间分布</h3>
        <p class="chart-desc">不同作品数量区间的用户数对比（柱状图）</p>
        <div ref="barChart" class="chart" style="height: 300px;"></div>
      </div>
      <div class="chart-card">
        <h3>用户作品数量区间占比</h3>
        <p class="chart-desc">各区间用户数占总用户的比例（饼图）</p>
        <div ref="pieChart" class="chart" style="height: 300px;"></div>
      </div>
    </div>

    <!-- 无图表数据提示 -->
    <div v-show="!isLoading && distributionList.length === 0" class="no-chart-data">
      <p>暂无作品数量区间分布数据</p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
// @ts-ignore
import * as echarts from 'echarts';

// 接口类型定义
export interface Request {
  code: number;
  data: Data;
  msg: string;
  [property: string]: any;
}
export interface Data {
  distributionList: DistributionList[];
  overview: Overview;
  [property: string]: any;
}
export interface DistributionList {
  color: string;
  publishRange: string;
  userCount: number;
  userRatio: number;
  [property: string]: any;
}
export interface Overview {
  activeCreatorCount: number;
  activeCreatorRatio: number; // 接口返回小数（如0.4 → 40%）
  avgPublishCount: number;
  statDate: string;
  totalPublishWorksCount: number;
  totalUserCount: number;
  [property: string]: any;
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
const barChart = ref<HTMLElement | null>(null);
const pieChart = ref<HTMLElement | null>(null);

// 工具函数1：数字格式化（千分位）
const formatNumber = (num: number) => {
  return num.toLocaleString();
};

// 工具函数2：比例格式化（数字转百分比，如0.4 → 40%）
const formatRatio = (ratio: number) => {
  return `${(ratio * 100).toFixed(2)}%`;
};

// 工具函数3：按作品区间分配唯一区分色（精准匹配需求）
const getColorByPublishRange = (publishRange: string) => {
  // 核心颜色规则：每个区间唯一颜色，0篇=浅蓝色，4-10≠>10
  const rangeColorMap: Record<string, string> = {
    // 基础区间（精准匹配）
    '0篇': '#69B1FF',        // 浅蓝色（核心需求）
    '1-3篇': '#00B42A',      // 绿色（新增细分）
    '4-10篇': '#722ED1',     // 紫色（4-10篇，与>10篇区分）
    '10+篇': '#F53F3F',      // 红色（>10篇）
    '11-20篇': '#FF4D4F',    // 深红包（11-20篇，与10+区分）
    '20+篇': '#FF7D00',      // 橙红色（20+篇，唯一颜色）
    // 兼容格式
    '0-0篇': '#69B1FF',      // 浅蓝色（0-0篇）
    '>10篇': '#F53F3F',      // 红色（>10篇）
    '4至10篇': '#722ED1',    // 紫色（中文格式）
    '十篇以上': '#F53F3F',   // 红色（中文格式）
    '零篇': '#69B1FF'        // 浅蓝色（中文格式）
  };

  // 优先匹配精准区间
  if (rangeColorMap[publishRange]) {
    return rangeColorMap[publishRange];
  }

  // 模糊匹配（应对自定义区间命名）
  if (/^0|0-0|零/.test(publishRange)) {
    return '#69B1FF'; // 0篇-浅蓝色（核心需求）
  } else if (/1-3|1至3/.test(publishRange)) {
    return '#00B42A'; // 1-3篇-绿色
  } else if (/4-10|4至10/.test(publishRange)) {
    return '#722ED1'; // 4-10篇-紫色（与>10篇区分）
  } else if (/10\+|>10|11-|十篇以上/.test(publishRange)) {
    return '#F53F3F'; // >10篇-红色
  } else if (/20\+|二十篇以上/.test(publishRange)) {
    return '#FF7D00'; // 20+篇-橙红色
  } else {
    // 兜底颜色池（无重复、高区分）
    const fallbackColors = ['#0FC6C2', '#86909C', '#7BC616', '#9D30FF'];
    const hash = publishRange.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0);
    return fallbackColors[hash % fallbackColors.length];
  }
};

// 请求接口数据
const fetchStatsData = async () => {
  try {
    const token = localStorage.getItem('admin-token');
    const res = await fetch('http://localhost:8080/admin/userwork/statistics', {
      method: 'GET',
      headers: {
        'Authorization': token || '',
        'Content-Type': 'application/json'
      }
    });
    const data: Request = await res.json();
    
    if (data.code === 200) {
      overview.value = data.data.overview;
      distributionList.value = data.data.distributionList;
    } else {
      alert(`数据请求失败：${data.msg}`);
    }
  } catch (err) {
    console.error('接口请求失败：', err);
    alert('网络错误，无法获取数据');
  } finally {
    isLoading.value = false;
  }
};

// 渲染柱状图
const renderBarChart = () => {
  if (!barChart.value || !echarts || distributionList.value.length === 0) return;
  
  const chart = echarts.init(barChart.value);
  const xAxisData = distributionList.value.map(item => item.publishRange);
  const yAxisData = distributionList.value.map(item => item.userCount);

  chart.setOption({
    tooltip: { trigger: 'axis', formatter: '{b}：{c}人' },
    xAxis: { type: 'category', data: xAxisData, axisLabel: { rotate: 30 } },
    yAxis: { type: 'value', name: '用户数量' },
    series: [{
      type: 'bar',
      data: yAxisData,
      itemStyle: { 
        color: (params: { dataIndex: number }) => getColorByPublishRange(distributionList.value[params.dataIndex].publishRange) 
      },
      emphasis: {
        itemStyle: {
          borderColor: '#fff',
          borderWidth: 2
        }
      }
    }]
  });
  window.addEventListener('resize', () => chart.resize());
};

// 渲染饼图（修复类型错误+精准配色）
const renderPieChart = () => {
  if (!pieChart.value || !echarts || distributionList.value.length === 0) return;
  
  const chart = echarts.init(pieChart.value);
  const pieData = distributionList.value.map(item => ({
    name: item.publishRange,
    value: item.userRatio,
    itemStyle: { 
      color: getColorByPublishRange(item.publishRange),
      borderColor: '#fff',
      borderWidth: 2
    }
  }));

  chart.setOption({
    tooltip: { trigger: 'item', formatter: '{b}：{c}' },
    series: [{
      type: 'pie',
      radius: ['40%', '70%'],
      data: pieData,
      label: { 
        show: true, 
        formatter: '{b}：{c}',
        color: '#333', // 固定黑色，易读且符合类型要求
        fontSize: 12
      },
      labelLine: {
        lineStyle: {
          color: '#666', // 引导线固定灰色
          width: 1
        }
      }
    }]
  });
  window.addEventListener('resize', () => chart.resize());
};

// 初始化
onMounted(async () => {
  await fetchStatsData();
  watch([distributionList], () => {
    renderBarChart();
    renderPieChart();
  }, { immediate: true });
});
</script>

<style scoped>
.dashboard { padding: 20px; }

/* 标题样式 */
h2 { margin-bottom: 8px; font-size: 20px; color: #333; }
.sub-title { margin-bottom: 20px; font-size: 12px; color: #999; }

/* 加载中样式 */
.loading {
  display: flex;
  flex-direction: column;
  align-items: center;
  padding: 50px 0;
  color: #666;
}
.loading-spinner {
  width: 40px;
  height: 40px;
  border: 4px solid #f0f0f0;
  border-top: 4px solid #69B1FF; /* 匹配0篇浅蓝色 */
  border-radius: 50%;
  animation: spin 1s linear infinite;
  margin-bottom: 10px;
}
@keyframes spin {
  0% { transform: rotate(0deg); }
  100% { transform: rotate(360deg); }
}

/* 数据卡片样式 */
.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: 20px;
  margin: 20px 0;
}
.stat-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 10px;
}
.card-header h3 {
  color: #666;
  font-size: 14px;
  margin: 0;
}
.card-header .tag {
  font-size: 12px;
  padding: 2px 6px;
  background: #f0f2f5;
  border-radius: 4px;
  color: #666;
}
.card-value {
  font-size: 24px;
  font-weight: bold;
  color: #69B1FF; /* 匹配0篇浅蓝色 */
  margin-bottom: 8px;
}
.trend-wrap {
  display: flex;
  align-items: center;
  font-size: 12px;
}
.ratio-text { color: #00B42A; }

/* 图表区域样式 */
.charts-container {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 20px;
  margin-top: 20px;
}
.chart-card {
  background: white;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}
.chart-card h3 {
  margin: 0 0 5px 0;
  font-size: 16px;
  color: #333;
}
.chart-desc {
  margin-bottom: 15px;
  font-size: 12px;
  color: #999;
}
.chart { width: 100%; height: 300px; }

/* 无图表数据提示 */
.no-chart-data {
  text-align: center;
  padding: 40px 0;
  color: #999;
  font-size: 14px;
}
</style>