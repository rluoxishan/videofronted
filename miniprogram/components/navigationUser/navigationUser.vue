
<template>
  <view class="nav-bar">
    <view class="nav-bac">
      <view
        :class="['nav-item', { 'active': index === current_index }]"
        v-for="(item, index) in pages"
        :key="index"
        @click="handleNavClick(index)"
      >
        <text class="label">{{ item.text }}</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'


const current_index = ref(0);
const pages = ref([
  { text: '内容', url: '/pages/index/index' },
  { text: '收藏', url: '/pages/PascalCase/PascalCase' },
  { text: '喜欢', url: '/pages/User/User' }
])

function handleNavClick(index) {
	current_index.value=index
	if(index==0){
		
	}else if(index==1){
		
	}else if(index==2){
		
	}
}
</script>

<style lang="scss">
/* 重要：移除 position: fixed */
.nav-bar {
  background-color: #ffffff;
  width: 100%;
  box-shadow: 0 -1px 5px rgba(0, 0, 0, 0.1);
  height: 80rpx; /* 确保有高度 */
}

.nav-bac {
  display: flex;
  width: 100%;
}

.nav-item {
  flex: 1;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  font-size: 24rpx;
  color: #666;
  transition: color 0.2s ease;
}

.nav-item.active {
  color: black;
}

.label {
  font-size: 40rpx;
  margin-top: 6rpx;
}
</style>