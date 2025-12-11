<template>
	<view class="nav-bar">
		<view class="teb-item" @click="home">
			<navigator url="">
			<uni-icons type="home" size="30"></uni-icons>
			<view class="">
				首页
			</view>
			</navigator>
		</view>
		
		<view class="plux-box">
			<navigator url="">
			<image src="/static/微信截图_20251211103900.png"class="plux-btn"></image>
			</navigator>
		</view>
		
		<view class="teb-item">
			<navigator url="">
			<uni-icons type="person" size="30"></uni-icons>
			<view class="">
				我的
			</view>
			</navigator>

			
		</view>
		
	</view>
</template>

<script setup>

	

</script>

<style lang="scss">
	.nav-bar{
		height: 100rpx;
		background: white;
		display: flex;
		justify-content: space-around;
		align-items: center;
		.teb-item{
			
		}
		.plux-box{
			margin-top: -50rpx;
			.plux-btn{
				width: 90rpx;
				height: 90rpx;
				border-radius: 50%;
			}
		}
	}
</style>
