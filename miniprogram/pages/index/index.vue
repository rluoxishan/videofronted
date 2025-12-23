<template>
	<view class="page-container">
		<!-- 修正点：custom-navbar 移到最顶部 -->
		<view class="custom-navbar">
		</view>
		<view class="search-bar-fixed">
			<searchBar />
		</view>

		<!-- 修正点：content-container 高度和margin-top 更新 -->
		<view class="content-container" :class="{ 'scroll-disabled': isCommentBoxVisible }">
				<scroll-view scroll-y class="content-scroll" :refresher-enabled="true"
					:refresher-triggered="isRefreshing" @refresherrefresh="handleRefresh" @scrolltolower="loadMore">
					<view class="wordContent" v-for="(item, index) in list" :key="item.id">
						<postCard :workInfo="item" />
					</view>
					<!-- 没有更多作品提示 -->
					<view v-if="!hasMore && list.length > 0" class="no-more">
						<text>没有更多作品了</text>
					</view>
					<!-- 上拉加载中提示 -->
					<view v-if="loading && hasMore" class="loading">
						<text>加载中...</text>
					</view>
				</scroll-view>
		</view>
	</view>
	<view class="nav-bar-fixed">
		<navigationBar :father_index="0" />
	</view>
</template>

<script setup>
	import {
		ref,
		onMounted,
		onUnmounted
	} from "vue";
	import {
		useUserDataStore
	} from "../../stores/userData";

	const store = useUserDataStore();
	const token = store.token;

	const list = ref([]);
	const isCommentBoxVisible = ref(false);
	const loading = ref(false); // 上拉加载状态
	const hasMore = ref(true); // 是否还有更多
	const nextCursor = ref(null); // 分页游标
	const isRefreshing = ref(false); // 下拉刷新状态

	// 初始加载第一页
	onMounted(async () => {
		await fetchData(); // 统一加载函数

		// 监听全局评论框事件
		uni.$on('show-comment-box', () => {
			isCommentBoxVisible.value = true;
		});
		uni.$on('hide-comment-box', () => {
			isCommentBoxVisible.value = false;
		});
	});

	onUnmounted(() => {
		uni.$off('show-comment-box');
		uni.$off('hide-comment-box');
	});

	// 统一请求函数
	async function getwork(cursor = null) {
		try {
			console.log(cursor)
			const res = await uni.request({
				url: `${uni.$baseURL}/visit/recommend`,
				method: "GET",
				header: {
					Authorization: token
				},
				data: cursor ? {
					cursor
				} : {},
			});
			console.log("【调试】接口完整响应:", res.data);
			const data = res.data;
			if (data.code === 200) {
				return {
					list: data.data.list || [],
					nextCursor: data.data.nextCursor,
					hasMore: data.data.hasmore === 'true' // 注意：后端返回的是字符串 'true'/'false'
				};
			} else {
				console.error('接口返回错误:', data.msg);
				return {
					list: [],
					nextCursor: null,
					hasMore: false
				};
			}
		} catch (e) {
			console.error('网络请求失败:', e);
			return {
				list: [],
				nextCursor: null,
				hasMore: false
			};
		}
	}

	// 加载数据（用于初始加载或下拉刷新）
	async function fetchData() {
		const result = await getwork(nextCursor.value);
		list.value = result.list;
		nextCursor.value = result.nextCursor;

		hasMore.value = result.hasMore;
	}

	// 下拉刷新
	async function handleRefresh() {
		isRefreshing.value = true;
		await fetchData();
		setTimeout(() => {
			isRefreshing.value = false;
		}, 300); // 保证刷新动画有足够显示时间
	}

	// 上拉加载更多
	async function loadMore() {
		if (loading.value || !hasMore.value || isRefreshing.value) return;

		loading.value = true;
		try {
			const result = await getwork(nextCursor.value);
			list.value.push(...result.list);
			nextCursor.value = result.nextCursor;
			hasMore.value = result.hasMore;
		} catch (error) {
			console.error('加载更多失败:', error);
		} finally {
			loading.value = false;
		}
	}
</script>

<style scoped>
	.page-container {
		position: relative;
		width: 100%;
		height: 100vh;
		box-sizing: border-box;
	}

	/* 修正点：custom-navbar 保持在最顶部 */
	.custom-navbar {
		position: fixed;
		top: env(safe-area-inset-top);
		left: 0;
		right: 0;
		height: 180rpx;
		/* 与默认导航栏高度一致 */
		background: #F8F8F8;
		padding: 0 30rpx;
		z-index: 1000;
		box-sizing: border-box;
	}

	/* 修正点：search-bar-fixed 紧接在 custom-navbar 下方 */
	.search-bar-fixed {
		position: fixed;
		left: 0;
		right: 0;
		z-index: 1000;
		height: 100rpx;
		background-color: #fff;
		top: calc(env(safe-area-inset-top) + 180rpx);
		/* 300rpx = custom-navbar高度 */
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

	/* 修正点：content-container 高度和margin-top 更新 */
	.content-container {
		height: calc(100vh - 380rpx);
		/* 100rpx(custom) + 100rpx(search) + 160rpx(nav) */
		margin-top: 280rpx;
		/* 100rpx(custom) + 100rpx(search) */
	}

	.content-container.scroll-disabled {
		overflow: hidden !important;
	}

	.content-scroll {
		height: 100%;
	}
</style>