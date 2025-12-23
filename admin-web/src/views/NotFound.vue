<template>
  <div class="not-found-container">
    <div class="not-found-content">
      <div class="error-code">404</div>
      <h2 class="error-message">页面不存在</h2>
      <p class="error-desc">抱歉，您访问的页面不存在或已被删除</p>
      <div class="error-actions">
        <button class="btn-primary" @click="$router.push('/data-overview')">返回数据概览</button>
        <button class="btn-secondary" @click="goBack">返回上一页</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
const goBack = () => {
  window.history.back();
};
</script>

<style scoped>
.not-found-container {
  display: flex;
  justify-content: center;
  align-items: center;
  height: 100vh;
  background-color: #f5f7fa;
}

.not-found-content {
  text-align: center;
  padding: 40px;
  background-color: white;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
}

.error-code {
  font-size: 80px;
  font-weight: 700;
  color: #165dff;
  margin: 0 0 20px 0;
  line-height: 1;
}

.error-message {
  font-size: 24px;
  color: #1d2129;
  margin: 0 0 12px 0;
}

.error-desc {
  font-size: 16px;
  color: #6b7280;
  margin: 0 0 30px 0;
  max-width: 400px;
}

.error-actions {
  display: flex;
  gap: 16px;
  justify-content: center;
}

.btn-primary {
  padding: 10px 24px;
  background-color: #165dff;
  color: white;
  border: none;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: background-color 0.2s;
}

.btn-primary:hover {
  background-color: #0e42d2;
}

.btn-secondary {
  padding: 10px 24px;
  background-color: white;
  color: #1d2129;
  border: 1px solid #e5e7eb;
  border-radius: 6px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s;
}

.btn-secondary:hover {
  background-color: #f5f7fa;
}
</style>