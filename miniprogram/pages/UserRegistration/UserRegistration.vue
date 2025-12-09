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
        />
        <view class="error-tip" v-show="isNumberReal">
          手机号输入不规范
        </view>

        <!-- 密码输入 -->
        <view class="tip">密码</view>
        <uni-easyinput
          type="password"
          v-model="password_one"
          placeholder="请输入密码（至少6位）"
          maxlength="64"
        />

        <view class="tip">确认密码</view>
        <uni-easyinput
          type="password"
          v-model="password_two"
          placeholder="请再次输入密码"
          maxlength="64"
        />
        <view class="error-tip" v-show="password_two.length > 0 && !isPasswordSame">
          两次输入密码不一致！
        </view>
      </view>

      <!-- 修复点：这里已将 canDoNext.value 改为 canDoNext -->
      <button
        type="primary"
        class="next"
        :class="{ 'next-active': canDoNext }"
        @click="handleNextClick">
        下一步
      </button>

      <view class="reg-bar">
        <navigator url="/pages/UserInfo/UserInfo" class="reg-link">
          密码登录
        </navigator>
      </view>

      <view class="read">
        <view class="icon-wrapper" @click="toggleAgreement">
          <uni-icons
            :type="isCheck ? 'checkbox-filled' : 'circle'"
            size="30"
            :color="isCheck ? '#04AE34' : '#bbbbbb'"
          />
        </view>
        <text>我已阅读并同意</text>
        <text class="link-text">用户协议</text>
        <text>和</text>
        <text class="link-text">隐私协议</text>
      </view>
    </view>
  </view>
</template>

<script setup>
import { computed, ref } from 'vue'
import uniIcons from '@/uni_modules/uni-icons/components/uni-icons/uni-icons.vue'

// 正则 & 响应式数据
const PHONE_REG = /^[1][3-9]\d{9}$/
const phoneNumber = ref('')
const password_one = ref('')
const password_two = ref('')
const isCheck = ref(false)

// 计算属性
const isNumberReal = computed(() => {
  return phoneNumber.value.length > 0 && !PHONE_REG.test(phoneNumber.value)
})

const isPasswordValid = computed(() => {
  return password_one.value.length >= 6 && password_two.value.length >= 6
})

const isPasswordSame = computed(() => {
  return password_one.value === password_two.value
})

// 修复点：这里使用 canDoNext 直接作为布尔值（不需要 .value）
const canDoNext = computed(() => {
  return (
    !isNumberReal.value &&
    isPasswordValid.value &&
    isPasswordSame.value &&
    isCheck.value
  )
})

// 方法
const toggleAgreement = () => {
  isCheck.value = !isCheck.value
}



const handleNextClick = () => {
  if (canDoNext.value) {
    
    uni.navigateTo({
      url: '/pages/FirstUserInformation/FirstUserInformation',
      success: (res) => {
        // 1. 获取 eventChannel
        const eventChannel = res.eventChannel;
        
        // 2. 发送数据
        eventChannel.emit('UserReg', {
          phoneNumber: phoneNumber.value,
          password: password_one.value,
        });
      }
    })
  } else {
    if(!isNumberReal.value && isPasswordValid.value && isPasswordSame.value && isCheck.value===false) {
      uni.showToast({
        title: '请同意用户协议和隐私协议',
        icon: 'none',
        duration: 500,
        position: 'top'
      });
    }
  }
}
</script>

<style lang="scss" scoped>
.background {
  padding-top: 100rpx;
  min-height: 100vh;
  width: 100%;

  .title {
    color: #04ae34;
    display: flex;
    justify-content: center;
    font-size: 50rpx;
    margin-bottom: 20rpx;
  }

  .subtitle {
    color: #101010;
    display: flex;
    justify-content: center;
    margin-bottom: 60rpx;
  }

  .subBackground {
    background: #fff;
    padding: 20rpx;
    margin: 0 30rpx;
    border-radius: 27rpx;
    border: 1px solid #bbbbbb;

    .inner {
      padding: 20rpx;
    }

    .error-tip {
      color: red;
      font-size: 24rpx;
      margin-top: 10rpx;
      min-height: 30rpx;
    }

    .tip {
      margin: 20rpx 0 10rpx;
      padding: 0 10rpx;
      font-weight: bold;
    }

    .next {
      background: #bbbbbb;
      font-size: 30rpx;
      width: 585rpx;
      height: 80rpx;
      border-radius: 40rpx;
      margin: 40rpx auto;
      display: block;
    }

    .next-active {
      background: #04ae34;
    }

    .reg-bar {
      display: flex;
      justify-content: flex-end;
      padding: 0 20rpx 20rpx;

      .reg-link {
        color: #04ae34;
        font-size: 28rpx;
      }
    }

    .read {
      display: flex;
      align-items: center;
      padding: 0 20rpx 30rpx;

      .icon-wrapper {
        margin-right: 12rpx;
        display: inline-flex;
        align-items: center;
      }

      .link-text {
        color: #04ae34;
        margin: 0 4rpx;
      }
    }
  }
}
</style>