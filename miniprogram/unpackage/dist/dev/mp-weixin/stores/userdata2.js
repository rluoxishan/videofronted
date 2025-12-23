"use strict";
const common_vendor = require("../common/vendor.js");
const useUserDataStore = common_vendor.defineStore("userData", {
  state: () => ({
    token: null,
    userInfo: null,
    name: null,
    avatar_url: null,
    current_isLiked: null,
    current_isCollected: null
  }),
  actions: {
    // ✅ 正确：设置 token
    setToken(data) {
      this.token = data;
    },
    setUserInfo(data) {
      this.userInfo = data;
    },
    setname(data) {
      this.name = data;
    },
    setavatarUrl(data) {
      this.avatar_url = data;
    },
    setCurrentIsliked(data) {
      this.current_isLiked = data;
    },
    setCurrentIscollected(data) {
      this.current_isCollected = data;
    },
    // ✅ 修正：清空 token（原方法名和逻辑都不匹配）
    clearToken() {
      this.token = null;
    }
    // 如果未来要支持 profile，再添加相关字段和方法
    // 比如：
    // clearAll() {
    //   this.token = null
    //   this.profile = null
    // }
  }
});
exports.useUserDataStore = useUserDataStore;
//# sourceMappingURL=../../.sourcemap/mp-weixin/stores/userdata2.js.map
