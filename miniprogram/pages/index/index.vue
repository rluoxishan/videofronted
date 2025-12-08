<template>
	<view class="background">
		<text class="title">照片评论系统 </text>
		<view class="subtitle">分享美好瞬间，记录生活点滴</view>
		<view class="subBackground">
			<!-- //手机号输入 -->
		<view class="inner">
			<view class="tip">手机号</view>
				<uni-section  type="number" padding class="inputPhoneNumber">
							<uni-easyinput  
							v-model="phoneNumber" 
							focus 
							placeholder="请输入手机号" 
							@input="onInputNumber">
							</uni-easyinput>
				</uni-section>
				<view class="isNumberReal" v-show="isNumberReal">
					手机号输入不规范
				</view>
		
		
			<!-- 	//密码输入 -->
			<view class="tip">密码</view>
				<uni-section   type="line" padding>
							<uni-easyinput 
							type="password" 
							v-model="password" 
							placeholder="请输入密码">
							</uni-easyinput>
				</uni-section>
			
		</view>
		
		<navigator>
		<button 
		type="primary" 
		class="next" 
		:class="canDoNext?'nextTwo':'next'" >
		下一步
		</button>
		</navigator>
		

		<view class="reg-bar">
			<navigator url="/pages/demo1/demo1" class="reg-link">注册账号</navigator>
		</view>
		
		
		<text class="read">
			<uni-icons 
		type="checkbox" 
		size="30"  
		:color="isCheck ? '#04AE34':'#bbbbbb'"  
		@click="clickCheck">
			</uni-icons>
			我已阅读并同意
			<text style="color: #04AE34;">用户协议</text>
			<text>和</text>
			<text style="color: #04AE34;">隐私协议</text>
		</text>

		</view>
	</view>
</template>

<script setup>
	import {computed, ref} from "vue"
	const phoneReg = /^[1]([3-9])\d{9}$/ 
	const phoneNumber=ref("")
	const password=ref("")
	const isCheck=ref(false)
	const isNumberReal=computed(()=>!phoneReg.test(phoneNumber.value)&&phoneNumber.value.length)
	const isPassword=computed(()=>password.value.length>=6)
	const canDoNext=computed(()=>!isNumberReal.value&&isPassword.value)
	
	function clickCheck(){
		isCheck.value=!isCheck.value
	}

	
	
</script>

<style lang:scss scoped>
	.background{
		background: #efefef;
		padding-top: 100rpx;
		min-height:100vh ;
		width: 100%;
		
		.title{
			color: #04AE34;
			padding-top: 100rpx;
			  display: flex;
			  flex-direction: column;
			  align-items: center;
			  font-size: 50rpx;
			
		}
		.subtitle{
			color: #101010;
			display:flex;
			flex-direction: column;
			align-items: center;
		}
		
		.subBackground{
			background: #fff;
			padding: 20rpx;
			margin: 30rpx;
			border-radius: 27rpx;
			box-shadow: 0 5rpx 12rpx 0 #bbbbbb;
			border: 1px solid #bbbbbb;
			
			.inner{
				padding: 20rpx;
				margin: 20rpx;
			}
				
			.isNumberReal{
				color:red;
			}
			.next{
				background: #bbbbbb;
				font-size: 30rpx;
				width: 585rpx;
				height: 80rpx;
			}
			.nextTwo{
				background:#04AE34 ;
				font-size: 30rpx;
				width: 587rpx;
				height: 80rpx;
			}
			.tip{
				margin: 10rpx;
				padding:10rpx;
			}
			.reg-bar{
				display: flex;
				justify-content: flex-end;
				padding: 20rpx;
				.reg-link{
					color:#04AE34;
					
				}
			}
		}
		
		
	}
</style>
