<!-- navigationBar.vue -->
<template>
  <view class="nav-bar">
    <view class="nav-bac">
      <view
        :class="['nav-item', { 'active': index === father_index }]"
        v-for="(item, index) in pages"
        :key="index"
        @click="handleNavClick(index)"
      >
        <uni-icons 
          :type="item.icon" 
          size="20" 
          :color="index === father_index ? '#007AFF' : '#666'"
        ></uni-icons>
        <text class="label">{{ item.text }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'

const props = defineProps({
  father_index: {
    type: Number,
    default: 0
  }
})

const pages = ref([
  { text: '首页', url: '/pages/index/index', icon: 'home' },
  { text: '发布', url: '/pages/PascalCase/PascalCase', icon: 'plusempty' },
  { text: '我', url: '/pages/User/User', icon: 'person' }
])

function handleNavClick(index) {
  uni.navigateTo({
    url: pages.value[index].url
  })
}
</script>

<style lang="scss">
/* 重要：移除 position: fixed */
.nav-bar {
  background-color: #ffffff;
  width: 100%;
  box-shadow: 0 -1px 5px rgba(0, 0, 0, 0.1);
  height: 100rpx; /* 确保有高度 */
}

.nav-bac {
  display: flex;
  width: 100%;
  padding: 8rpx 0;
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10rpx 0;
  font-size: 24rpx;
  color: #666;
  transition: color 0.2s ease;
}

.nav-item.active {
  color: #007AFF;
}

.label {
  font-size: 24rpx;
  margin-top: 4rpx;
}
</style>