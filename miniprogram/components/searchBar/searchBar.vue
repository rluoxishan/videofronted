<template>
	<view class="Bar">
		<uni-search-bar 
			v-model="searchValue" 
			@confirm="search"
			placeholder="搜索作品/用户"
			@focus="showHistory = true"
			@blur="hideHistory"
		/>
		
		<!-- 历史记录列表 -->
		<view v-if="showHistory && historyList.length > 0" class="history-list">
			<view class="history-title">历史搜索</view>
			<view class="history-item" 
				v-for="(item, index) in historyList" 
				:key="index"
				@click="selectHistory(item)"
			>
				{{ item }}
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, onMounted, watch } from 'vue'

// 历史记录缓存键
const HISTORY_KEY = 'search_history'
const MAX_HISTORY = 10

// 修正1: 从props接收searchValue（关键修改）
const props = defineProps({
  searchValue: {
    type: String,
    default: ''
  }
})

// 修正2: 使用props初始化searchValue（关键修改）
const searchValue = ref(props.searchValue) // 重点：从props初始化

// 显示历史记录
const showHistory = ref(false)
// 历史记录列表
const historyList = ref([])

// 初始化历史记录
const initHistory = () => {
  const history = uni.getStorageSync(HISTORY_KEY) || []
  historyList.value = history.slice(0, MAX_HISTORY)
}

// 保存历史记录
const saveHistory = (keyword) => {
  if (!keyword) return
  
  const history = uni.getStorageSync(HISTORY_KEY) || []
  const filtered = history.filter(item => item !== keyword)
  const newHistory = [keyword, ...filtered].slice(0, MAX_HISTORY)
  uni.setStorageSync(HISTORY_KEY, newHistory)
  historyList.value = newHistory
}

// 搜索处理
const search = (e) => {
  const keyword = e.value.trim()
  if (keyword) {
    saveHistory(keyword)
    const encodedKeyword = encodeURIComponent(keyword)
    uni.navigateTo({
      url: `/pages/SearchIndex/SearchIndex?searchValue=${encodedKeyword}`
    })
  }
}

// 选择历史记录
const selectHistory = (keyword) => {
  searchValue.value = keyword
  search({ value: keyword })
}

// 页面加载时初始化
onMounted(() => {
  initHistory()
})

// 隐藏历史记录
const hideHistory = () => {
  setTimeout(() => {
    showHistory.value = false
  }, 200)
}

// 修正3: 监听props变化保持同步（关键优化）
watch(() => props.searchValue, (newVal) => {
  searchValue.value = newVal
})
</script>

<style lang="scss">
.Bar {
	background: white;
	height: 100rpx;
	box-sizing: border-box;
}

.history-list {
	position: absolute;
	top: 100rpx;
	left: 0;
	right: 0;
	background: white;
	border-radius: 10rpx;
	box-shadow: 0 2rpx 10rpx rgba(0, 0, 0, 0.1);
	z-index: 100;
	padding: 10rpx 20rpx;
	max-height: 600rpx;
	overflow-y: auto;
	
	.history-title {
		font-size: 24rpx;
		color: #999;
		padding: 10rpx 0;
	}
	
	.history-item {
		padding: 15rpx 0;
		font-size: 28rpx;
		border-bottom: 1rpx solid #eee;
		color: #333;
	}
}
</style>