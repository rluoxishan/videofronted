<template>
	<view class="page-container">
		<!-- 与默认导航栏完全一致的自定义导航栏（返回图标下移5rpx） -->
		<view class="custom-navbar" @click="goHome">
			<uni-icons type="left" size="30" color="black" style="margin-top: 80rpx;"></uni-icons>
		</view>

		<!-- 搜索栏：固定在顶部（在自定义导航栏下方） -->
		<view class="search-bar-fixed">
			<searchBar :searchValue="searchValue" />
			<view class="searchType-container">
				<view :class="['type',{'active': item.id === current_index}]" v-for="(item,index) in searchType"
					:key="item.id" @click="handleClick(item.id)">
					{{item.name}}
				</view>
			</view>
		</view>

		<!-- 内容区域：自动占据中间空间 -->
		<view class="content-container" :class="{ 'scroll-disabled': isCommentBoxVisible }">
			<scroll-view scroll-y class="content-scroll">
				<view v-if="current_index === 0">
					<view class="wordContent" v-for="(item, index) in list" :key="item.id">
						<postCard :workInfo="item"></postCard>
					</view>
				</view>
				<view v-if="current_index === 1">
					<view class="userContent" v-for="(item, index) in list" :key="item.id">
						<searchUser :userInfo="item">
						</searchUser>
					</view>
				</view>
			</scroll-view>
		</view>

		<!-- 导航栏：固定在底部 -->
		<view class="nav-bar-fixed">
			<navigationBar :father_index="0" />
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		onMounted
	} from "vue";
	import {
		onLoad
	} from "@dcloudio/uni-app"

	const searchValue = ref('');
	const isCommentBoxVisible = ref(false);

	const searchType = ref([{
			id: 0,
			name: "作品"
		},
		{
			id: 1,
			name: "用户"
		}
	])

	onLoad((e) => {
		const keyword = e.searchValue ? decodeURIComponent(e.searchValue) : ''
		searchValue.value = keyword
		console.log("搜索关键词:", searchValue.value)
	})

	const current_index = ref(0)
	const list = ref([])

	onMounted(async () => {
		try {
			list.value = await GetWork(0);
		} catch (error) {
			console.error('获取作品列表失败:', error);
			list.value = [];
		}
		uni.$on('show-comment-box', () => {
			isCommentBoxVisible.value = true;
		});
		
		uni.$on('hide-comment-box', () => {
			isCommentBoxVisible.value = false;
		});
	})

	async function GetWork(id) {
		const st = id === 0 ? "work" : "user";
		try {
			const res = await uni.request({
				url: `${uni.$baseURL}/search`,
				method: "POST",
				data: {
					searchType: st,
					keyword: searchValue.value
				}
			})
			const r = res.data
			if (r.code == 200) {
				return r.data.list
			}
		} catch (err) {
			console.error(err)
		}
	}



	async function handleClick(e) {
		current_index.value = e;
		list.value = await GetWork(current_index.value);
	}

	// 返回首页方法
	const goHome = () => {
		uni.reLaunch({
			url: '/pages/index/index'
		})
	}
</script>

<style>
	.page-container {
		position: relative;
		width: 100%;
		height: 100vh;
		box-sizing: border-box;
	}

	/* 与默认导航栏完全一致的自定义导航栏（返回图标下移5rpx） */
	.custom-navbar {
		position: fixed;
		top: env(safe-area-inset-top);
		left: 0;
		right: 0;
		height: 200rpx; /* 与默认导航栏高度一致 */
		background: #F8F8F8; /* 默认导航栏背景色 */
		display: flex;
		align-items: center; /* 图标垂直居中 */
		padding: 0 30rpx; /* 左右内边距30rpx */
		z-index: 1000;
		box-sizing: border-box;
	}

	/* 搜索栏：在自定义导航栏下方 */
	.search-bar-fixed {
		position: fixed;
		top: calc(env(safe-area-inset-top) + 44px);
		margin-top: 100rpx;
		left: 0;
		right: 0;
		z-index: 1000;
		height: 100rpx;
		background-color: #fff;
	}

	.searchType-container {
		display: flex;
		flex-direction: row;
		margin-top: -1rpx;
		justify-content: space-around;
		align-items: center;
		padding: 0 20rpx;
		height: 100rpx;
		background: #fff;
	}

	.type {
		width: 160rpx;
		height: 60rpx;
		font-size: 28rpx;
		color: black;
		padding: 5rpx 10rpx;
		border-radius: 20rpx;
		background: #F0F0F0;
		display: flex;
		justify-content: center;
		align-items: center;
	}

	.type.active {
		color: #fff;
		background: #07C160;
	}

	.nav-bar-fixed {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		z-index: 100;
		height: 160rpx;
		background-color: #fff;
	}

	.content-container {
		height: calc(100vh - 44px - 100rpx - 160rpx);
		margin-top: 144px;
	}

	.content-container.scroll-disabled {
		overflow: hidden !important;
	}

	.content-scroll {
		height: 100%;
	}
</style>