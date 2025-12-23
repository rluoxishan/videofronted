<template>
	<view class="container">
		<view class="header">
			<text class="title">微信小程序用户数据存储验证</text>
		</view>

		<view class="content">
			<view class="message-box">
				<text class="message">你好</text>
			</view>

			<view class="button-group">
				<button class="save-button" @click="saveMessage">
					保存到用户数据目录（永久存储）
				</button>
			</view>

			<view class="result-box" v-if="resultMessage">
				<text class="result-text">{{ resultMessage }}</text>
			</view>

			<view class="hint">
				<text class="hint-text">点击按钮将"你好"保存到微信小程序用户数据目录（非临时文件）</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { ref } from 'vue'

const resultMessage = ref('')

const saveMessage = async () => {
  try {
    // ✅ 用户数据目录（微信小程序永久存储路径）
    const path = `${uni.env.USER_DATA_PATH}/hello.txt`
    console.log('✅ 用户数据路径:', path)

    // ✅ 获取文件系统管理器
    const fs = uni.getFileSystemManager()
    
    // ✅ 写入文件（使用Promise封装）
    await new Promise((resolve, reject) => {
      fs.writeFile({
        filePath: path,
        data: '你好',
        encoding: 'utf8',
        success: resolve,
        fail: reject
      })
    })

    // ✅ 读取验证（使用uni的API）
    const content = await new Promise((resolve, reject) => {
      fs.readFile({
        filePath: path,
        encoding: 'utf8',
        success: (res) => resolve(res.data),
        fail: reject
      })
    })

    // ✅ 验证结果
    if (content === '你好') {
      resultMessage.value = '✅ 验证成功！文件已永久保存到用户数据目录'
      console.log('✅ 文件内容验证:', content)
      uni.showToast({
        title: '✅ 保存成功！文件永久存储',
        icon: 'success'
      })
    } else {
      resultMessage.value = `⚠️ 验证失败！内容: "${content}"`
      console.error('❌ 内容不匹配:', content)
      uni.showToast({
        title: '⚠️ 验证失败',
        icon: 'none'
      })
    }
    
  } catch (e) {
    console.error('❌ 操作失败:', e)
    resultMessage.value = `❌ 错误: ${e.errMsg || e.message}`
    uni.showToast({
      title: '❌ 保存失败',
      icon: 'none'
    })
  }
}
</script>

<style>
/* 样式保持不变 */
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

.message-box {
	background: #e3f2fd;
	border-radius: 12rpx;
	padding: 24rpx;
	margin-bottom: 30rpx;
	text-align: center;
}

.message {
	font-size: 32rpx;
	color: #1a237e;
}

.button-group {
	margin: 20rpx 0;
}

.save-button {
	background-color: #4285f4;
	color: white;
	border-radius: 12rpx;
	font-size: 30rpx;
	padding: 16rpx 0;
	width: 100%;
}

.result-box {
	text-align: center;
	margin-top: 20rpx;
	padding: 16rpx;
	background: #e8f5e9;
	border-radius: 10rpx;
}

.result-text {
	font-size: 28rpx;
	color: #388e3c;
	font-weight: bold;
}

.hint {
	text-align: center;
	color: #666;
	font-size: 26rpx;
	margin-top: 20rpx;
}
</style>