<template>
  <div class="no-permission-container">
    <!-- 无权限提示卡片 -->
    <div class="permission-card">
      <!-- 图标 -->
      <div class="icon-wrapper">
        <el-icon size="60" color="#f56c6c">
          <Warning /> <!-- 这里使用 Warning 图标 -->
        </el-icon>
      </div>

      <!-- 提示文案 -->
      <div class="text-wrapper">
        <h2 class="main-title">无管理员访问权限</h2>
        <p class="sub-title">
          您当前登录的是普通用户账号，无法访问管理员后台系统
        </p>
      </div>

      <!-- 返回按钮 -->
      <div class="btn-wrapper">
        <el-button 
          type="primary" 
          size="large" 
          @click="goBackToLogin"
          icon="el-icon-arrow-left"
        >
          返回登录页面
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { onMounted } from 'vue';
import { useRouter } from 'vue-router';
// 1. 修正：从 @element-plus/icons-vue 单独导入 Warning 图标
import { ElMessage } from 'element-plus';
import { Warning } from '@element-plus/icons-vue';

const router = useRouter();

// 返回登录页函数
const goBackToLogin = () => {
  // 清除本地存储的用户信息（可选，避免普通用户信息残留）
  localStorage.removeItem('token');
  localStorage.removeItem('userInfo');
  
  ElMessage.info('已为您返回登录页面');
  router.push('/login'); // 跳转到登录页
};

// 页面加载时校验：防止管理员误进入该页面
onMounted(() => {
  const userInfo = JSON.parse(localStorage.getItem('userInfo') || '{}');
  // 如果是管理员，自动跳转到管理员后台
  if (userInfo.userType === 'admin') {
    ElMessage.warning('您是管理员，将为您跳转到后台系统');
    router.push('/data-overview');
  }
});
</script>

<style scoped>
/* 页面容器：全屏居中 */
.no-permission-container {
  width: 100vw;
  height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  background-color: #f5f7fa;
}

/* 提示卡片：白色背景+阴影 */
.permission-card {
  width: 100%;
  max-width: 500px;
  padding: 40px 30px;
  background-color: #fff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  text-align: center;
}

/* 图标容器 */
.icon-wrapper {
  margin-bottom: 24px;
}

/* 文案样式 */
.text-wrapper {
  margin-bottom: 32px;
}

.main-title {
  font-size: 22px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 12px 0;
}

.sub-title {
  font-size: 15px;
  color: #606266;
  line-height: 1.6;
  margin: 0;
}

/* 按钮容器 */
.btn-wrapper {
  width: 100%;
}

.btn-wrapper .el-button {
  width: 200px;
  height: 48px;
  font-size: 16px;
}
</style>