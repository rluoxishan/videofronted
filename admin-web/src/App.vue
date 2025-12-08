<template>
  <!-- 只留一个router-view，渲染一级路由 -->
  <router-view />
</template>

<script setup lang="ts">
// 不需要导入MainLayout，路由会自动渲染
</script>

<style>
/* 全局样式重置（确保页面无默认边距） */
* {
  margin: 0;
  padding: 0;
  box-sizing: border-box;
}

html, body {
  height: 100%;
  font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
}

/* 解决侧边栏固定导致的主内容区偏移（MainLayout已处理，这里备用） */
#app {
  height: 100%;
}
</style>