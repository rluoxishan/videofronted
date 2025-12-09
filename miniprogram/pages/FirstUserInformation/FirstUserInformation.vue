<template>
  <!-- 模板部分保持不变 -->
  <view class="container">
    <!-- 顶部图片 -->
    <image class="header-image" src="/static/background.jpg" mode="widthFix"></image>
    
    <!-- 圆形头像 -->
    <view class="avatar-container">
      <image class="avatar" src="/static/avatar.jpg" mode="aspectFill"></image>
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
import { ref, reactive} from 'vue'
import {onLoad} from "@dcloudio/uni-app"
// 生成随机6位数字的函数
const generateRandomSixDigit = () => {
  return Math.floor(100000 + Math.random() * 900000).toString()
}

// 表单引用
const formRef = ref(null)

// 表单数据
const formData = reactive({
  name: '用户' + generateRandomSixDigit(),
  gender: '男'
})

// 存储从上一个页面传递过来的额外数据
const extraData = reactive({
  phoneNumber: '',
  password: ''
})

// 表单验证规则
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

// 页面加载时接收参数
onLoad((e) => {
    extraData.phoneNumber = e.phone
    extraData.password = e.password
    console.log('接收到的注册数据:', extraData)
})

// 性别选择变化
const genderChange = (e) => {
  formData.gender = e.detail.value
}

// 提交表单
const submitForm = async () => {
  try {
    // 验证表单
    const validateFields = ['name', 'gender']
    await formRef.value.validate(validateFields)
    
    // 检查是否获取到注册数据
    if (!extraData.phoneNumber || !extraData.password) {
      uni.showToast({
        title: '注册信息缺失',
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
    
    // 调用注册接口
    await requestRegister(registerData)
    
  } catch (err) {
    console.log('表单验证失败:', err)
    uni.showToast({
      title: '请填写姓名和选择性别',
      icon: 'none',
      duration: 2000
    })
  }
}

// 注册请求函数
async function requestRegister(registerData) {
  uni.showLoading({ title: '注册中...', mask: true })

  try {
    // 发起请求（注意：uni.request 返回 [err, res]）
    const [err, res] = await uni.request({
      url: "/register", // 修改为您的注册接口地址
      method: 'POST',
      data: registerData, // 将数据放在 data 中，而不是 header
      header: {
        'Content-Type': 'application/json' // 设置请求头为 JSON 格式
      },
      timeout: 5000
    })

    uni.hideLoading()

    // 网络层错误（如超时、断网）
    if (err) {
      console.error('请求失败:', err)
      uni.showToast({ 
        title: '网络错误，请重试', 
        icon: 'none',
        duration: 2000
      })
      return
    }

    // 业务逻辑判断
    const data = res.data

    if (data.code === 200) {
      uni.showToast({
        title: data.message || '注册成功',
        icon: 'success',
        duration: 1000
      })
      
      // 存储用户信息到本地（如果需要）
      if (data.data) {
        uni.setStorageSync('userInfo', data.data)
      }
      
      // 跳转到首页
      setTimeout(() => {
        // 判断是否是 tabBar 页面
        const pages = getCurrentPages()
        if (pages.length > 0) {
          uni.switchTab({ 
            url: '/pages/index/index' 
          })
        } else {
          uni.navigateTo({ 
            url: '/pages/index/index' 
          })
        }
      }, 1000)
    } else if (data.code === 409) {
      uni.showToast({
        title: data.message || '手机号已存在',
        icon: 'none',
        duration: 1500
      })
    } else {
      // 其他错误码
      uni.showToast({
        title: data.message || '操作失败',
        icon: 'none',
        duration: 1500
      })
    }

  } catch (e) {
    uni.hideLoading()
    console.error('未知异常:', e)
    uni.showToast({ 
      title: '系统异常', 
      icon: 'none',
      duration: 2000
    })
  }
}
</script>

<style scoped>
/* 样式保持不变 */
.container {
  min-height: 100vh;
  background-color: #f5f5f5;
}

.header-image {
  width: 100%;
  height: 300rpx;
  display: block;
}

.avatar-container {
  display: flex;
  justify-content: center;
  margin-top: -60rpx;
  margin-bottom: 40rpx;
  position: relative;
  z-index: 10;
}

.avatar {
  width: 120rpx;
  height: 120rpx;
  border-radius: 50%;
  border: 4rpx solid #FFFFFF;
  background-color: #FFFFFF;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.1);
}

.form-container {
  background-color: #FFFFFF;
  margin: 0 30rpx;
  border-radius: 20rpx;
  padding: 40rpx 30rpx;
  box-shadow: 0 4rpx 12rpx rgba(0, 0, 0, 0.05);
}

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