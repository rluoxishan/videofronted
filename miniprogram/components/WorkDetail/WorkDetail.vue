<template>
	<view class="post-card" v-if="workInfo">
		<!-- 头部信息 -->
		<view class="post-header" @click="handleClick(0)">
			<image :src="publisher.avatar" class="avatar" mode="aspectFill" />
			<view class="user-info">
				<text class="nickname">{{ publisher.name }}</text>
				<text class="time">{{ publish_time }}</text>
			</view>

			<!-- 修改后的more按钮（固定在右上角） -->
			<view v-if="index === 1" class="more" @click="handleClick">
				<uni-icons type="more" size="30"></uni-icons>
			</view>

			<view class="hashtags">
				<text v-for="(tag, index) in tags" :key="index" class="tag">#{{ tag.name }}</text>
			</view>
		</view>

		<!-- 内容 -->
		<view class="content">
			<text @click="handleClick(1)">{{ truncatedContent }} </text>
		</view>

		<!-- 媒体区域 -->
		<view v-if="hasMedia" class="media-area">
			<!-- 视频：只取第一项（且必须是视频） -->
			<video v-if="video" :src="resources[0].url" class="full-video" controls playsinline webkit-playsinline>
			</video>

			<!-- 图片网格 -->
			<view v-else :class="['image-grid', { 'four-grid': isFourGrid }]">
				<view v-for="(item, index) in validImages" :key="index" class="image-item">
					<image :src="item" class="image" mode="aspectFill" />
				</view>
			</view>
		</view>

		<!-- 底部交互 -->
		<view class="post-footer">
			<view class="actions">
				<view class="action-item" @click="handleLike">
					<uni-icons :type="isLiked ? 'heart-filled' : 'heart'" :color="isLiked ? '#e74c3c' : '#999'"
						size="22" />
					<text class="count">{{ like_count }}</text>
				</view>
				<view class="action-item" @click="handleCollect">
					<uni-icons :type="isCollected ? 'star-filled' : 'star'" :color="isCollected ? '#f39c12' : '#999'"
						size="22" />
					<text class="count">{{ collect_count }}</text>
				</view>
				<view class="action-item" @click="handleComment">
					<uni-icons type="chatbubble" color="#999" size="22" />
					<text class="count">{{ comment_count }}</text>
				</view>
			</view>
		</view>

		<!-- 评论折叠框（修改后） -->
		<!-- 添加蒙版 -->
		<view v-if="showCommentBox" class="overlay" @click="closeCommentBox"></view>

		<view v-if="showCommentBox" class="comment-box">
			<!-- 评论列表 -->
			<view class="comment-list">
				<view v-for="(comment, index) in comments" :key="index" class="comment-item">
					<image :src="comment.publisher.avatar" class="avatar" mode="aspectFill" />
					<view class="comment-content">
						<text class="username">{{ comment.publisher.name }}</text>
						<text class="content">{{ comment.content }}</text>
					</view>
				</view>
			</view>

			<!-- 评论输入框 -->
			<view class="comment-input-box">
				<input v-model="newComment" class="comment-input" placeholder="写下你的评论..." confirm-type="send"
					@confirm="submitComment" />
				<button class="send-btn" size="mini" @click="submitComment">发送</button>
			</view>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		computed,
		watch,
		onMounted
	} from 'vue';
	import {
		useUserDataStore
	} from '../../stores/userData';
	const store = useUserDataStore()
	const token = computed(() => store.token)
	const avatar = computed(() => store.avatar_url)
	const name = computed(() => store.name)
	const props = defineProps({
		workInfo: {
			type: Object
		}
	});

	// 创建内部状态，避免直接修改props
	const workInfoState = ref({});
	const userId = computed(() => publisher.value?.id);
	// const isLiked = computed(()={
	// 	return props.type==='like' ? true : false
	// })
	const isLiked = ref(false)
	// const isCollected = computed(()=>{
	// 	return props.type==='like'
	// })
	// 初始化内部状态
	onMounted(() => {
		workInfoState.value = {
			...props.workInfo
		};
		isLiked.value = store.isLiked
		isCollected.value = store.isCollected
	});

	// 监听props变化，更新内部状态
	watch(() => props.workInfo, (newVal) => {
		workInfoState.value = {
			...newVal
		};
	}, {
		immediate: true
	});

	// 使用内部状态的计算属性
	const id = computed(() => workInfoState.value.id)
	const content = computed(() => workInfoState.value.content)
	const tags = computed(() => workInfoState.value.tags || [])
	const resources = computed(() => workInfoState.value.resources)
	const publisher = computed(() => workInfoState.value.publisher)
	const publish_time = computed(() => workInfoState.publish_time)
	const like_count = computed(() => workInfoState.value.like_count)
	const comment_count = computed(() => workInfoState.value.comment_count)
	const collect_count = computed(() => workInfoState.value.collect_count)

	

	const isCollected = ref(false)

	// ✅ 修复1: 添加 hasMedia 计算属性
	const hasMedia = computed(() => {
		return resources.value && resources.value.length > 0;
	});

	const newComment = ref('');
	const showCommentBox = ref(true);
	const comments = ref([]);

	const inf = computed(() => {
		return {
			...(workInfoState.value),
			isLiked: isLiked.value,
			isCollected: isCollected.value,
			index: 0
		};
	});

	// 是否有媒体（图片或视频）
	const video = computed(() => {
		return resources.value && resources.value.length === 1 && resources.value[0].type === 0;
	});

	const validImages = computed(() => {
		if (!resources.value || resources.value.length === 0) {
			return [];
		}
		return resources.value
			.filter(item => item.type === 1)
			.map(item => item.url);
	});

	const MAX_LENGTH = 40;
	const truncatedContent = computed(() => {
		const rawContent = workInfoState.value?.content;
		let str = '';

		if (typeof rawContent === 'string') {
			str = rawContent;
		} else if (rawContent != null) {
			str = String(rawContent); // 转为字符串（如数字、布尔值）
		}
		// null/undefined → 空字符串

		return str.length > MAX_LENGTH ? str.slice(0, MAX_LENGTH) + '...' : str;
	});

	// 是否为四张纯图片
	const isFourGrid = computed(() => {
		return !video.value && resources.value.length === 4;
	});

	async function handleComment() {
		// ✅ 修复2: 切换评论框显示状态
		showCommentBox.value = !showCommentBox.value;

		// 如果打开评论框，加载评论
		if (showCommentBox.value) {
			try {
				const res = await uni.request({
					url: `${uni.$baseURL}/works/${id.value}/comments`,
					// url: `http://localhost:8080/works/${id.value}/comments`,
					method: "GET",
				})
				const r = res.data
				console.log("获取评论")

				console.log(r)
				if (r.code == 200) {
					comments.value = r.data.list;
				}
			} catch (e) {
				console.error(e)
			}
		}

		// 触发全局事件通知index页面禁用/启用滚动
		if (showCommentBox.value) {
			uni.$emit('show-comment-box');
		} else {
			uni.$emit('hide-comment-box');
		}
	}

	// 新增：关闭评论框
	function closeCommentBox() {
		showCommentBox.value = false;
		uni.$emit('hide-comment-box');
	}

	// 简化后的 handleClick 函数，添加调试信息
	function handleClick(num) {
		if (num == 0) {
			const Id = encodeURIComponent(userId.value)
			uni.navigateTo({
				url: `/pages/OtherIndex/OtherIndex?userId=${Id}`
			});
		} else if (num == 1) {
			const workInfoStr = inf.value;
			const storageKey = `workInfo_${Date.now()}_${workInfoState.value.id}`;
			uni.setStorageSync(storageKey, workInfoStr);
			uni.navigateTo({
				url: `/pages/UserWork/UserWork?storageKey=${storageKey}`
			});
		}
	}

	async function handleLike() {
		isLiked.value = !isLiked.value
		try {
			const res = await uni.request({
				url: `${uni.$baseURL}/works/like`,
				// url: 'http://localhost:8080/works/like',
				method: 'POST',
				header: {
					Authorization: token.value
				},
				data: {
					workid: id.value,
					operation: isLiked.value
				}
			})
			const r = res.data
			console.log("点赞")
			console.log(r)
			if (r.code == 200) {
				isLiked.value = r.data.is_liked
				// 更新内部状态，而不是直接修改props
				workInfoState.value.like_count = r.data.like_count
			}
		} catch (e) {
			console.log("点赞出错" + e)
		}
	}

	async function handleCollect() {
		isCollected.value = !isCollected.value
		try {
			const res = await uni.request({
				url: `${uni.$baseURL}/works/collect`,
				// url: 'http://localhost:8080/works/collect',
				method: 'POST',
				header: {
					Authorization: token.value
				},
				data: {
					workid: id.value,
					operation: isCollected.value
				}
			})
			const r = res.data
			if (r.code == 200) {
				isCollected.value = r.data.is_collected
				// 更新内部状态，而不是直接修改props
				workInfoState.value.collect_count = r.data.collect_count
			}
		} catch (e) {
			console.log("收藏出错" + e)
		}
	}

	async function submitComment() {
		if (!newComment.value.trim()) return;

		try {
			const res = await uni.request({
				url: `${uni.$baseURL}/works/comment/publish`,
				// url: 'http://localhost:8080/works/comment/publish',
				method: 'POST',
				header: {
					Authorization: token.value
				},
				data: {
					workid: id.value,
					content: newComment.value
				}
			})
			const r = res.data
			console.log(r)
			if (r.code == 200) {
				// 添加新评论到列表
				comments.value.push({
					publisher: r.data.comment.publisher,
					content: r.data.comment.content
				});
				console.log("comments")
				console.log(comments.value)

				// 清空输入框
				newComment.value = '';

				// 更新内部状态，而不是直接修改props
				workInfoState.value.comment_count = r.data.comment_count;
			}
		} catch (e) {
			console.error("评论失败", e);
			uni.showToast({
				title: '评论失败',
				icon: 'none'
			});
		}
	}
</script>

<style scoped>
	.post-card {
		background-color: #fff;
		border-radius: 12rpx;
		padding: 24rpx;
		margin: 20rpx;
		box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08);
	}

	.post-header {
		display: flex;
		align-items: flex-start;
		margin-bottom: 20rpx;
	}

	.avatar {
		width: 70rpx;
		height: 70rpx;
		border-radius: 50%;
		margin-right: 16rpx;
		flex-shrink: 0;
	}

	.user-info {
		flex: 1;
		display: flex;
		flex-direction: column;
		justify-content: center;
		min-height: 50rpx;
	}

	.nickname {
		font-size: 30rpx;
		font-weight: bold;
		line-height: 1.2;
		color: #333;
	}

	.time {
		font-size: 24rpx;
		color: #999;
		margin-top: 4rpx;
		line-height: 1.2;
	}

	.hashtags {
		display: flex;
		gap: 8rpx;
		margin-left: auto;
	}

	.tag {
		font-size: 24rpx;
		color: #00b467;
	}


	.content {
		font-size: 32rpx;
		line-height: 1.6;
		margin-bottom: 20rpx;
		max-height: 120rpx;
		/* 限制最大高度（约3行） */
		overflow: hidden;
		/* 超出部分隐藏 */
		text-overflow: ellipsis;
		/* 超出部分显示省略号 */
		display: -webkit-box;
		/* 为多行文本溢出做准备 */
		-webkit-line-clamp: 3;
		/* 限制显示3行 */
		-webkit-box-orient: vertical;
	}

	.full-video {
		width: 100%;
		border-radius: 12rpx;
		background-color: #000;
		aspect-ratio: 16 / 9;
	}

	.image-grid {
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: 10rpx;
		margin-bottom: 20rpx;
	}

	.image-grid.four-grid {
		grid-template-columns: repeat(2, 1fr);
		grid-template-rows: repeat(2, 1fr);
	}

	.image-item {
		aspect-ratio: 1 / 1;
		border-radius: 12rpx;
		overflow: hidden;
		border: 1rpx solid black;
	}

	.image {
		width: 100%;
		height: 100%;
	}

	.post-footer {
		display: flex;
		justify-content: flex-end;
		margin-top: 16rpx;
	}

	.actions {
		display: flex;
		gap: 32rpx;
		align-items: center;
	}

	.action-item {
		display: flex;
		flex-direction: column;
		align-items: center;
		font-size: 24rpx;
		color: #999;
	}

	.count {
		font-size: 20rpx;
		margin-top: 4rpx;
		line-height: 1;
	}

	/* ✅ 新增：评论折叠框样式 */
	.overlay {
		position: fixed;
		top: 0;
		left: 0;
		right: 0;
		bottom: 0;
		background: rgba(0, 0, 0, 0.4);
		z-index: 999;
	}

	.comment-box {
		position: fixed;
		top: 50%;
		left: 0;
		right: 0;
		transform: translateY(-5%);
		height: 50vh;
		max-height: 50vh;
		background-color: #fff;
		border-radius: 16rpx;
		padding: 20rpx;
		z-index: 1000;
		box-shadow: 0 2rpx 12rpx rgba(0, 0, 0, 0.08);
		display: flex;
		flex-direction: column;
	}

	.comment-list {
		flex: 1;
		overflow-y: auto;
		margin-bottom: 20rpx;
	}

	.comment-item {
		display: flex;
		margin-bottom: 20rpx;
	}

	.avatar {
		width: 60rpx;
		height: 60rpx;
		border-radius: 50%;
		margin-right: 16rpx;
		flex-shrink: 0;
	}

	.comment-content {
		flex: 1;
		display: flex;
		flex-direction: column;
	}

	.username {
		font-weight: bold;
		color: #00b467;
		margin-bottom: 4rpx;
	}

	.content {
		font-size: 28rpx;
		line-height: 1.5;
		color: #333;
	}

	.comment-input-box {
		display: flex;
		align-items: center;
		padding-top: 10rpx;
		border-top: 1rpx solid #eee;
		padding-bottom: 10rpx;
	}

	.comment-input {
		flex: 1;
		background: #f5f5f5;
		border-radius: 50rpx;
		padding: 12rpx 24rpx;
		font-size: 28rpx;
		margin-right: 16rpx;

	}

	.send-btn {
		background-color: #00b467;
		color: white;
		border-radius: 50rpx;
		padding: 8rpx 24rpx;
		font-size: 24rpx;
	}
</style>