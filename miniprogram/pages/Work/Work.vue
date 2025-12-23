<template>
	<view class="WorkConten">
		<postCard :workInfo="workInfo"></postCard>
	</view>

</template>

<script setup>
	import {
		computed,
		ref,
		onMounted
	} from "vue";
	import {
		onLoad
	} from "@dcloudio/uni-app"


	const workInfo = ref({})
	onLoad((options) => {
	  if (options.storageKey) {
	    workInfo.value = uni.getStorageSync(options.storageKey);
		
	    console.log('接收到的对象:', workInfo.value);
	    
	    setTimeout(() => {
	      uni.removeStorageSync(options.storageKey);
	    }, 1000);
	  }
	});
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
	
</script>

<style scoped>

</style>