<template>
  <div class="dashboard">
    <h2>数据概览</h2>
    <div class="stats-grid">
      <div class="stat-card">
        <h3>总用户数</h3>
        <p>1,284</p>
        <span class="trend up">+12.5% 较上月</span>
      </div>
      <div class="stat-card">
        <h3>内容总数</h3>
        <p>3,567</p>
        <span class="trend up">+8.3% 较上月</span>
      </div>
      <div class="stat-card">
        <h3>今日访问</h3>
        <p>1,453</p>
        <span class="trend up">+23.1% 较昨日</span>
      </div>
      <div class="stat-card">
        <h3>活跃用户</h3>
        <p>892</p>
        <span class="trend down">-2.7% 较昨日</span>
      </div>
    </div>

    <!-- 简单图表占位 -->
    <div class="charts-container">
      <div class="chart-card">
        <h3>用户增长趋势</h3>
        <div class="chart-placeholder">
          <i class="fa fa-chart-line"></i>
          <p>用户增长图表区域</p>
        </div>
      </div>
      <div class="chart-card">
        <h3>内容分类占比</h3>
        <div class="chart-placeholder">
          <i class="fa fa-chart-pie"></i>
          <p>内容分类图表区域</p>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped>
.dashboard {
  padding: 10px 0;
}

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

.stat-card h3 {
  color: #666;
  font-size: 14px;
  margin-bottom: 10px;
}

.stat-card p {
  font-size: 24px;
  font-weight: bold;
  color: #165dff;
  margin-bottom: 8px;
}

.trend {
  font-size: 12px;
}

.trend.up {
  color: #00b42a;
}

.trend.down {
  color: #f53f3f;
}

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

.chart-placeholder {
  height: 300px;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  color: #999;
  border: 1px dashed #ddd;
  border-radius: 4px;
  margin-top: 10px;
}

.chart-placeholder i {
  font-size: 48px;
  margin-bottom: 10px;
}
</style>