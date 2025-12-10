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

//加密
function hashMD5(input){
	return CryptoJS.MD5(input).toString();
}



async function request() {
  if (!canDoNext.value) return; // 注意：canDoNext 是 computed，需 .value
  const hashed = hashMD5(password.value)   // 1. 先加密
  console.log('加密后密码：', hashed)       // 2. 立刻输出

  //uni.showLoading({ title: '登录中...', mask: true });

  try {
    // 发起请求（注意：uni.request 返回 [err, res]）
    const [err, res] = await uni.request({
      url: "/login",
      method: 'POST',
      data: {
        phone: phoneNumber.value,     // 如果是 ref，加 .value
        password: hashed,
        user_type: "user"
      },
      timeout: 5000
    });

    uni.hideLoading();

    // 网络层错误（如超时、断网）
    if (err) {
      console.error('请求失败:', err);
      uni.showToast({ title: '网络错误，请重试', icon: 'none' });
      return;
    }

    // 业务逻辑判断（假设后端返回 { code: 200, message: '成功' }）
    const data = res.data; // 真实数据在 res.data 中！

    if (data.code === 200) {
      uni.showToast({
        title: data.message || '登录成功',
        icon: 'success',
        duration: 1000
      });
      setTimeout(() => {
        uni.switchTab({ url: '/pages/index/index' }); // 如果 index 是 tabBar 页面
        // 或用 uni.navigateTo({ url: '/pages/index/index' }); // 如果不是 tabBar
      }, 1000);
    } else if (data.code === 400) {
      uni.showToast({
        title: data.message || '登录失败',
        icon: 'none',
        duration: 1500
      });
    } else {
      // 其他错误码
      uni.showToast({
        title: data.message || '操作失败',
        icon: 'none',
        duration: 1500
      });
    }

  } catch (e) {
    uni.hide_LOADING();
    console.error('未知异常:', e);
    uni.showToast({ title: '系统异常', icon: 'none' });
  }
}

function Onclick()
{
	if(canDoNext.value){
		request();
	}else if(!isNumberReal.value && phoneNumber.value && password.value && !isCheck.value){
		uni.showToast({
		  title: '请同意用户协议和隐私协议',
		  icon: 'none',
		  duration: 500,
		  position: 'top'
		})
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