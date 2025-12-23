<template>
	<view class="page-container">
		<scroll-view scroll-y="true" class="content">
			<OtherInformation :OtherInfo="OtherInfo"></OtherInformation>

			<view class="user-works" v-for="(item,index) in workInfo" :key="item.id">
				<Otherwork :workInfo="item"></Otherwork>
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
	} from "vue";
	import {
		onLoad // 👈 从 uni-app 导入
	} from '@dcloudio/uni-app'; // 👈 必须导入
	import {
		useUserDataStore
	} from "../../stores/userData";
	const store = useUserDataStore()
	const token = computed(() => store.token)

	// const OtherInfo = ref({
	// 	nickname: "张三",
	// 	gender: 0,
	// 	intro: "hello",
	// 	avatarUrl: "static/avatar.jpg",
	// 	bgImageUrl: "https://ruangong111.oss-cn-shenzhen.aliyuncs.com/%E5%9B%BE%E7%89%87/background.jpg",
	// 	likeCount: 200,
	// 	followCount: 22,
	// 	fanCount: 100,
	// 	isfollow: true
	// })

	// const workInfo = ref([{
	// 	id: 1213,
	// 	content: "hello",
	// 	tags: [{
	// 		id: 12,
	// 		name: "test"
	// 	}, {
	// 		id: 20,
	// 		name: "sss"
	// 	}],
	// 	resources: [{
	// 		url: "https://ruangong111.oss-cn-shenzhen.aliyuncs.com/works/1001/010848e6/1766156980750_lxyitd.png",
	// 		type: 1,
	// 		sort: 1,
	// 	}, {
	// 		url: "https://ruangong111.oss-cn-shenzhen.aliyuncs.com/works/1001/0edd8668/1766028035357_44hyel.png",
	// 		type: 1,
	// 		sort: 2,
	// 	}, {
	// 		url: "https://ruangong111.oss-cn-shenzhen.aliyuncs.com/works/1001/0edd8668/1766028035357_44hyel.png",
	// 		type: 1,
	// 		sort: 3,
	// 	}, {
	// 		url: "https://ruangong111.oss-cn-shenzhen.aliyuncs.com/works/1001/0edd8668/1766028035357_44hyel.png",
	// 		type: 1,
	// 		sort: 4,
	// 	}],
	// 	publish_time: "2222",
	// 	like_count: 200,
	// 	comment_count: 200,
	// 	collect_count: 100
	// }])
	const OtherInfo = ref({})
	const workInfo = ref([])
	const userId = ref('')
	onLoad((e) => {
		userId.value = decodeURIComponent(e.userId)
	})
	onMounted(async () => {
		try {

			OtherInfo.value = await getOtherInfo();
			console.log("他人主页个人信息接口数据")
			console.log(OtherInfo.value)
			workInfo.value = await getOtherWork()
			
		} catch (error) {
			console.error('获取作品列表失败:', error);
			workInfo.value = [];
		}
	})
	async function getOtherInfo() {
		try {
			const res = await uni.request({
				url: `${uni.$baseURL}/user/openinfo/${userId.value}`,
				// url: `http://localhost:8080/user/openinfo/${userId.value}`,
				method: "GET",
				header: {
					Authorization: token.value
				}
			})
			const r = res.data
			if (r.code == 200) {
				return r.data
			}
		} catch (e) {
			console.err(e)
		}
	}


	async function getOtherWork() {
		try {
			const res = await uni.request({
				url: `${uni.$baseURL}/visit/personalworks/${userId.value}`,
				// url: `http://localhost:8080/visit/personalworks/${userId.value}`,
				method: "GET",
				header: {
					Authorization: token.value
				}
			})
			const r = res.data
			// console.log("他人主页个人作品接口数据")
			// console.log(r)
			if (r.code == 200) {
				return r.data.list
			}
		} catch (e) {
			console.err(e)
		}
	}
</script>

<style scoped>
	.page-container {
		position: relative;
		width: 100%;
		height: 100vh;
		box-sizing: border-box;
		display: flex;
		flex-direction: column;
	}

	.nav-bar-fixed {
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		z-index: 1000;
		height: 100rpx;
		background-color: #fff;
		bottom: env(safe-area-inset-bottom);
	}

	.content {
		height: calc(100vh - 200rpx);
		overflow: hidden;

	}

	.user-works {
		margin-bottom: 20rpx;
	}
</style>