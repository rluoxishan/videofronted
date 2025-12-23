"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_userData = require("../../stores/userData.js");
const _sfc_main = {
  __name: "searchUser",
  props: {
    userInfo: {
      type: Object,
      required: true
    }
  },
  setup(__props) {
    const store = stores_userData.useUserDataStore();
    const token = common_vendor.computed(() => store.token);
    const props = __props;
    const userInfoState = common_vendor.ref({});
    common_vendor.onMounted(() => {
      userInfoState.value = { ...props.userInfo };
    });
    common_vendor.watch(() => props.userInfo, (newVal) => {
      userInfoState.value = { ...newVal };
    }, { immediate: true });
    const id = common_vendor.computed(() => userInfoState.value.id);
    const nickname = common_vendor.computed(() => userInfoState.value.nickname);
    common_vendor.computed(() => userInfoState.value.gender);
    const avatar = common_vendor.computed(() => userInfoState.value.avatar);
    common_vendor.computed(() => userInfoState.value.status);
    const fancount = common_vendor.computed(() => userInfoState.value.fancount);
    const isfollow = common_vendor.computed(() => userInfoState.value.isfollow);
    const follow_content = common_vendor.computed(() => {
      return isfollow.value ? "已关注" : "关注";
    });
    async function handleClick() {
      const operation = !isfollow.value;
      try {
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/user/follow`,
          // url: "http://localhost:8080/user/follow",
          method: "POST",
          header: {
            Authorization: token.value
          },
          data: {
            target_user_id: id.value,
            operation
          }
        });
        const r = res.data;
        common_vendor.index.__f__("log", "at components/searchUser/searchUser.vue:72", "关注");
        common_vendor.index.__f__("log", "at components/searchUser/searchUser.vue:73", r);
        if (r.code == 200) {
          userInfoState.value.fancount = r.data.follow_count;
          userInfoState.value.isfollow = r.data.is_followed;
          common_vendor.index.showToast({
            title: r.msg,
            icon: "success"
          });
        }
      } catch (e) {
        common_vendor.index.__f__("error", "at components/searchUser/searchUser.vue:84", e);
      }
    }
    return (_ctx, _cache) => {
      return {
        a: avatar.value || "/static/default-avatar.png",
        b: common_vendor.t(nickname.value),
        c: common_vendor.t(fancount.value),
        d: common_vendor.t(follow_content.value),
        e: common_vendor.o(handleClick),
        f: common_vendor.n({
          "active": !isfollow.value
        })
      };
    };
  }
};
wx.createComponent(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/searchUser/searchUser.js.map
