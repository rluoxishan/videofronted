<template>
	<view class="UserInformation">
		<view class="UserInformation_box">
			<view class="custom-navbar"></view>
			<view class="avatorinformation" :style="{
					backgroundImage: `url(${background_url})`,
					backgroundSize: 'cover',
					backgroundRepeat: 'no-repeat',
					backgroundPosition: 'center'
				  }">
				<uni-icons type="gear" size="30" color="#fff"
					style="position: absolute; top: 20rpx; right: 20rpx;"></uni-icons>
				<image class="avator" :src="avatar_url"></image>
				<text class="name">{{ name }}</text>
			</view>
			<view class="content_card">
				<view class="information">
					<view class="statistics">
						<view class="content_list" v-for="(item, index) in content_list" :key="index">
							<text class="num">{{ item.num }}</text>
							<text class="content">{{ item.content }}</text>
						</view>
					</view>
					<view class="personalSignature_box">
						<text class="personalSignature">{{personalSignature}}</text>
					</view>
				</view>
				<view class="buto">
					<button class="changeinformation" type="default" @click="Onclick">编辑主页</button>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import { computed } from "vue"
	import { useUserDataStore } from "../../stores/userData"
	
	const store = useUserDataStore()
	
	
	const props = defineProps({
		userInfo: Object
	})
	
	const name = computed(() => props.userInfo.nickname)
	const personalSignature = computed(() => props.userInfo.intro)
	const avatar_url = computed(() => props.userInfo.avatarUrl)
	const background_url = computed(() => props.userInfo.bgImageUrl)
	const likeCount = computed(() => props.userInfo.likeCount)
	const followCount = computed(() => props.userInfo.followCount)
	const fanCount = computed(() => props.userInfo.fanCount)
	
	const content_list = computed(() => [{
			num: likeCount.value,
			content: "点赞"
		},
		{
			num: followCount.value,
			content: "关注"
		},
		{
			num: fanCount.value,
			content: "粉丝"
		}
	])
	
	
	function Onclick(){
		uni.navigateTo({
			url:"/pages/ChangeUserInformation/ChangeUserInformation"
		})
	}
</script>

<style lang="scss">
	/* 主容器样式 */
	.UserInformation {
		width: 100%;
		height: 660rpx;
		// border: 1rpx solid brown;
	}
	
	.UserInformation_box {
		width: 100%;
		height: 100%;
		background: white;
		flex-direction: column;
	}
	.custom-navbar{
		height: 160rpx;
		background: #F8F8F8;
	}
	/* 头像信息区域 */
	.avatorinformation {
		width: 100%;
		height: 300rpx;
		position: relative;
		display: flex;
		align-items: center;
	}
	
	.avator {
		width: 150rpx;
		height: 150rpx;
		margin-left: 60rpx;
		margin-top: 30rpx;
		margin-right: 40rpx;
		border-radius: 50%;
		background-color: #FFFFFF;
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
	}
	
	.name {
		color: black;
		margin-top: 50rpx;
		font-size: 40rpx;
	}
	
	/* 内容卡片区域 */
	.content_card {
		height: 200rpx;
		display: flex;
		// border:1rpx solid red;
	}
	
	.information {
		width: 50%;
	}
	
	.buto {
		width: 50%;
		height: 100%;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	
	.changeinformation {
		width: 50%;
		height: 40%;
		margin-right: 20rpx;
		background: #F0F0F0;
		font-size: 26rpx;
		display: flex;
		align-items: center;
		justify-content: center;
	}
	
	/* 统计区域 */
	.statistics {
		width: 100%;
		height: 100rpx;
		display: flex;
		justify-content: space-around;
		box-sizing: border-box;
	}
	
	.content_list {
		flex: 1;
		height: 100rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		text-align: center;
	}
	
	.num {
		width: 100%;
		text-align: center;
		line-height: 40rpx;
		font-size: 32rpx;
	}
	
	.content {
		width: 100%;
		text-align: center;
		line-height: 40rpx;
		font-size: 28rpx;
	}
	
	/* 个性签名区域 */
	.personalSignature_box {
		width: 100%;
		height: 50%;
		padding-left:30rpx;
	}
</style>