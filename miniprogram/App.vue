<script>
export default {
  onLaunch: function() {
    // 新增这行代码：设置全局基础URL
    uni.$baseURL = 'http://localhost:8080';
	// uni.$baseURL = 'http://26.238.21.224:8080'
    console.log('App Launch')
    console.log('基础URL已设置:', uni.$baseURL)
  },
  onShow: function() {
    console.log('App Show')
  },
  onHide: function() {
    console.log('App Hide')
  }
}
</script>

<style>
	/*每个页面公共css */
	page{
		background-color: #efefef;
	}
</style>