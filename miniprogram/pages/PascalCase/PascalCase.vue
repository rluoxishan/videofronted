<template>
	<!-- 主容器 -->
	<view class="PascalCase">
		<!-- 输入卡片 -->
		<view class="inputcard">
			<!-- 按钮容器（右上角） -->
			<view class="button-container">
				<!-- 切换按钮 -->
				<button class="upbut-top-left" @click="Onclick">{{ change_button }}</button>
				<!-- 发布按钮 -->
				<button class="upbut-top-right" @click="request">发表</button>
			</view>

			<!-- 内容输入框 -->
			<!--<uni-easyinput class="input_content" v-model="content" type="textarea" auto-height :inputBorder="false"
				placeholder="这一刻的想法......." :placeholderStyle="placeholderStyleString"
				:input-style="{ 'letter-spacing': '6px' }"></uni-easyinput>-->


			<!-- 替换原来的 uni-easyinput -->
			<!-- 包裹 fake-textarea 和 real-textarea -->
			<view class="textarea-wrapper">
				<view class="fake-textarea" @tap="focusInput">
					<!-- 如果内容为空且未聚焦，显示 placeholder -->
					<text v-if="!content.trim() && !isFocused" class="placeholder">
						这一刻的想法.......
					</text>
					<text v-for="(segment, index) in formattedContent" :key="index"
						:class="segment.type === 'tag' ? 'highlight-tag' : ''">
						{{ segment.text }}
					</text>
					<view v-if="isFocused" class="cursor"></view>
				</view>

				<!-- 隐藏的真实 textarea -->
				<textarea ref="realTextareaRef" class="real-textarea" v-model="content" @input="onRealInput"
					@blur="isFocused = false" @focus="isFocused = true"></textarea>
			</view>


			<view class="tag-selector" v-if="recommendedTags.length > 0">
				<text class="tag-title">选择标签：</text>
				<view class="tag-list">
					<view v-for="tag in recommendedTags" :key="tag" class="tag-item" @click="addTag(tag)">
						<uni-tag :text="'#' + tag" type="success" />
					</view>
				</view>
			</view>



			<!-- 图片上传区域 -->
			<view class="Upimage">
				<uni-file-picker ref="filePickerRef" :file-mediatype="imageOrvideo" limit="9"
					:image-styles="imageStyles" mode="grid" @select="handleSelect" @delete="handleDelete"
					@success="handleSuccess" @fail="handleFail" @progress="handleProgress" :auto-upload="false">
					<view :class="imageOrvideo == 'image'? 'custom-upload-btn' : 'custom-upload-btn-video'"
						v-show="ifup">
						<view class="plus-icon">+</view>
						<text class="btn-text">{{up_content}}</text>
					</view>
				</uni-file-picker>
			</view>

			<video class="video" v-show="ifvideo && video_url" :src="video_url" controls=false />


		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		computed,
		nextTick
	} from 'vue';
	import {
		onLoad
	} from "@dcloudio/uni-app";
	import {
		useUserDataStore
	} from "@/stores/userData";

	const store = useUserDataStore();
	const token = computed(() => store.token);
	const content = ref("");

	// 文件状态
	const video_urls = ref([]);
	const video_url = ref("");
	const image_urls = ref([]);
	const uploadedUrls = ref([]); // 存储上传成功后的URL
	const change_button = ref("上传图片");
	const imageOrvideo = ref("image"); // 用于切换按钮文字
	const ifvideo = ref(false);
	const ifup = ref(true);
	const filePickerRef = ref(null);



	const isFocused = ref(false);
	const realTextareaRef = ref(null);

	// 将文本分割成普通文本和标签段落
	const formattedContent = computed(() => {
		const text = content.value;
		if (!text) return [{
			type: 'text',
			text: ''
		}];

		const segments = [];
		const regex = /(#(?:[a-zA-Z0-9_\u4e00-\u9fa5]+))/g;
		let lastIndex = 0;
		let match;

		while ((match = regex.exec(text)) !== null) {
			// 匹配前的普通文本
			if (match.index > lastIndex) {
				segments.push({
					type: 'text',
					text: text.slice(lastIndex, match.index)
				});
			}
			// 标签部分
			segments.push({
				type: 'tag',
				text: match[0]
			});
			lastIndex = match.index + match[0].length;
		}

		// 剩余普通文本
		if (lastIndex < text.length) {
			segments.push({
				type: 'text',
				text: text.slice(lastIndex)
			});
		}

		return segments;
	});

	// 点击 fake-textarea 时聚焦真实 textarea
	function focusInput() {
		isFocused.value = true;
		nextTick(() => {
			realTextareaRef.value?.focus();
		});
	}

	// 同步输入（其实 v-model 已处理，这里可留空或做额外逻辑）
	function onRealInput(e) {
		// content 已由 v-model 更新，formattedContent 会自动响应
	}




	//标签
	// 推荐的常用标签（可从接口获取，这里先写死）
	const recommendedTags = ref([
		"日常", "旅行", "美食", "摄影", "运动", "学习", "心情", "宠物", "科技", "穿搭"
	]);

	// 点击标签时插入到 content
	function addTag(tag) {
		const tagWithHash = `#${tag}`;
		const current = content.value.trim();
		// 插入逻辑：如果内容非空且末尾不是空格，加一个空格
		const newContent = current ? `${current} ${tagWithHash}` : tagWithHash;
		content.value = newContent;
	}

	// 提取 #标签 的函数（支持中文、英文、数字、下划线）
	function extractTags(text) {
		const tagRegex = /#([a-zA-Z0-9_\u4e00-\u9fa5]+)/g;
		const matches = text.match(tagRegex);
		if (!matches) return [];
		return matches.map(tag => tag.slice(1)); // 去掉开头的 #
	}

	const up_content = ref('上传图片')

	function Onclick() {
		// ✅ 修复：使用 if-else 保证只执行一个分支
		if (imageOrvideo.value === "image") {
			imageOrvideo.value = "video";
			change_button.value = "上传图片";
			up_content.value = "上传视频"
			video_url.value = ''
			ifvideo.value = true;
		} else {
			imageOrvideo.value = "image";
			change_button.value = "上传视频";
			up_content.value = "上传图片"
			ifvideo.value = false;
			ifup.value = true;
		}

		// 清空文件选择器
		filePickerRef.value?.clearFiles();
	}

	const isImage = (path) => {
		const ext = path.split(".").pop()?.toLowerCase();
		return ["jpg", "jpeg", "png", "gif", "webp"].includes(ext || "");
	};

	const isVideo = (path) => {
		const ext = path.split(".").pop()?.toLowerCase();
		return ["mp4", "mov", "avi", "mkv", "flv"].includes(ext || "");
	};
	const image_count = ref(0)
	const video_count = ref(0)
	
	async function handleSelect(e) {
	  const tempFiles = e.tempFiles || [];
	  const images = tempFiles.filter(item => isImage(item.name));
	  const videos = tempFiles.filter(item => isVideo(item.name));
	  console.log(images)
	  // 修正1：变量名拼写 + 修正2：用正确方式计算
	  const current_image_count = images.length;
	  const current_video_count = videos.length; // ✅ 拼写正确
	
	  if (current_image_count > 0) {
	    if (current_image_count + image_count.value > 9) {
	      uni.showToast({ title: "最多上传9张图片", icon: "none" });
		  e.tempFiles.clearFiles();
	      return;
	    }
		

	    image_count.value += current_image_count;
	    imageOrvideo.value = "image";

	    image_urls.value = [...image_urls.value, ...images];
		console.log(image_count.value)
	    video_urls.value = [];
	    ifvideo.value = false;
	    ifup.value = true;
	  } else if (current_video_count > 0) {

	    if (current_video_count + video_count.value > 1) {
	      uni.showToast({ title: "最多上传1个视频", icon: "none" });
	      return;
	    }
	    // 修正6：用 .value 赋值
	    video_count.value = 1;
	    imageOrvideo.value = "video";
	    video_urls.value = videos;
	    image_urls.value = [];
	    ifvideo.value = true;
	    ifup.value = false;
	    video_url.value = videos[0].url || videos[0].path;
	  }
	}

	function handleDelete(e) {
	    const { tempFile } = e;
	    
	    if (isVideo(tempFile.name)) {
	        // ✅ 修正：视频删除后数量归零（不是直接设0，而是用.value）
	        video_count.value = 0; // 这里才是关键！
	        ifvideo.value = false;
	        video_urls.value = [];
	        video_url.value = "";
	    } else {
	        // ✅ 修正：图片删除后数量-1（必须用.value）
	        if (image_count.value > 0) {
	            image_count.value--; // 每删一张图，数量减1
	        }
	        // 图片删除：重新过滤
	        image_urls.value = image_urls.value.filter((img) => img.uuid !== tempFile.uuid);
	    }
	    
	    // 检查是否全空（和原逻辑一致）
	    if (image_urls.value.length === 0 && video_urls.value.length === 0) {
	        ifup.value = true;
	    }
	}

	function handleSuccess() {
		console.log("上传成功（组件内部）");
	}

	function handleFail(err) {
		console.log("上传失败", err);
	}

	function handleProgress(progress) {
		console.log("上传进度", progress);
	}

	const imageStyles = ref({
		width: "220rpx",
		height: "220rpx",
		border: {
			color: "black",
			width: "1rpx",
			style: "solid",
		},
		background: "#f5f5f5",
	});

	const placeholderStyleString = ref("color: #999; font-size: 32rpx; line-height: 1.5");

	// 压缩图片（可选，当前未启用）
	const compressImage = (imagePath) => {
		return new Promise((resolve, reject) => {
			uni.compressImage({
				src: imagePath,
				quality: 60,
				success: (res) => resolve(res.tempFilePath),
				fail: (err) => reject(err),
			});
		});
	};

	function generateUniqueFileName(originalPath, prefix = '') {
		// 1. 安全地提取文件扩展名（包括点）
		const fileExtension = originalPath.slice(originalPath.lastIndexOf('.'));

		// 2. 生成时间戳和随机数部分
		const timestamp = Date.now(); // 当前毫秒级时间戳
		const randomStr = Math.random().toString(36).slice(2, 8); // 6位随机字母数字

		// 3. 组合成唯一文件名
		// 格式：prefix + 时间戳_随机数 + 扩展名
		return `${prefix}${timestamp}_${randomStr}${fileExtension}`;
	}


	// //提供热门标签接口
	// async function loadRecommendedTags() {
	// 	try {
	// 		const res = await uni.request({
	// 			url: "http://localhost:8080/api/tags/hot",
	// 			method: "GET",
	// 			header: {
	// 				Authorization: token.value
	// 			}
	// 		});
	// 		if (res.data.code === 200) {
	// 			recommendedTags.value = res.data.data || []; // 假设返回 ["旅行", "美食", ...]
	// 		}
	// 	} catch (err) {
	// 		console.error("加载推荐标签失败", err);
	// 		// 保留默认标签或提示
	// 	}
	// }

	// // 及时加载
	// onLoad(() => {
	// 	loadRecommendedTags();
	// });



	// 主发布函数
	async function request() {
		if (!content.value.trim()) {
			uni.showToast({
				title: "内容不能为空",
				icon: "none"
			});
			return;
		}

		uni.showLoading({
			title: "发布中...",
			mask: true
		});
		uploadedUrls.value = []; // 重置上传结果

		try {
			// 上传视频
			if (video_urls.value.length === 1) {
				const size = video_urls.value[0].size;
				const filePath = video_urls.value[0].path;
				// const max_size = 50 * 1024 * 1024;
				// const partSize =5 *1024*1024;
				if (size > 1024 * 1024 * 1024) {
					uni.showToast({
						title: '视频文件过大',
						icon: 'error'
					});
					return; // 添加return避免继续执行
				}
				// else if (size > max_size) {

				// 	const fileName = `credentials.uploadPath + generateUniqueFileName(filePath)`

				// 	const presignedRes = await uni.request({
				// 		url: "http://localhost:8080/oss/multipart/init",
				// 		method: "POST"
				// 		header: {
				// 			Authorization: token.value
				// 		},
				// 		data:{
				// 			fileName:fileName,
				// 			fileType:"video/mp4"
				// 		}
				// 	})		
				// 	const p = presignedRes.data;
				// 	const totalChunks = Math.ceil(size / partSize);
				// 	const partETags = []
				// 	const chunkUploadUrl = 
				// 	if(p.code==200){
				// 		const uploadId =p.data.uploadId;
				// 	}


				// 	for (let i = 0; i < totalChunks; i++) {
				// 		const uploadRes = await uni.uploadFile({
				// 			url: chunkUploadUrl[0],
				// 			filePath: filePath,
				// 			name: "file",
				// 			formData: {
				// 				'key': fileName,
				// 				'uploadId': uploadId,
				// 				'partNumber': i + 1,
				// 				'size': end - start
				// 			}
				// 		});
				// 		if(uploadRes.statusCode==200){
				// 			partETags.push({
				// 				partNumber:i+1,
				// 				ETag:
				// 			})
				// 		}
				// 	}
				else {
					const ossRes = await uni.request({
						url: `${uni.$baseURL}/oss/sts-token`,
						// url: "http://localhost:8080/oss/sts-token",
						method: "POST",
						header: {
							Authorization: token.value
						},
						data: {
							bizType: "works_upload",
							fileType: "video"
						},
						timeout: 5000,
					});

					const credentials = ossRes.data.data;
					

					const formData = {
						'key': credentials.uploadPath + generateUniqueFileName(filePath),
						// 2. 这三个是V1签名的核心字段，直接从你打印的对象里取
						'policy': credentials.policy,
						'OSSAccessKeyId': credentials.accessKeyId,
						'signature': credentials.signature, // 注意：字段名是 signature，不是 xossSignature
						// 3. 使用STS时必须包含的安全令牌
						'x-oss-security-token': credentials.securityToken,
						// 4. 告诉OSS成功后返回200状态码
						'success_action_status': '200'
						// ！！！ 关键：删除所有V4签名特有的字段 ！！！
					};
					// console.log("上传路径")
					// console.log(formData.key);
					// 这里原代码在formData对象内包含了uploadRes声明，这是错误的
					// 已将其移出formData对象
					const uploadRes = await uni.uploadFile({
						url: credentials.host,
						filePath: filePath,
						name: "file",
						formData: formData
					});

					if (uploadRes.statusCode === 200) {
						const vedioUrl = `${credentials.host}/${formData.key}`;
						console.log(vedioUrl);
						uploadedUrls.value.push(vedioUrl); // 同样假设后端返回 fileUrl
					} else {
						throw new Error("视频上传失败");
					}
				}

			}

			// 上传图片 - 这是一个独立的else if分支
			else if (image_urls.value.length > 0) {
				for (const img of image_urls.value) {
					// console.log("选择上传图片的路径" + img.path);
					const ossRes = await uni.request({
						url: `${uni.$baseURL}/oss/sts-token`,
						// url: "http://localhost:8080/oss/sts-token",
						method: "POST",
						header: {
							Authorization: token.value
						},
						data: {
							bizType: "works_upload",
							fileType: "image"
						},
						timeout: 5000,
					});


					const credentials = ossRes.data.data;
					console.log("push")
					console.log(credentials)

					const formData = {
						'key': credentials.uploadPath + generateUniqueFileName(img.path),
						// 2. 这三个是V1签名的核心字段，直接从你打印的对象里取
						'policy': credentials.policy,
						'OSSAccessKeyId': credentials.accessKeyId,
						'signature': credentials.signature, // 注意：字段名是 signature，不是 xossSignature
						// 3. 使用STS时必须包含的安全令牌
						'x-oss-security-token': credentials.securityToken,
						// 4. 告诉OSS成功后返回200状态码
						'success_action_status': '200'
						// ！！！ 关键：删除所有V4签名特有的字段 ！！！
					};
					console.log(formData.key)
					const uploadRes = await uni.uploadFile({
						url: credentials.host,
						filePath: img.path,
						name: "file",
						formData: formData
					});

					// console.log("上传的图片路径" + uploadRes);
					if (uploadRes.statusCode === 200) {
						const imageUrl = `${credentials.host}/${formData.key}`;
						console.log("服务器返回的路径" + imageUrl);
						uploadedUrls.value.push(imageUrl); // 同样假设后端返回 fileUrl
					} else {
						throw new Error(`图片 ${img.name} 上传失败`);
					}
				}
			}
			// console.log("服务器返回的所有路径"+uploadedUrls.value)
			const res = await uni.request({
				url: `${uni.$baseURL}/release/application`,
				// url: "http://localhost:8080/release/application",
				method: "POST",
				header: {
					Authorization: token.value
				},
				data: {
					content: content.value,
					image_urls: uploadedUrls.value,
					video_url: video_urls.value.length ? uploadedUrls.value[0] : "",
					//新增tags字段
					tags: extractTags(content.value)
				},
				timeout: 5000,
			});

			console.log(res);
			uni.hideLoading();

			if (res.data.code === 200) {
				uni.showToast({
					title: "发布成功",
					icon: "success",
					duration: 1000
				});
				setTimeout(() => uni.navigateBack(), 1000);
			} else {
				uni.showToast({
					title: res.data.message || "发布失败",
					icon: "none"
				});
			}
		} catch (err) {
			uni.hideLoading();
			console.error("发布异常:", err);
			uni.showToast({
				title: "操作失败，请重试",
				icon: "none"
			});
		}
	}
</script>

<style>
	.placeholder {
		color: #999;
		font-size: 32rpx;
		line-height: 1.6;
		/* 可选：让 placeholder 不影响光标定位 */
		pointer-events: none;
	}

	/* 隐藏的真实 textarea */
	.textarea-wrapper {
		position: relative;
		width: 100%;
		margin-top: 20rpx;
	}

	.fake-textarea {
		width: 100%;
		min-height: 200rpx;
		padding: 24rpx;
		border: 1rpx solid #eee;
		border-radius: 8rpx;
		background: #fff;
		font-size: 32rpx;
		line-height: 1.6;
		color: #333;
		word-break: break-word;
		white-space: pre-wrap;
		pointer-events: none;
		/* 不拦截点击 */
	}

	.real-textarea {
		position: absolute;
		top: 0;
		left: 0;
		width: 100%;
		min-height: 200rpx;
		/* 必须和 fake-textarea 高度一致 */
		padding: 24rpx;
		/* 必须和 fake-textarea padding 一致 */
		box-sizing: border-box;
		opacity: 0;
		z-index: 10;
		/* 只需略高于 fake-textarea 即可 */
		pointer-events: auto;
		border: none;
		background: transparent;
		font-size: 32rpx;
		line-height: 1.6;
		color: transparent;
		/* 让文字不可见 */
		caret-color: #333;
		/* 光标颜色 */
		resize: none;
	}

	/* 高亮标签 */
	.highlight-tag {
		color: #04ae34;
		/* 绿色 */
		font-weight: bold;
	}

	/* 模拟光标（简单示意） */
	.cursor {
		display: inline-block;
		width: 4rpx;
		height: 36rpx;
		background: #333;
		animation: blink 1s infinite;
		vertical-align: middle;
		margin-left: 2rpx;
	}

	@keyframes blink {

		0%,
		100% {
			opacity: 1;
		}

		50% {
			opacity: 0;
		}
	}





	.PascalCase {
		width: 100%;
		background: #ffffff;
	}

	.inputcard {
		margin: 0rpx 40rpx;
		padding: 20rpx 0rpx;
	}

	.button-container {
		width: 100%;
		text-align: right;
	}

	.upbut-top-left {
		width: 150rpx;
		height: 60rpx;
		background: #04ae34;
		color: white;
		border: none;
		border-radius: 8rpx;
		font-size: 24rpx;
		display: inline-block;
		margin-left: 20rpx;
	}

	.upbut-top-right {
		width: 120rpx;
		height: 60rpx;
		background: #04ae34;
		color: white;
		border: none;
		border-radius: 8rpx;
		font-size: 24rpx;
		display: inline-block;
		margin-left: 20rpx;
	}

	.input_content {
		width: 100%;
		border: 1rpx solid #eee;
		border-radius: 8rpx;
		margin-top: 20rpx;
	}

	.Upimage {
		margin-top: 20rpx;
	}

	.custom-upload-btn {
		width: 220rpx;
		height: 220rpx;
		border-radius: 8rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.custom-upload-btn-video {
		width: 640rpx;
		height: 400rpx;
		border: 1rpx solid black;
		border-radius: 16rpx;
		display: flex;
		margin-left: 20rpx;
		flex-direction: column;
		align-items: center;
		justify-content: center;
	}

	.plus-icon {
		font-size: 50rpx;
		color: #999;
		margin-bottom: 10rpx;
	}

	.btn-text {
		font-size: 24rpx;
		color: #666;
	}

	.video {
		width: 600rpx;
		height: 400rpx;
		border-radius: 16rpx;
		box-shadow: 0 4rpx 20rpx rgba(0, 0, 0, 0.1);
		margin-top: 20rpx;
	}

	.tag-selector {
		margin-top: 30rpx;
		padding: 20rpx 0;
		border-top: 1rpx solid #eee;
	}

	.tag-title {
		font-size: 28rpx;
		color: #666;
		margin-bottom: 16rpx;
		display: block;
	}

	.tag-list {
		display: flex;
		flex-wrap: wrap;
		gap: 16rpx;
	}

	.tag-item {
		padding: 8rpx 20rpx;
		background: #f0f9eb;
		color: #04ae34;
		font-size: 26rpx;
		border-radius: 30rpx;
	}

	.tag-item:active {
		background: #e1f3d8;
	}
</style>