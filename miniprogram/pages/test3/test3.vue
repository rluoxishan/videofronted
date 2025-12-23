<template>
	<view class="container">
		<view class="header">
			<text class="title">读取本地文件内容</text>
		</view>

		<view class="content">
			<view class="file-content-box">
				<text class="file-title">文件内容：</text>
				<text class="file-content" v-if="fileContent">{{ fileContent }}</text>
				<text class="file-content" v-else>尚未读取文件或文件不存在</text>
			</view>

			<view class="button-group">
				<button class="read-button" @click="readFile">
					点击读取文件（hello.txt）
				</button>
			</view>

			<view class="hint">
				<text class="hint-text">文件路径：{{ filePath }}</text>
				<text class="hint-text error-text" v-if="error">⚠️ 错误: {{ error }}</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref, onMounted } from 'vue'

const fileContent = ref('')
const filePath = ref('')
const error = ref('')

const readFile = async () => {
  try {
    // ✅ 路径与保存页面完全一致
    const path = `${uni.env.USER_DATA_PATH}/hello.txt`
    filePath.value = path
    console.log('📂 读取文件路径:', path)
    
    const fs = uni.getFileSystemManager()
    
    // ✅ 正确使用Promise封装读取操作
    const data = await new Promise((resolve, reject) => {
      fs.readFile({
        filePath: path,
        encoding: 'utf8',
        success: (res) => resolve(res.data),
        fail: (err) => reject(err)
      })
    })
    
    console.log('✅ 读取到的文件内容:', data)
    fileContent.value = data
    error.value = ''
    
    uni.showToast({ 
      title: '✅ 读取成功', 
      icon: 'success',
      duration: 2000
    })
    
  } catch (e) {
    console.error('❌ 读取失败:', e)
    error.value = e.errMsg || e.message || '未知错误'
    fileContent.value = ''
    
    // 如果是文件不存在错误，给出友好提示
    if (e.errMsg && e.errMsg.includes('no such file')) {
      error.value = '文件不存在，请先使用保存页面创建文件'
    }
    
    uni.showToast({ 
      title: '❌ 读取失败', 
      icon: 'none',
      duration: 3000
    })
  }
}

onMounted(() => {
  // 页面加载时自动读取
  readFile()
})
</script>

<style>
.container {
	padding: 30rpx;
	background-color: #f8f9fa;
	min-height: 100vh;
}

.header {
	text-align: center;
	margin-bottom: 40rpx;
}

.title {
	font-size: 40rpx;
	font-weight: bold;
	color: #4285f4;
}

.content {
	background: white;
	border-radius: 16rpx;
	padding: 40rpx;
	box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.08);
}

.file-content-box {
	background: #e8f5e9;
	border-radius: 12rpx;
	padding: 24rpx;
	margin-bottom: 30rpx;
	text-align: center;
	min-height: 120rpx;
	display: flex;
	flex-direction: column;
	justify-content: center;
}

.file-title {
	font-weight: bold;
	color: #388e3c;
	margin-bottom: 10rpx;
	display: block;
}

.file-content {
	font-size: 32rpx;
	color: #1b5e20;
	font-weight: bold;
	word-break: break-all;
}

.button-group {
	margin: 20rpx 0;
}

.read-button {
	background-color: #388e3c;
	color: white;
	border-radius: 12rpx;
	font-size: 30rpx;
	padding: 16rpx 0;
	width: 100%;
}

.read-button:hover {
	background-color: #2e7d32;
}

.hint {
	text-align: center;
	color: #666;
	font-size: 24rpx;
	margin-top: 20rpx;
	line-height: 1.6;
}

.hint-text {
	display: block;
	margin-bottom: 10rpx;
}

.error-text {
	color: #f44336;
	background-color: #ffebee;
	padding: 10rpx;
	border-radius: 8rpx;
	margin-top: 10rpx;
}
</style>