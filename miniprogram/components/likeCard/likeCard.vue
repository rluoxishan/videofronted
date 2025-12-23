<template>
	<view class="feed-card">
		<view class="row-layout">
			<!-- 左侧：头像 + 姓名 -->
			<view class="left-col" @click="handleClick(0)">
				<image :src="publisher.avatar" mode="aspectFill" class="avatar" />
				<text class="username">{{ publisher.name }}</text>
			</view>

			<!-- 中间：媒体（仅当有图或视频时显示） -->
			<view v-if="hasMedia" class="media-col">
				<view v-if="isVideo" class="media-container">
					<video :src="videoUrl" class="media-video" controls />
				</view>
				<view v-else-if="validImages.length > 0" class="media-container">
					<!-- 单图 -->
					<image v-if="validImages.length === 1" :src="validImages[0]" mode="aspectFill"
						class="single-image" />
					<!-- 四宫格（2x2 正方形） -->
					<view v-else-if="validImages.length <= 4" class="grid-4">
						<image v-for="(img, index) in validImages" :key="index" :src="img" mode="aspectFill"
							class="grid-item" />
					</view>
					<!-- 5-6张图片：2x3网格，每张图片为正方形 -->
					<view v-else-if="validImages.length <= 6" class="grid-6">
						<image v-for="(img, index) in validImages" :key="index" :src="img" mode="aspectFill"
							class="grid-item" />
					</view>
					<!-- 7张以上图片：3列网格 -->
					<view v-else class="grid-auto">
						<image v-for="(img, index) in validImages" :key="index" :src="img" mode="aspectFill"
							class="grid-item" />
					</view>
				</view>
			</view>

			<!-- 右侧：文字内容 + 标签 -->
			<view @click="handleClick(1)" class="right-col">
				<text class="content-text">{{ truncatedContent }}</text>
				<!-- 标签放在这里 -->
				<text v-if="tagString" class="tags">{{ tagString }}</text>
			</view>
		</view>
	</view>
</template>

<script setup>
	import {
		computed,
		onMounted
	} from 'vue';

	const props = defineProps({
		workInfo: Object,
		type: String
	})

	import {
		useUserDataStore
	} from '../../stores/userData'
	const store = useUserDataStore()


	const inf = computed(() => ({
		...props.workInfo,
		index: 1
	}))

	// function handleOnclik(num) {
	// 	if(num==0){

	// 	}
	// 	else if(num==1){
	// 		const workInfoStr = inf.value;
	// 		const storageKey = `workInfo_${Date.now()}_${props.workInfo.id}`;
	// 		uni.setStorageSync(storageKey, workInfoStr);
	// 		uni.navigateTo({
	// 			url: `/pages/UserWork/UserWork?storageKey=${storageKey}`
	// 		});
	// 	}

	// }
	const isLiked = ref(false)
	const isCollected = ref(false)

	function handleClick(num) {
		if (num == 0) {
			const Id = encodeURIComponent(userId.value)
			uni.navigateTo({
				url: `/pages/OtherIndex/OtherIndex?userId=${Id}`
			});
		} else if (num == 1) {
			const workInfoStr = inf.value;
				
			if(props.type=='like'){
				isLiked.value=true
			}else if(props.type='collect'){
				isCollected.validImages=true
			}
			store.setCurrentIscollected(isCollected.validImages);
			store.setCurrentIsliked(isLiked.value);
			const storageKey = `workInfo_${Date.now()}_${props.workInfo.id}`;
			uni.setStorageSync(storageKey, workInfoStr);
			uni.navigateTo({
				url: `/pages/UserWork/UserWork?storageKey=${storageKey}`
			});
		}
	}


	const id = computed(() => props.workInfo?.id || '')
	const content = computed(() => props.workInfo?.content || '')
	const tags = computed(() => props.workInfo?.tags || [])
	const resources = computed(() => props.workInfo?.resources || [])
	const publish_time = computed(() => props.workInfo?.publish_time || '')
	const status = computed(() => props.workInfo?.status || 0)
	const like_count = computed(() => props.workInfo?.like_count || 0)
	const comment_count = computed(() => props.workInfo?.comment_count || 0)
	const collect_count = computed(() => props.workInfo?.collect_count || 0)
	const view_count = computed(() => props.workInfo?.view_count || 0)
	const publisher = computed(() => props.workInfo?.publisher || {})
	const userId = computed(() => publisher.value?.id);



	// 标签字符串 - 修复这里的安全检查
	const tagString = computed(() => {
		if (!tags.value || !Array.isArray(tags.value) || tags.value.length === 0) {
			return '';
		}

		// 确保每个标签都有 name 属性
		const tagNames = tags.value
			.filter(tag => tag && tag.name)
			.map(tag => tag.name);

		if (tagNames.length === 0) return '';

		return '#' + tagNames.join(' #');
	});

	// 是否有媒体
	const hasMedia = computed(() => resources.value && resources.value.length > 0);

	// 是否是视频（假设 type 为 1 表示视频，0 表示图片）
	const isVideo = computed(() => {
		return resources.value &&
			resources.value.length === 1 &&
			resources.value[0]?.type === 0;
	});

	// 视频URL
	const videoUrl = computed(() => {
		if (resources.value && resources.value[0] && isVideo.value) {
			return resources.value[0].url;
		}
		return '';
	});

	// 有效的图片列表
	const validImages = computed(() => {
		if (!resources.value || resources.value.length === 0) return [];

		return resources.value
			.filter(item => item && item.type === 1) // type: 1 表示图片
			.map(item => item.url)
			.filter(url => url); // 确保URL存在
	});



	// 截断文字
	const MAX_LENGTH = 40;
	const truncatedContent = computed(() => {
		const text = content.value || '';
		if (text.length <= MAX_LENGTH) return text;
		return text.slice(0, MAX_LENGTH) + '...';
	});

	// // 调试：检查数据是否正确接收
	// const debugInfo = computed(() => {
	// 	return {
	// 		hasWorkInfo: !!props.workInfo,
	// 		tags: tags.value,
	// 		tagString: tagString.value,
	// 		resources: resources.value,
	// 		hasMedia: hasMedia.value
	// 	};
	// });
</script>

<style scoped lang="scss">
	.feed-card {
		background-color: #fff;
		border-radius: 8rpx;
		padding: 40rpx;
		margin-bottom: 20rpx;
		box-shadow: 0 2rpx 8rpx rgba(0, 0, 0, 0.05);
	}

	.row-layout {
		display: flex;
		align-items: flex-start;
		gap: 20rpx;
	}

	/* 左侧：头像 + 用户名 */
	.left-col {
		flex-shrink: 0;
		width: 120rpx;
		text-align: center;
	}

	.avatar {
		width: 80rpx;
		height: 80rpx;
		border-radius: 50%;
		object-fit: cover;
	}

	.username {
		font-size: 28rpx;
		color: #333;
		margin-top: 10rpx;
		overflow: hidden;
		white-space: nowrap;
		text-overflow: ellipsis;
		width: 100%;
	}

	/* 中间：媒体区域 */
	.media-col {
		flex-shrink: 0;
		border-radius: 8rpx;
		overflow: hidden;
	}

	.media-container {
		width: 100%;
		height: 100%;
	}

	.single-image {
		width: 300rpx;
		height: 300rpx;
		object-fit: cover;
	}

	.grid-4 {
		display: grid;
		grid-template-columns: 1fr 1fr;
		grid-template-rows: 1fr 1fr;
		gap: 4rpx;
		width: 300rpx;
		height: 300rpx;
	}

	.grid-6 {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		grid-template-rows: repeat(2, 1fr);
		gap: 4rpx;
		width: 300rpx;
		height: 200rpx;
	}

	.grid-auto {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 4rpx;
		width: 300rpx;
		height: auto;
		grid-auto-rows: 1fr;
	}

	.grid-item {
		width: 100%;
		height: 100%;
		object-fit: cover;
		aspect-ratio: 1 / 1;
	}

	.media-video {
		width: 300rpx;
		height: 300rpx;
		border-radius: 8rpx;
	}

	/* 右侧：文字内容 + 标签 */
	.right-col {
		flex: 1;
		min-width: 0;
		line-height: 1.6;
		word-break: break-word;
	}

	.content-text {
		font-size: 30rpx;
		color: #333;
		display: -webkit-box;
		-webkit-line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
		text-overflow: ellipsis;
	}

	.tags {
		font-size: 24rpx;
		color: #00cc66;
		margin-top: 4rpx;
		display: block;
	}
</style>