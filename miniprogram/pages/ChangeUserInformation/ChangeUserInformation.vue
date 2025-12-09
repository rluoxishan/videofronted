<template>
  <view class="container">
    <!-- 顶部图片，使用接收到的背景图片 -->
    <image class="header-image" :src="backgroundImage" mode="widthFix"></image>
    
    <!-- 圆形头像，使用接收到的头像 -->
    <view class="avatar-container">
      <image class="avatar" :src="avatarImage" mode="aspectFill"></image>
    </view>
    
    <!-- 表单区域 -->
    <view class="form-container">
      <uni-forms ref="formRef" :modelValue="formData" :rules="rules">
        <!-- 名字 -->
        <uni-forms-item label="名字" name="name">
          <uni-easyinput 
            type="text" 
            v-model="formData.name" 
            placeholder="请输入名字"
            :inputBorder="false"
            :clearable="false"
          />
        </uni-forms-item>
        
        <!-- 性别 -->
        <uni-forms-item label="性别" name="gender">
          <radio-group @change="genderChange" class="gender-group">
            <label class="gender-label">
              <radio value="男" :checked="formData.gender === '男'" color="#007AFF" />
              <text>男</text>
            </label>
            <label class="gender-label">
              <radio value="女" :checked="formData.gender === '女'" color="#007AFF" />
              <text>女</text>
            </label>
          </radio-group>
        </uni-forms-item>
        
        <!-- 签名 -->
        <uni-forms-item label="签名" name="signature">
          <uni-easyinput 
            type="text" 
            v-model="formData.signature" 
            placeholder="介绍喜好"
            :inputBorder="false"
            :clearable="false"
          />
        </uni-forms-item>
        
        <!-- 生日 -->
        <uni-forms-item label="生日" name="birthday">
          <picker mode="date" :value="formData.birthday" @change="birthdayChange">
            <view class="birthday-picker">
              {{ formData.birthday || '请选择生日' }}
            </view>
          </picker>
        </uni-forms-item>
        
        <!-- 所在地 -->
        <uni-forms-item label="所在地" name="location">
          <uni-easyinput 
            type="text" 
            v-model="formData.location" 
            placeholder="请输入所在地"
            :inputBorder="false"
            :clearable="false"
          />
        </uni-forms-item>
      </uni-forms>
      
      <!-- 确定按钮 -->
      <button class="submit-btn" type="primary" @click="submitForm">确定</button>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

// 表单引用
const formRef = ref(null)

// 图片路径（使用默认值，会在 onLoad 中更新）
const backgroundImage = ref('/static/background.jpg')
const avatarImage = ref('/static/avatar.jpg')

// 表单数据（初始为空，会在 onLoad 中填充）
const formData = reactive({
  name: '',
  gender: '男',
  signature: '',
  birthday: '2000-01-01',
  location: '中国'
})

// 存储从上一个页面传递过来的额外数据（如手机号、密码）
const extraData = reactive({
  phoneNumber: '',
  password: ''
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
  gender: {
    rules: [{
      required: true,
      errorMessage: '请选择性别'
    }]
  }
  // 移除了其他字段的验证规则
})

// 页面加载时执行
onLoad((options) => {
  console.log('页面参数:', options)
  
  // 通过 eventChannel 接收数据，兼容微信小程序
  const pages = getCurrentPages()
  if (pages && pages.length > 0) {
    const currentPage = pages[pages.length - 1]
    if (currentPage && currentPage.eventChannel) {
      const eventChannel = currentPage.eventChannel
      eventChannel.on('UserReg', (data) => {
        console.log('收到注册数据:', data)
        
        // 更新图片路径
        if (data.background_image) {
          backgroundImage.value = data.background_image
        }
        if (data.avatar) {
          avatarImage.value = data.avatar
        }
        
        // 存储额外数据（手机号、密码等）
        if (data.phoneNumber) {
          extraData.phoneNumber = data.phoneNumber
        }
        if (data.password) {
          extraData.password = data.password
        }
        
        // 将接收到的数据填充到表单中
        if (data.name) formData.name = data.name
        if (data.gender) formData.gender = data.gender
        if (data.signature) formData.signature = data.signature || ''
        if (data.birthday) formData.birthday = data.birthday
        if (data.location) formData.location = data.location
        
        console.log('更新后的表单数据:', formData)
        console.log('额外数据:', extraData)
        console.log('背景图片:', backgroundImage.value)
        console.log('头像:', avatarImage.value)
      })
    }
  }
})

// 性别选择变化
const genderChange = (e) => {
  formData.gender = e.detail.value
}

// 生日选择变化
const birthdayChange = (e) => {
  formData.birthday = e.detail.value
}

// 提交表单
const submitForm = async () => {
  try {
    // 只验证用户名和性别
    const validateFields = ['name', 'gender']
    await formRef.value.validate(validateFields)
    
    // 合并表单数据和额外数据
    const completeData = {
      ...formData,
      ...extraData,
      background_image: backgroundImage.value,
      avatar: avatarImage.value
    }
    
    console.log('完整表单数据:', completeData)
    
    uni.showToast({
      title: '提交成功',
      icon: 'success',
      duration: 2000
    })
    
    // 可以选择将数据传递回上一个页面，兼容微信小程序
    const pages = getCurrentPages()
    if (pages && pages.length > 0) {
      const currentPage = pages[pages.length - 1]
      if (currentPage && currentPage.eventChannel) {
        const eventChannel = currentPage.eventChannel
        // 返回完整数据，包括从上一个页面接收的和当前页面修改的
        eventChannel.emit('UserRegSuccess', completeData)
      }
    }
    
    // 延迟返回上一页
    setTimeout(() => {
      uni.navigateBack()
    }, 2000)
  } catch (err) {
    console.log('表单验证失败:', err)
    uni.showToast({
      title: '请填写姓名和选择性别',
      icon: 'none',
      duration: 2000
    })
  }
}

// 如果需要，也可以在组件挂载后执行某些操作
onMounted(() => {
  console.log('组件已挂载')
})
</script>

<style scoped>
/* 移除背景色设置，使用全局默认背景 */
.container {
  min-height: 100vh;
}

/* 顶部图片样式 */
.header-image {
  width: 100%;
  height: 300rpx;
  display: block;
}

/* 头像容器 */
.avatar-container {
  display: flex;
  justify-content: center;
  margin-top: -60rpx;
  margin-bottom: 40rpx;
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
}

/* 表单容器 */
.form-container {
  background-color: #FFFFFF;
  margin: 0 30rpx;
  border-radius: 20rpx;
  padding: 40rpx 30rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

/* 性别选择样式 */
.gender-group {
  display: flex;
  padding: 20rpx 0;
}

.gender-label {
  display: flex;
  align-items: center;
  margin-right: 60rpx;
}

.gender-label text {
  margin-left: 10rpx;
  font-size: 28rpx;
}

/* 生日选择器样式 */
.birthday-picker {
  padding: 20rpx 0;
  font-size: 28rpx;
  color: #333;
}

/* 提交按钮 */
.submit-btn {
  margin-top: 60rpx;
  height: 80rpx;
  line-height: 80rpx;
  border-radius: 40rpx;
  background-color: #007AFF;
  color: #FFFFFF;
  font-size: 32rpx;
}
</style>