<template>
	<view class="feed-card">
		<view class="row-layout">
			<!-- 左侧：日期 + 标签 -->
			<view class="left-col">
				<text class="date">{{ publish_time }}</text>
				<text v-if="tagString" class="tags">{{ tagString }}</text>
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

			<!-- 右侧：文字内容 -->
			<view @click="handleOnclik" class="right-col" :class="{ 'no-media': !hasMedia }">
				<text class="content-text">{{ truncatedContent }}</text>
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
		workInfo: Object
	})

	import {
		useUserDataStore
	} from '../../stores/userData'
	const store = useUserDataStore()

	const publisher = computed(() => ({
	  avatar: store.avatar_url,
	  name: store.name
	}))

	const inf = computed(() => ({
	  ...props.workInfo,
	  publisher: publisher.value, // ✅ 作为嵌套对象
	  index: 1
	}))

	function handleOnclik() {
		const workInfoStr = inf.value;
		store.setCurrentIscollected(props.workInfo.isLiked);
		store.setCurrentIsliked(props.workInfo.isCollected);
		const storageKey = `workInfo_${Date.now()}_${props.workInfo.id}`;
		uni.setStorageSync(storageKey, workInfoStr);
		uni.navigateTo({
			url: `/pages/UserWork/UserWork?storageKey=${storageKey}`
		});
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

	/* 左侧：日期标签 */
	.left-col {
		flex-shrink: 0;
		width: 120rpx;
	}

	.date {
		font-size: 30rpx;
		font-weight: bold;
		color: #000;
		display: block;
	}

	.tags {
		font-size: 24rpx;
		color: #00cc66;
		margin-top: 4rpx;
		display: block;
	}

	/* 中间：媒体区域 */
	.media-col {
		flex-shrink: 0;
		border-radius: 8rpx;
		overflow: hidden;
	}

	/* 根据图片数量动态调整容器尺寸 */
	.media-container {
		width: 100%;
		height: 100%;
	}

	/* 单图：保持300x300正方形 */
	.single-image {
		width: 300rpx;
		height: 300rpx;
		object-fit: cover;
	}

	/* 四宫格：2x2 正方形，容器300x300 */
	.grid-4 {
		display: grid;
		grid-template-columns: 1fr 1fr;
		grid-template-rows: 1fr 1fr;
		gap: 4rpx;
		width: 300rpx;
		height: 300rpx;
	}

	/* 5-6张图片：2x3网格，每张图片为正方形 */
	.grid-6 {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		/* 3列 */
		grid-template-rows: repeat(2, 1fr);
		/* 2行 */
		gap: 4rpx;
		width: 300rpx;
		/* 宽度增加为300rpx的1.5倍，使得每个网格项为正方形 */
		height: 200rpx;
		/* 保持300rpx高度 */
	}

	/* 7张以上图片：3列网格，高度自适应 */
	.grid-auto {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 4rpx;
		width: 300rpx;
		height: auto;
		/* 高度自适应 */
		grid-auto-rows: 1fr;
		/* 让每行高度相等 */
	}

	/* 网格项图片 */
	.grid-item {
		width: 100%;
		height: 100%;
		object-fit: cover;
		/* 为了确保网格项保持正方形，可以使用padding技巧 */
		aspect-ratio: 1 / 1;
		/* 宽高比1:1，确保正方形 */
	}

	/* 视频 */
	.media-video {
		width: 300rpx;
		height: 300rpx;
		border-radius: 8rpx;
	}

	/* 右侧文字 */
	.right-col {
		flex: 1;
		min-width: 0;
		line-height: 1.6;
	}

	.right-col.no-media {
		/* 纯文字时，取消最小宽度限制，紧贴左侧 */
		flex: 1;
	}

	.content-text {
		font-size: 30rpx;
		color: #333;
		word-break: break-word;
		display: -webkit-box;
		-webkit-line-clamp: 3;
		-webkit-box-orient: vertical;
		overflow: hidden;
		text-overflow: ellipsis;
	}
</style>