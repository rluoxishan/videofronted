<template>
	<view class="page-container">
	
		<WorkDetail :workInfo="workInfo" :type="type" ></WorkDetail>
		

	</view>
</template>

<script setup>


	// const id = computed(() => props.workInfo.id)
	// const content = computed(() => props.workInfo.content)
	// const tags = computed(() => props.workInfo.tags || [])
	// const resources = computed(() => props.workInfo.resources)
	// const publisher = computed(() => props.workInfo.publisher)
	// const publish_time = computed(() => props.workInfo.publish_time)
	// // const status = computed(()=>props.workInfo.status)
	// const like_count = computed(() => props.workInfo.like_count)
	// const comment_count = computed(() => props.workInfo.comment_count)
	// const collect_count = computed(() => props.workInfo.collect_count)
	// const view_count = computed(() => props.workInfo.view_count)
	// const userId =publisher.value.id
	
	import {
		computed,
		ref,
		onMounted
	} from "vue";
	import {
	  onLoad // 👈 ��uni-app 导入
	} from '@dcloudio/uni-app'; // 👈 必须导入
	
	const workInfo = ref({})
	onLoad((e)=>{
		workInfo.value = uni.getStorageSync(e.storageKey);
		console.log("Get information")
		console.log(workInfo.value)
		uni.removeStorageSync(e.storageKey);
	})
	onMounted(async () => {
		// 监听全局事件
		uni.$on('show-comment-box', () => {
			isCommentBoxVisible.value = true;
		});
		
		uni.$on('hide-comment-box', () => {
			isCommentBoxVisible.value = false;
		});
	});
	
	
	
	
	
	// const avatarUrl = ref('')
	// const name = ref('')
	// const resources = ref([])
	// const tags = ref([])
	// const like_count = ref(0)
	// const collect_count = ref(0)
	// const comment_count = ref(0)
</script>

<style>

</style>