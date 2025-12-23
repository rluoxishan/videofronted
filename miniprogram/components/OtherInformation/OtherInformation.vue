<template>
	<view class="UserInformation">
		<view class="UserInformation_box">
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
					<button @click="handleClick" :class="['follow', {'active': !isfollow}]">{{follow_content}}</button>
				</view>
			</view>
		</view>
	</view>
</template>

<script setup>
	import { computed, ref, onMounted, watch } from "vue"
	import {
		useUserDataStore
	} from "../../stores/userData";
	const store = useUserDataStore()
	const token = computed(() => store.token)
	
	const props = defineProps({
		OtherInfo: Object
	})
	
	// 创建内部状态，避免直接修改props
	const otherInfoState = ref({});
	
	// 初始化内部状态
	onMounted(() => {
		otherInfoState.value = { ...props.OtherInfo };
	});
	
	// 监听props变化，更新内部状态
	watch(() => props.OtherInfo, (newVal) => {
		otherInfoState.value = { ...newVal };
	}, { immediate: true });
	
	// 使用内部状态的计算属性
	const id = computed(() => otherInfoState.value.id)
	const name = computed(() => otherInfoState.value.nickname)
	const personalSignature = computed(() => otherInfoState.value.intro)
	const avatar_url = computed(() => otherInfoState.value.avatarUrl)
	const background_url = computed(() => otherInfoState.value.bgImageUrl)
	
	const likeCount = computed(() => otherInfoState.value.likeCount)
	const followCount = computed(() => otherInfoState.value.followCount)
	const fanCount = computed(() => otherInfoState.value.fanCount)
	const isfollow = computed(() => otherInfoState.value.isfollow)
	const follow_content = computed(() => {
			return isfollow.value ? "已关注" : "关注"
		})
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
	
	async function handleClick() {
		const operation = !isfollow.value
		try {
			const res = await uni.request({
				url: `${uni.$baseURL}/user/follow`,
				method: "POST",
				header: {
					Authorization: token.value
				},
				data: {
					target_user_id: id.value,
					operation: operation
				}
			})
			const r = res.data
			console.log("关注")
			console.log(r);
			if (r.code == 200) {
				// 更新内部状态，而不是直接修改props
				otherInfoState.value.fanCount = r.data.follow_count
				otherInfoState.value.isfollow = r.data.is_followed
				uni.showToast({
				  title: r.msg,
				  icon: 'success',
				});
			}
		} catch (e) {
			console.error(e)
		}
	}
	
</script>

<style lang="scss">
	/* 主容器样式 */
	.UserInformation {
		width: 100%;
		height: 440rpx;
	}
	
	.UserInformation_box {
		width: 100%;
		height: 100%;
		background: white;
		flex-direction: column;
	}
	
	/* 头像信息区域 */
	.avatorinformation {
		width: 100%;
		height: 60%;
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
		color: #FFFFFF;
		margin-top: 50rpx;
		font-size: 40rpx;
	}
	
	/* 内容卡片区域 */
	.content_card {
		height: 40%;
		display: flex;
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
		//margin-bottom: 40rpx;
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
	.follow {
		margin-left: 160rpx;
		width: 180rpx;
		height: 60rpx;
		background: white;
		color: black;
		display: flex;
		justify-content: center;
		align-items: center;
	}
	
	.follow.active {
		// background: white;
		// color: black;
		background: #E73030;
		color: white;
		border: 1rpx solid black;
	}
</style>