<template>
	<view class="background">
		<text class="title">照片评论系统</text>
		<view class="subtitle">分享美好瞬间，记录生活点滴</view>
		
		<view class="subBackground">
			<view class="inner">
				<!-- 手机号输入 -->
				<view class="tip">手机号</view>
				<uni-easyinput
					v-model="phoneNumber"
					placeholder="请输入手机号"
					type="number"
				/>
				<view class="isNumberReal" v-show="isNumberReal">
					手机号输入不规范
				</view>
				
				<!-- 密码输入 -->
				<view class="tip">密码</view>
				<uni-easyinput
					type="password"
					v-model="password"
					placeholder="请输入密码"
				/>
			</view>
			

				<button
					type="primary"
					class="next"
					:class="canDoNext ? 'nextTwo' : 'next'"
					@click="Onclick">
					下一步
				</button>

			
			<view class="reg-bar">
				<navigator url="/pages/UserRegistration/UserRegistration" class="reg-link">
					注册账号
				</navigator>
			</view>
			
			<view class="read">
				<!-- 用 view 包裹图标，控制垂直位置 -->
				<view class="icon-wrapper" @click="clickCheck">
					<uni-icons
						type="checkbox"
						size="30"
						:color="isCheck ? '#04AE34' : '#bbbbbb'"
					/>
				</view>
				<text>我已阅读并同意</text>
				<text style="color: #04AE34">用户协议</text>
				<text>和</text>
				<text style="color: #04AE34">隐私协议</text>
			</view>
		</view>
	</view>
</template>

<script setup>
import { computed, ref } from 'vue'
import uniIcons from '@/uni_modules/uni-icons/components/uni-icons/uni-icons.vue'
import CryptoJS from 'crypto-js' 
import { useUserDataStore } from '@/stores/userdata'
const store = useUserDataStore()
const phoneReg = /^[1]([3-9])\d{9}$/
const phoneNumber = ref('')
const password = ref('')
const isCheck = ref(false)

const isNumberReal = computed(() => 
	!phoneReg.test(phoneNumber.value) && phoneNumber.value.length > 0
)
const isPassword = computed(() => password.value.length >= 6)
const clickCheck = () => {
	isCheck.value = !isCheck.value
}
const canDoNext = computed(() => 
	!isNumberReal.value && isPassword.value && isCheck.value
)

// 加密
function hashMD5(input){
	return CryptoJS.MD5(input).toString();
}

// ✅ 修正后的 request 函数（兼容微信小程序）
async function request() {
  if (!canDoNext.value) return;

  const hashed = hashMD5(password.value);
  console.log('加密后密码：', hashed);

  uni.showLoading({ title: '登录中...', mask: true });

  try {
    const res = await uni.request({
		url: `${uni.$baseURL}/login`,
      // url: "http://localhost:8080/login",
      method: 'POST',
      data: {
        phone: phoneNumber.value,
        password: hashed,
        user_type: "user"
      },
      timeout: 5000
    });

    uni.hideLoading();
    const e = res.data; // 重命名变量

    if (e.code === 200) {
      uni.showToast({
        title: e.message || '登录成功', // ✅ 修复：使用 e.message
        icon: 'success',
        duration: 1000
      });
		store.setToken(e.data.token)
		store.setUserInfo(e.data.userInfo)
      setTimeout(() => {
        uni.navigateTo({
          url: '/pages/index/index'
        });
      }, 1000);
    } else if (e.code === 400) {
      uni.showToast({
        title: e.message || '手机号或密码错误', // ✅ 修复：使用 e.message
        icon: 'none',
        duration: 1500
      });
    } else {
      uni.showToast({
        title: e.message || '操作失败', // ✅ 修复：使用 e.message
        icon: 'none',
        duration: 1500
      });
    }

  } catch (err) {
    uni.hideLoading();
    console.error('请求异常:', err);
    uni.showToast({ title: '网络错误，请检查连接', icon: 'none' });
  }
}

function Onclick() {
  if (canDoNext.value) {
    request();
  } else if (!isCheck.value && phoneNumber.value && password.value) {
    uni.showToast({
      title: '请同意用户协议和隐私协议',
      icon: 'none',
      duration: 1000,
      position: 'top'
    });
  }
}
</script>

<style lang="scss" scoped>
.background {
	
	padding-top: 100rpx;
	min-height: 100%;
	width: 100%;
	
	.title {
		color: #04AE34;
		padding-top: 100rpx;
		display: flex;
		flex-direction: column;
		align-items: center;
		font-size: 50rpx;
	}
	
	.subtitle {
		color: #101010;
		display: flex;
		flex-direction: column;
		align-items: center;
	}
	
	.subBackground {
		background: #fff;
		padding: 20rpx;
		margin: 30rpx;
		border-radius: 27rpx;
		border: 1px solid #bbbbbb;
		
		.inner {
			padding: 20rpx;
			margin: 20rpx;
		}
		
		.isNumberReal {
			color: red;
		}
		
		.next {
			background: #bbbbbb;
			font-size: 30rpx;
			width: 585rpx;
			height: 80rpx;
		}
		
		.nextTwo {
			background: #04AE34;
			font-size: 30rpx;
			width: 587rpx;
			height: 80rpx;
		}
		
		.tip {
			margin: 10rpx;
			padding: 10rpx;
		}
		
		.reg-bar {
			display: flex;
			justify-content: flex-end;
			padding: 20rpx;
			
			.reg-link {
				color: #04AE34;
			}
		}
		
		.read {
			display: flex;
			align-items: center;
			padding: 20rpx 0;
			
			.icon-wrapper {
				margin-top: 8rpx;     /* 👇 向下移动的关键 */
				margin-right: 12rpx;
				display: inline-flex;
				align-items: center;
			}
		}
	}
}
</style>