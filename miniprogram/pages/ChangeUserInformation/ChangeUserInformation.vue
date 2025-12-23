<template>
	<view class="container">
		<!-- 顶部图片，使用接收到的背景图片 -->
		<image class="header-image" :src="backgroundImage" mode=""></image>

		<!-- 右上角更换封面按钮 -->
		<view class="change-cover-btn" @click="openCoverPicker('background')">
			<text class="btn-text">更换封面</text>
		</view>

		<!-- 圆形头像，使用接收到的头像 -->
		<view class="avatar-container">
			<image class="avatar" :src="avatarImage" mode="aspectFill" @click="openCoverPicker('avatar')"></image>
		</view>

		<!-- 表单区域 -->
		<view class="form-container">
			<uni-forms ref="formRef" :modelValue="formData" :rules="rules">
				<!-- 名字 -->
				<uni-forms-item class="form-item" label="名字" name="name">
					<uni-easyinput type="text" v-model="formData.name" placeholder="请输入名字" :inputBorder="false"
						:clearable="false" :inputStyle="{ fontSize: '30rpx', color: 'black' }" />
				</uni-forms-item>

				<!-- 性别 -->
				<uni-forms-item class="form-item" label="性别" name="gender">
					<radio-group @change="genderChange" class="gender-group">
						<label class="gender-label">
							<radio value=0 :checked="formData.gender === 0" color="#007AFF" />
							<text class="gender-text">男</text>
						</label>
						<label class="gender-label">
							<radio value=1 :checked="formData.gender === 1" color="#007AFF" />
							<text class="gender-text">女</text>
						</label>
					</radio-group>
				</uni-forms-item>

				<!-- 签名 -->
				<uni-forms-item class="form-item" label="签名" name="signature">
					<uni-easyinput type="text" v-model="formData.signature" placeholder="个人签名" :inputBorder="false"
						:clearable="false" :inputStyle="{ fontSize: '30rpx', color: 'black' }" />
				</uni-forms-item>



				<view class="uni-btn-v">
					<button class="submit-btn" type="primary" @click="submitForm">确定</button>
				</view>
			</uni-forms>
		</view>
	</view>
</template>

<script setup>
	import {
		ref,
		reactive,
		onMounted,
		computed
	} from 'vue'
	import {
		onLoad
	} from '@dcloudio/uni-app'
	import {
		useUserDataStore
	} from '../../stores/userData'
	const store = useUserDataStore()
	const token = computed(() => store.token)
	// 表单引用
	const formRef = ref(null)
	// 图片路径（使用默认值，会在 onLoad 中更新）
	const backgroundImage = ref('')
	const avatarImage = ref('')
	const name = ref('')
	const gender = ref(0)
	const signature = ref('')

	// 表单数据（初始为空，会在 onLoad 中填充）
	const formData = reactive({
		name: name.value,
		gender: gender.value,
		signature: signature.value,
	})

	// 表单验证规则（只验证用户名和性别）
	const rules = reactive({
		name: {
			rules: [{
				required: true,
				errorMessage: '请输入名字'
			}, {
				minLength: 1,
				errorMessage: '名字不能为空'
			}]
		},
	})

	// 性别选择变化
	const genderChange = (e) => {
		formData.gender = e.detail.value
	}

	onMounted(async () => {
		try {
			console.log("修改信息")
			getInfo();
		} catch (error) {
			console.error('错误', error);
		}
	})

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
	async function getInfo() {
		try {
			const res = await uni.request({
				url: `${uni.$baseURL}/personal/info`,
				// url: "http://localhost:8080/personal/info",
				method: "GET",
				header: {
					Authorization: token.value
				}
			})
			const r = res.data
			if (r.code == 200) {
				console.log(r.data)
				name.value = r.data.nickname
				gender.value = r.data.gender
				signature.value = r.data.intro
				avatarImage.value = r.data.avatar_url
				backgroundImage.value = r.data.bg_image_url
				formData.name = r.data.nickname
				formData.gender = r.data.gender
				formData.signature = r.data.intro
			} else {
				console.log(r)
			}
		} catch (e) {
			console.log("获取信息接口" + e)
		}

	}


	async function getOss(bizType, filePath) {
		const ossRes = await uni.request({
			url: `${uni.$baseURL}/oss/sts-token`,
			// url: "http://localhost:8080/oss/sts-token",
			method: "POST",
			header: {
				Authorization: token.value
			},
			data: {
				bizType: bizType,
				fileType: "image"
			},
			timeout: 5000,
		});

		if (ossRes.data.code == 200) {
			const credentials = ossRes.data.data;
			console.log(credentials)
			const formOss = {
				'key': credentials.uploadPath + generateUniqueFileName(filePath),
				'policy': credentials.policy,
				'OSSAccessKeyId': credentials.accessKeyId,
				'signature': credentials.signature,
				'x-oss-security-token': credentials.securityToken,
				'success_action_status': '200'
			};
		
			return {
				host: credentials.host,
				formOss: formOss
			};
		} else {
			throw new Error("获取OSS信息失败");
		}
	}

	// ✅ 修复2：修正函数结构，移除内部函数
	async function openCoverPicker(bizType) {
		try {
			const res = await uni.chooseImage({
				count: 1,
				sizeType: ['compressed'],
				sourceType: ['album', 'camera']
			});

			if (res.tempFilePaths.length > 0) {
				const tempFile = res.tempFilePaths[0];
				const {
					host,
					formOss
				} = await getOss(bizType, tempFile);
				const uploadRes = await uni.uploadFile({
					url: host,
					filePath: tempFile,
					name: "file",
					formData: formOss
				});
				console.log(uploadRes)
				if (uploadRes.statusCode === 200) {
					const imageUrl = `${host}/${formOss.key}`;
					if (bizType === 'avatar') {
						avatarImage.value = imageUrl;
					} else {
						backgroundImage.value = imageUrl;
					}
					const newAssetUrl = imageUrl;
					console.log("服务器")
					console.log(bizType)
					console.log(newAssetUrl)
					const updataAssets = await uni.request({
						url: `${uni.$baseURL}/personal/user/update-assets`,
						// url: "http://localhost:8080/personal/user/update-assets",
						method: 'POST',
						header: {
							Authorization: token.value
						},
						data: {
							assetType: bizType,
							newAssetUrl: newAssetUrl
						},
						timeout: 5000,
					})
					console.log(updataAssets.data)
					if (updataAssets.data.code == 200) {
						console.log("上次成功")
					} else {
						console.log("上传失败")
					}

				} else {
					throw new Error("上传失败");
				}
			}
		} catch (e) {
			console.error("上传失败", e);
			uni.showToast({
				title: '图片上传失败',
				icon: 'none'
			});
		}
	}

	// 提交表单
	const submitForm = async () => {
		try {
			// 只验证用户名和性别
			const validateFields = ['name']
			await formRef.value.validate(validateFields)
			const res = await uni.request({
				url: `${uni.$baseURL}/personal/info/modify`,
				// url: "http://localhost:8080/personal/info/modify",
				method: "POST",
				header: {
					Authorization: token.value
				},
				data: {
					nickname: formData.name,
					gender: formData.gender,
					intro: formData.signature
				}
			})
			const r = res.data
			if (r.code == 200) {
				uni.showToast({
					title: '修改成功',
					icon: 'success',
					duration: 2000
				})
				// 延迟返回上一页
				setTimeout(() => {
					uni.navigateBack()
				}, 2000)
			}
		} catch (err) {
			console.log('表单验证失败:', err)
			uni.showToast({
				title: '请填写姓名',
				icon: 'none',
				duration: 2000
			})
		}
	}
</script>

<style scoped>
	.container {
		min-height: 100vh;
		background-color: #f5f5f5;
		position: relative;
		/* 添加相对定位以便子元素绝对定位 */
	}

	/* 顶部图片样式 */
	.header-image {
		width: 100%;
		height: 400rpx;
		display: block;
	}

	/* 右上角更换封面按钮 */
	.change-cover-btn {
		position: absolute;
		top: 40rpx;
		right: 40rpx;
		background-color: rgba(0, 0, 0, 0.3);
		border-radius: 30rpx;
		padding: 12rpx 24rpx;
		z-index: 100;
	}

	.btn-text {
		color: white;
		font-size: 26rpx;
		font-weight: 500;
	}

	/* 头像容器 */
	.avatar-container {
		display: flex;
		justify-content: center;
		margin-top: -60rpx;
		position: relative;
		z-index: 10;
	}

	/* 圆形头像 */
	.avatar {
		width: 120rpx;
		height: 120rpx;
		border-radius: 50%;
		border: 4rpx solid #FFFFFF;
		background-color: #FFFFFF;
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
		position: absolute;
	}

	/* 表单容器 */
	.form-container {
		background-color: #FFFFFF;
		height: 800rpx;
		margin-top: 30rpx;
		border-radius: 20rpx;
		padding: 140rpx 60rpx 80rpx;
		/* 减少左右内边距，增加底部内边距 */
		box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
	}

	/* 表单项间距 */
	.form-item {
		margin-bottom: 40rpx;
		/* 增加间距 */
	}

	/* 表单项标签样式 */
	.uni-forms-item__label {
		font-size: 32rpx;
		font-weight: 500;
		color: black;
		margin-bottom: 18rpx;
		/* 标签和输入框之间的间距 */
	}

	/* 性别选择样式 */
	.gender-group {
		display: flex;
		padding: 20rpx 14rpx;
	}

	.gender-label {
		display: flex;
		align-items: center;
		margin-right: 40rpx;
		/* 增加性别选项间距 */
	}

	.gender-text {
		font-size: 28rpx;
		color: #333333;
		margin-left: 10rpx;
	}

	/* 生日选择器样式 */
	.birthday-picker {
		padding: 20rpx 14rpx;
		font-size: 28rpx;
		color: #333;
		border-bottom: 1px solid #eee;
	}

	/* 提交按钮 */
	.submit-btn {
		margin-top: 40rpx;
		/* 增加按钮与表单项的间距 */
		height: 80rpx;
		line-height: 80rpx;
		border-radius: 40rpx;
		background-color: #007AFF;
		color: #FFFFFF;
		font-size: 32rpx;
		font-weight: 500;
	}
</style>