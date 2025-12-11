<template>
	<view class="PascalCase">
		<view class="inputcard">
			<!-- 修正：使用 text-align 右对齐（微信小程序最佳实践） -->
			<view class="button-container">
				<button class="upbut-top-right">发表</button>
			</view>
			
			<uni-easyinput 
				class="input_content" 
				v-model="content" 
				type="textarea" 
				autoHeight  
				:inputBorder="false"
				placeholder="这一刻的想法......." 
				:placeholderStyle="placeholderStyleString"
				:input-style="{ 'letter-spacing': '6px' }"
			></uni-easyinput>
		
			<view class="Upimage">
				<uni-file-picker limit="9"  :image-styles="imageStyles" mode="grid">
					<view class="custom-upload-btn">
						<view class="plus-icon">+</view>
						<text class="btn-text">点击上传图片</text>
					</view>
				</uni-file-picker>
			</view>
		</view>
	</view>
</template>

<script setup>	
import {ref} from "vue"

const content = ref('')
const imageStyles = ref({
	width: 140,
	height: 140,
	border: {
		color: 'black',
		width: 1,
		style: 'solid',
		radius: '8px'
	},
	background: '#f5f5f5'
})

const placeholderStyleString = ref('color: #999; font-size: 32rpx; line-height: 1.5')
</script>

<style>
.PascalCase{
	width: 100%;
	background: #FFFFFF;
}

.inputcard {
	margin: 0rpx 40rpx;
	padding: 20rpx 0rpx;
}

/* 修复：微信小程序最佳实践 - 使用 text-align */
.button-container {
	width: 100%; /* 必须设置宽度 */
	text-align: right; /* 关键：让按钮右对齐 */
}

.upbut-top-right {
	width: 120rpx;
	height: 60rpx;
	background: #04AE34;
	color: white;
	border: none;
	border-radius: 8rpx;
	font-size: 24rpx;
	display: inline-block;
}

.input_content {
	width: 100%;
	border: 1rpx solid #eee;
	border-radius: 8rpx;
}

.custom-upload-btn {
	width: 100%;
	height: 100%;
	border-radius: 8rpx;
	display: flex;
	flex-direction: column;
	align-items: center;
	justify-content: center;
	border: 2rpx dashed #ccc;
}

.plus-icon {
	font-size: 50rpx;
	color: #999;
	margin-bottom: 10rpx;
}

.btn-text {
	font-size: 24rpx;
	color: #666;
}
</style>