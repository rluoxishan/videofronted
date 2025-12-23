<template>
  <view class="container">
    <!-- 主界面 -->
    <view class="content">
      <text>这是主界面内容</text>
      <button class="btn" @tap="showActionSheet">点击弹出选项</button>
    </view>

    <!-- 底部操作菜单 -->
    <view v-if="showBottomSheet" class="bottom-sheet">
      <!-- 蒙版 -->
      <view class="mask" @tap="hideBottomSheet"></view>
      
      <!-- 操作选项 -->
      <view class="sheet-content">
        <view class="sheet-item delete" @tap="showConfirmDialog">
          <text>删除</text>
        </view>
        <view class="sheet-item cancel" @tap="hideBottomSheet">
          <text>取消</text>
        </view>
      </view>
    </view>

    <!-- 确认对话框 -->
    <view v-if="showConfirm" class="confirm-dialog">
      <!-- 蒙版 -->
      <view class="mask" @tap="hideConfirmDialog"></view>
      
      <!-- 对话框内容 -->
      <view class="dialog-content">
        <text class="dialog-title">确认删除</text>
        <text class="dialog-message">确定要删除此项吗？删除后不可恢复</text>
        
        <view class="dialog-buttons">
          <view class="dialog-btn cancel-btn" @tap="hideConfirmDialog">
            <text>取消</text>
          </view>
          <view class="dialog-btn confirm-btn" @tap="handleDelete">
            <text>确定删除</text>
          </view>
        </view>
      </view>
    </view>
  </view>
</template>

<script setup>
import { ref } from 'vue'

// 响应式状态
const showBottomSheet = ref(false)
const showConfirm = ref(false)

// 显示底部操作菜单
const showActionSheet = () => {
  showBottomSheet.value = true
}

// 隐藏底部操作菜单
const hideBottomSheet = () => {
  showBottomSheet.value = false
}

// 显示确认对话框
const showConfirmDialog = () => {
  showBottomSheet.value = false
  setTimeout(() => {
    showConfirm.value = true
  }, 300)
}

// 隐藏确认对话框
const hideConfirmDialog = () => {
  showConfirm.value = false
}

// 处理删除操作
const handleDelete = () => {
  hideConfirmDialog()
  // 这里执行实际的删除操作
  uni.showToast({
    title: '删除成功',
    icon: 'success'
  })
  console.log('执行删除操作')
}
</script>

<style lang="scss">
.container {
  width: 100%;
  min-height: 100vh;
  background-color: #f5f5f5;
}

.content {
  padding: 40rpx;
  text-align: center;
  
  .btn {
    margin-top: 40rpx;
    background-color: #007aff;
    color: white;
    border-radius: 10rpx;
  }
}

// 蒙版样式
.mask {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background-color: rgba(0, 0, 0, 0.5);
  z-index: 998;
}

// 底部操作菜单
.bottom-sheet {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 999;
  display: flex;
  flex-direction: column;
  justify-content: flex-end;
  
  .sheet-content {
    background-color: #fff;
    border-radius: 20rpx 20rpx 0 0;
    padding: 20rpx;
    z-index: 1000;
    
    .sheet-item {
      padding: 30rpx;
      text-align: center;
      font-size: 32rpx;
      border-bottom: 1rpx solid #f0f0f0;
      
      &:last-child {
        border-bottom: none;
        margin-top: 10rpx;
        border-radius: 10rpx;
      }
      
      &.delete {
        color: #ff3b30;
      }
      
      &.cancel {
        background-color: #f0f0f0;
      }
    }
  }
}

// 确认对话框
.confirm-dialog {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  z-index: 1001;
  display: flex;
  align-items: center;
  justify-content: center;
  
  .dialog-content {
    width: 80%;
    max-width: 600rpx;
    background-color: #fff;
    border-radius: 20rpx;
    padding: 40rpx;
    z-index: 1002;
    
    .dialog-title {
      display: block;
      font-size: 36rpx;
      font-weight: bold;
      text-align: center;
      margin-bottom: 20rpx;
    }
    
    .dialog-message {
      display: block;
      font-size: 28rpx;
      color: #666;
      text-align: center;
      margin-bottom: 40rpx;
    }
    
    .dialog-buttons {
      display: flex;
      justify-content: space-between;
      
      .dialog-btn {
        flex: 1;
        padding: 20rpx;
        text-align: center;
        border-radius: 10rpx;
        font-size: 32rpx;
        
        &.cancel-btn {
          background-color: #f0f0f0;
          margin-right: 20rpx;
        }
        
        &.confirm-btn {
          background-color: #ff3b30;
          color: white;
          margin-left: 20rpx;
        }
      }
    }
  }
}
</style>