<template>
  <div class="dashboard-container">
    <!-- 顶部统计卡片 -->
    <div class="stats-grid">
      <div class="stat-card">
        <div class="stat-header">
          <h3>总用户数</h3>
          <i class="fa fa-users stat-icon"></i>
        </div>
        <div class="stat-value">{{ dashboardData.totalUsers }}</div>
        <div class="stat-trend">
          <span class="trend-up">
            <i class="fa fa-arrow-up"></i> {{ dashboardData.userGrowth }}%
          </span>
          <span class="trend-desc">较上月</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-header">
          <h3>总内容数</h3>
          <i class="fa fa-file-text stat-icon"></i>
        </div>
        <div class="stat-value">{{ dashboardData.totalContent }}</div>
        <div class="stat-trend">
          <span class="trend-up">
            <i class="fa fa-arrow-up"></i> {{ dashboardData.contentGrowth }}%
          </span>
          <span class="trend-desc">较上月</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-header">
          <h3>总活跃用户</h3>
          <i class="fa fa-eye stat-icon"></i>
        </div>
        <div class="stat-value">{{ dashboardData.activeUsers }}</div>
        <div class="stat-trend">
          <span class="trend-up">
            <i class="fa fa-arrow-up"></i> {{ dashboardData.activeGrowth }}%
          </span>
          <span class="trend-desc">较上月</span>
        </div>
      </div>
      <div class="stat-card">
        <div class="stat-header">
          <h3>待审核内容</h3>
          <i class="fa fa-clock-o stat-icon"></i>
        </div>
        <div class="stat-value">{{ dashboardData.pendingContent }}</div>
        <div class="stat-trend">
          <span class="trend-down">
            <i class="fa fa-arrow-down"></i> {{ dashboardData.pendingDrop }}%
          </span>
          <span class="trend-desc">较上月</span>
        </div>
      </div>
    </div>

    <!-- 图表区域 -->
    <div class="charts-grid">
      <div class="chart-card">
        <div class="chart-header">
          <h3>用户活跃度趋势</h3>
          <div class="chart-filter">
            <select v-model="timeRange" @change="fetchDashboardData">
              <option value="week">近7天</option>
              <option value="month">近30天</option>
              <option value="quarter">近90天</option>
            </select>
          </div>
        </div>
        <div class="chart-container">
          <canvas id="userActivityChart"></canvas>
        </div>
      </div>
      <div class="chart-card">
        <div class="chart-header">
          <h3>内容分类占比</h3>
        </div>
        <div class="chart-container">
          <canvas id="contentCategoryChart"></canvas>
        </div>
      </div>
    </div>

    <!-- 最近活跃用户 -->
    <div class="recent-users-card">
      <div class="card-header">
        <h3>最近活跃用户</h3>
        <button class="btn btn-primary" @click="viewAllUsers">查看全部</button>
      </div>
      <div class="users-table-container">
        <table class="users-table">
          <thead>
            <tr>
              <th>用户ID</th>
              <th>用户名</th>
              <th>头像</th>
              <th>注册时间</th>
              <th>最后活跃时间</th>
              <th>操作</th>
            </tr>
          </thead>
          <tbody>
            <tr>
              <td colspan="6" class="empty-tip">暂无活跃用户数据</td>
            </tr>
          </tbody>
        </table>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
// 核心修复1：只保留一次导入，删除所有重复的导入语句
import { ref, onMounted, onUnmounted } from 'vue';
import Chart from 'chart.js/auto';
// 核心修复2：用 // @ts-ignore 直接忽略 JS 模块的类型警告（最简单有效）
// @ts-ignore
import { getDashboardData } from '../api/dashboard';

// 定义数据类型（与后端返回一致）
interface DashboardData {
  totalUsers: number;
  activeUsers: number;
  totalContent: number;
  pendingContent: number;
  userGrowth: number;
  contentGrowth: number;
  activeGrowth: number;
  pendingDrop: number;
  userActivityData: {
    labels: string[];
    activeUser: number[];
    newUser: number[];
  };
  contentCategoryData: { name: string; value: number }[];
}

// 初始化数据
const defaultAvatar = 'https://via.placeholder.com/40/cccccc/666666?text=无';
const timeRange = ref('week');
const dashboardData = ref<DashboardData>({
  totalUsers: 0,
  activeUsers: 0,
  totalContent: 0,
  pendingContent: 0,
  userGrowth: 0,
  contentGrowth: 0,
  activeGrowth: 0,
  pendingDrop: 0,
  userActivityData: { labels: [], activeUser: [], newUser: [] },
  contentCategoryData: []
});
let userActivityChart: Chart | null = null;
let contentCategoryChart: Chart | null = null;

// 获取数据
const fetchDashboardData = async () => {
  try {
    // 用类型断言明确返回值类型
    const data = await getDashboardData(timeRange.value) as DashboardData;
    dashboardData.value = data;
    updateUserActivityChart();
    updateContentCategoryChart();
  } catch (error) {
    console.error('获取仪表板数据失败：', error);
  }
};

// 更新用户活跃度图表
const updateUserActivityChart = () => {
  const ctx = document.getElementById('userActivityChart') as HTMLCanvasElement;
  if (!ctx) return;
  if (userActivityChart) userActivityChart.destroy();

  userActivityChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: dashboardData.value.userActivityData.labels,
      datasets: [
        {
          label: '活跃用户数',
          data: dashboardData.value.userActivityData.activeUser,
          borderColor: '#165dff',
          backgroundColor: 'rgba(22, 93, 255, 0.1)',
          fill: true,
          tension: 0.4
        },
        {
          label: '新增用户数',
          data: dashboardData.value.userActivityData.newUser,
          borderColor: '#4caf50',
          backgroundColor: 'rgba(76, 175, 80, 0.1)',
          fill: true,
          tension: 0.4
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'top' } },
      scales: { x: { grid: { display: false } }, y: { beginAtZero: true } }
    }
  });
};

// 更新内容分类图表
const updateContentCategoryChart = () => {
  const ctx = document.getElementById('contentCategoryChart') as HTMLCanvasElement;
  if (!ctx) return;
  if (contentCategoryChart) contentCategoryChart.destroy();

  const colors = ['#165dff', '#4caf50', '#ff9800', '#9c27b0', '#f44336'];
  contentCategoryChart = new Chart(ctx, {
    type: 'pie',
    data: {
      labels: dashboardData.value.contentCategoryData.map(item => item.name),
      datasets: [{
        data: dashboardData.value.contentCategoryData.map(item => item.value),
        backgroundColor: colors.slice(0, dashboardData.value.contentCategoryData.length),
        borderWidth: 0
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: { legend: { position: 'right' } },
      cutout: '60%'
    }
  });
};

// 工具函数
const viewAllUsers = () => console.log('查看全部用户');
const viewUserDetail = (userId: string) => console.log('查看用户详情：', userId);

// 生命周期
onMounted(() => fetchDashboardData());
onUnmounted(() => {
  if (userActivityChart) userActivityChart.destroy();
  if (contentCategoryChart) contentCategoryChart.destroy();
});
</script>

<style scoped>
.dashboard-container {
  padding: 20px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.stats-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(240px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  transition: transform 0.2s;
}

.stat-card:hover { transform: translateY(-2px); }

.stat-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 12px;
}

.stat-header h3 {
  font-size: 14px;
  color: #667080;
  font-weight: 500;
  margin: 0;
}

.stat-icon {
  width: 32px;
  height: 32px;
  border-radius: 50%;
  background: rgba(22,93,255,0.1);
  color: #165dff;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
}

.stat-value {
  font-size: 24px;
  font-weight: 600;
  color: #1d2129;
  margin-bottom: 8px;
}

.stat-trend {
  display: flex;
  align-items: center;
  gap: 8px;
  font-size: 12px;
}

.trend-up { color: #4caf50; display: flex; align-items: center; gap: 4px; }
.trend-down { color: #f44336; display: flex; align-items: center; gap: 4px; }
.trend-desc { color: #9aa5b1; }

.charts-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(400px, 1fr));
  gap: 16px;
  margin-bottom: 24px;
}

.chart-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
  height: 400px;
}

.chart-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.chart-header h3 {
  font-size: 16px;
  color: #1d2129;
  font-weight: 600;
  margin: 0;
}

.chart-filter select {
  padding: 6px 12px;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 13px;
  color: #1d2129;
}

.chart-container {
  width: 100%;
  height: calc(100% - 44px);
}

.recent-users-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px;
  box-shadow: 0 2px 8px rgba(0,0,0,0.05);
}

.card-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.card-header h3 {
  font-size: 16px;
  color: #1d2129;
  font-weight: 600;
  margin: 0;
}

.btn {
  padding: 8px 16px;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
}

.btn-primary { background: #165dff; color: #fff; }
.btn-primary:hover { background: #1565c0; }

.users-table {
  width: 100%;
  border-collapse: collapse;
  font-size: 14px;
}

.users-table th, .users-table td {
  padding: 12px 16px;
  text-align: left;
  border-bottom: 1px solid #e5e7eb;
}

.users-table th {
  background: #f9fafb;
  color: #667080;
  font-weight: 600;
}

.empty-tip {
  text-align: center;
  padding: 40px 0;
  color: #9aa5b1;
  font-size: 14px;
}

@media (max-width: 992px) {
  .charts-grid { grid-template-columns: 1fr; }
}

@media (max-width: 768px) {
  .stats-grid { grid-template-columns: 1fr; }
  .chart-card { height: 350px; }
  .users-table th, .users-table td { padding: 10px 8px; }
}
</style>