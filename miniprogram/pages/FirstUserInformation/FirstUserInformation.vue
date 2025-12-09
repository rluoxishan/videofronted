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
      </uni-forms>
      
      <!-- 确定按钮 -->
      <button class="submit-btn" type="primary" @click="submitForm">确定</button>
    </view>
  </view>
</template>

<script setup>
import { ref, reactive, onMounted } from 'vue'
import { onLoad } from '@dcloudio/uni-app'

// 生成随机6位数字的函数
const generateRandomSixDigit = () => {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

// 表单引用
const formRef = ref(null)

// 图片路径（使用默认值，会在 onLoad 中更新）
const backgroundImage = ref('/static/background.jpg')
const avatarImage = ref('/static/avatar.jpg')

// 表单数据（使用随机6位数字作为初始用户名）
const formData = reactive({
  name: '用户' + generateRandomSixDigit(), // 默认用户名为"用户+随机6位数字"
  gender: '男'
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
        // 如果接收到的数据中有名字，使用接收到的；否则保持默认
        if (data.name && data.name.trim() !== '') {
          formData.name = data.name
        }
        if (data.gender) {
          formData.gender = data.gender
        }
        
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

// 提交表单到后端
const submitForm = async () => {
  try {
    // 只验证用户名和性别
    const validateFields = ['name', 'gender']
    await formRef.value.validate(validateFields)
    
    // 检查是否有手机号和密码（从上一个页面传递过来）
    if (!extraData.phoneNumber || !extraData.password) {
      uni.showToast({
        title: '缺少注册信息',
        icon: 'none',
        duration: 2000
      })
      return
    }
    
    // 准备发送到后端的数据
    const registerData = {
      phone: extraData.phoneNumber,
      password: extraData.password,
      username: formData.name,
      gender: formData.gender
    }
    
    console.log('发送到后端的注册数据:', registerData)
    
    // 显示加载中提示
    uni.showLoading({
      title: '注册中...',
      mask: true
    })
    
    // 发送POST请求到注册接口
    uni.request({
      url: 'https://你的服务器地址/register', // 请替换为你的实际接口地址
      method: 'POST',
      data: registerData,
      header: {
        'Content-Type': 'application/json'
      },
      success: (res) => {
        uni.hideLoading()
        console.log('注册接口返回:', res.data)
        
        if (res.statusCode === 200) {
          const responseData = res.data
          
          if (responseData.code === 200) {
            // 注册成功
            uni.showToast({
              title: '注册成功',
              icon: 'success',
              duration: 2000
            })
            
            // 跳转到首页
            setTimeout(() => {
              uni.switchTab({
                url: '/pages/index/index' // 请替换为你的首页路径
              })
            }, 2000)
            
          } else if (responseData.code === 409) {
            // 手机号已存在
            uni.showToast({
              title: '该手机号已注册',
              icon: 'none',
              duration: 2000
            })
          } else {
            // 其他错误
            uni.showToast({
              title: responseData.message || '注册失败',
              icon: 'none',
              duration: 2000
            })
          }
        } else {
          uni.showToast({
            title: '网络请求失败',
            icon: 'none',
            duration: 2000
          })
        }
      },
      fail: (err) => {
        uni.hideLoading()
        console.log('注册请求失败:', err)
        uni.showToast({
          title: '网络连接失败',
          icon: 'none',
          duration: 2000
        })
      }
    })
    
    // 已删除返回上一个页面的代码
    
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