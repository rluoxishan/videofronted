<template>

	<view class="page-container">
		<scroll-view scroll-y class="content" @scroll="handleScroll">
			<view class="custom-navbar"></view>
			<UserInformation :userInfo="userInfo" />

			<view class="sticky-text" :class="{ 'fixed': isSticky }">
				<!-- 直接集成导航栏代码 -->
				<view class="nav-bar">
					<view class="nav-bac">
						<view :class="['nav-item', { 'active': index === current_navigation_index }]"
							v-for="(item, index) in navigation_pages" :key="index"
							@click="handleNavigationClick(index)">
							<text class="label">{{ item.text }}</text>
						</view>
					</view>
				</view>
			</view>

			<view v-for="(item, index) in workInfo" :key="item.id" class="work-item">
				<feedCard v-if="current_navigation_index === 0" :workInfo="item" />
				<likeCard v-else :workInfo="item" :type="type" />
			</view>
		</scroll-view>

		<view class="nav-bar-fixed">
			<navigationBar :father_index="2" />
		</view>
	</view>
</template>

<script setup>
	import {
		computed,
		ref,
		onMounted
	} from 'vue'
	import {
		useUserDataStore
	} from '../../stores/userData'
	const store = useUserDataStore()
	const token = computed(() => store.token)
	const isSticky = ref(false)
	const STICKY_THRESHOLD = 500 // UserInformation高度 + 44rpx状态栏

	// 导航栏相关状态
	const current_navigation_index = ref(0);
	const navigation_pages = ref([{
			text: '内容'
		},
		{
			text: '收藏'
		},
		{
			text: '喜欢'
		}
	])
	const userInfo = ref({})

	const workInfo = ref([{}])
	const handleScroll = (e) => {
		const scrollTop = e.detail.scrollTop
		isSticky.value = scrollTop >= STICKY_THRESHOLD
	}
	const type = ref('')
	async function handleNavigationClick(index) {
		current_navigation_index.value = index
		if (index == 0) {
			const workData = await getWorkInformation()
			workInfo.value = workData
		} else if (index == 1) {
			const workData = await getRelatedWork('like')
			workInfo.value = workData
			type.value = 'like'
		} else if (index == 2) {
			const workData = await getRelatedWork('collect')
			workInfo.value = workData
			type.value = 'collect'
		}
	}



	onMounted(async () => {
		try {
			const data = await getUserInformation()
			userInfo.value = data
			store.setavatarUrl(data.avatarUrl)
			store.setname(data.nickname)
			console.log("用户信息")
			console.log(userInfo.value)
			const workData = await getWorkInformation()
			workInfo.value = workData
		} catch (error) {
			console.error('获取用户信息失败:', error)
			// 确保 workInfo 有默认值
			workInfo.value = []
		}
	})

	async function getUserInformation() {
		try {
			const res = await uni.request({
				url: `${uni.$baseURL}/user/openinfo`,
				// url: "http://localhost:8080/user/openinfo",
				method: "GET",
				header: {
					Authorization: token.value
				}
			})
			const r = res.data
			console.log(r);
			if (r.code == 200) {
				return r.data
			} else {
				throw new Error(`API 错误: ${res.data.message || '未知错误'} (Code: ${res.data.code})`)
			}
		} catch (error) {}
	}


	async function getRelatedWork(type) {
		try {
			const res = await uni.request({
				url: `${uni.$baseURL}/user/works/related`,
				method: 'POST',
				header: {
					Authorization: token.value
				},
				data: {
					type: type
				}
			})
			const r = res.data
			console.log(type)
			console.log(r)
			if (r.code == 200) {
				return r.data.list
			}
		} catch (e) {
			console.error(e)
		}
	}

	async function getWorkInformation() {
		try {
			const res = await uni.request({
				url: `${uni.$baseURL}/visit/personalworks`,
				// url: "http://localhost:8080/visit/personalworks",
				method: "GET",
				header: {
					Authorization: token.value
				}
			})
			const r = res.data
			console.log("作品信息")
			console.log(r.data)
			if (r.code == 200) {
				return r.data.list
			} else {
				throw new Error(`API 错误: ${res.data.message || '未知错误'} (Code: ${res.data.code})`)
			}
		} catch (error) {
			throw error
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

	.nav-bar-fixed {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		z-index: 100;
		height: 160rpx;
		background-color: #fff;
	}

	.content {
		/* 原为 0 */
		height: calc(100vh - 100rpx);
		overflow: hidden;
	}

	.sticky-text {
		width: 100%;
		height: 80rpx;
		background-color: #fff;
		position: relative;
		z-index: 100;
		/* margin-top: 200rpx; */
		transition: top 0.3s;
	}

	.sticky-text.fixed {
		position: fixed;
		/* 原为 0rpx */
		left: 0;
		right: 0;
		top:180rpx;
		z-index: 100;
		background-color: #fff;
		padding-top: 0;
	}

	.user-works {
		height: auto;
		background: #f0f0f0;
	}

	/* 导航栏样式 */
	.nav-bar {
		background-color: #ffffff;
		width: 100%;
		box-shadow: 0 -1px 5px rgba(0, 0, 0, 0.1);
		height: 80rpx;
		/* 确保有高度 */
	}

	.nav-bac {
		display: flex;
		width: 100%;
	}

	.nav-item {
		flex: 1;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
		font-size: 24rpx;
		color: #999;
		/* 未选中状态 - 灰色 */
		transition: color 0.2s ease;
	}

	.nav-item.active {
		color: #000;
		/* 选中状态 - 黑色 */
	}

	.label {
		font-size: 40rpx;
		margin-top: 6rpx;
	}
</style>