<template>
	<view class="searchUser">
		<view class="avatar_content">
			<image :src="avatar || '/static/default-avatar.png'" class="avatar" />
			<view class="name_content">
				<text class="nickname">{{nickname}}</text>
				<text class="fancount">粉丝数:{{fancount}}</text>
			</view>
		</view>
		<view class="but">
			<button @click="handleClick" :class="['follow', {'active': !isfollow}]">{{follow_content}}</button>
		</view>
	</view>
</template>

<script setup>
	import { computed, ref, onMounted, watch } from 'vue';
	import { useUserDataStore } from '../../stores/userData';
	
	const store = useUserDataStore();
	const token = computed(() => store.token);
	
	const props = defineProps({
		userInfo: {
			type: Object,
			required: true
		}
	});
	
	// 创建内部状态，避免直接修改props
	const userInfoState = ref({});
	
	// 初始化内部状态
	onMounted(() => {
		userInfoState.value = { ...props.userInfo };
		
	});
	
	// 监听props变化，更新内部状态
	watch(() => props.userInfo, (newVal) => {
		userInfoState.value = { ...newVal };
	}, { immediate: true });
	
	// 使用内部状态的计算属性
	const id = computed(() => userInfoState.value.id);
	const nickname = computed(() => userInfoState.value.nickname);
	const gender = computed(() => userInfoState.value.gender);
	const avatar = computed(() => userInfoState.value.avatar);
	const status = computed(() => userInfoState.value.status);
	const fancount = computed(() => userInfoState.value.fancount);
	const isfollow = computed(() => userInfoState.value.isfollow);
	const follow_content = computed(() => {
		return isfollow.value ? "已关注" : "关注";
	});
	
	async function handleClick() {
		const operation = !isfollow.value;
		try {
			const res = await uni.request({
				url: `${uni.$baseURL}/user/follow`,
				// url: "http://localhost:8080/user/follow",
				method: "POST",
				header: {
					Authorization: token.value
				},
				data: {
					target_user_id: id.value,
					operation: operation
				}
			});
			const r = res.data;
			console.log("关注");
			console.log(r);
			if (r.code == 200) {
				// 更新内部状态，而不是直接修改props
				userInfoState.value.fancount = r.data.follow_count;
				userInfoState.value.isfollow = r.data.is_followed;
				uni.showToast({
				  title: r.msg,
				  icon: 'success',
				});
			}
		} catch (e) {
			console.error(e);
		}
	}
</script>

<style lang="scss">
	.searchUser {
		width: 100%;
		height: 120rpx;
		background: white;
		display: flex;
	}

	.avatar_content {
		width: 50%;
		height: 100%;
		display: flex;
		align-items: center;
	}

	.avatar {
		width: 100rpx;
		height: 100rpx;
		margin-left: 20rpx;
		border-radius: 50%;
	}

	.name_content {
		display: flex;
		flex-direction: column;
	}

	.nickname {
		font-size: 38rpx;
		margin-left: 20rpx;
	}

	.fancount {
		font-size: 24rpx;
		margin-top: 5rpx;
		margin-left: 20rpx;
		color: #737373;
	}

	.but {
		width: 50%;
		height: 100%;
		display: flex;
		align-items: center;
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
		background: #E73030;
		color: white;
		border: 1rpx solid black;
	}
</style>