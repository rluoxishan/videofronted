"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_userData = require("../../stores/userData.js");
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  _easycom_uni_icons2();
}
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  _easycom_uni_icons();
}
const _sfc_main = {
  __name: "OtherInformation",
  props: {
    OtherInfo: Object
  },
  setup(__props) {
    const store = stores_userData.useUserDataStore();
    const token = common_vendor.computed(() => store.token);
    const props = __props;
    const otherInfoState = common_vendor.ref({});
    common_vendor.onMounted(() => {
      otherInfoState.value = { ...props.OtherInfo };
    });
    common_vendor.watch(() => props.OtherInfo, (newVal) => {
      otherInfoState.value = { ...newVal };
    }, { immediate: true });
    const id = common_vendor.computed(() => otherInfoState.value.id);
    const name = common_vendor.computed(() => otherInfoState.value.nickname);
    const personalSignature = common_vendor.computed(() => otherInfoState.value.intro);
    const avatar_url = common_vendor.computed(() => otherInfoState.value.avatarUrl);
    const background_url = common_vendor.computed(() => otherInfoState.value.bgImageUrl);
    const likeCount = common_vendor.computed(() => otherInfoState.value.likeCount);
    const followCount = common_vendor.computed(() => otherInfoState.value.followCount);
    const fanCount = common_vendor.computed(() => otherInfoState.value.fanCount);
    const isfollow = common_vendor.computed(() => otherInfoState.value.isfollow);
    const follow_content = common_vendor.computed(() => {
      return isfollow.value ? "已关注" : "关注";
    });
    const content_list = common_vendor.computed(() => [
      {
        num: likeCount.value,
        content: "点赞"
      },
      {
        num: followCount.value,
        content: "关注"
      },
      {
        num: fanCount.value,
        content: "粉丝"
      }
    ]);
    async function handleClick() {
      const operation = !isfollow.value;
      try {
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/user/follow`,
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
        common_vendor.index.__f__("log", "at components/OtherInformation/OtherInformation.vue:103", "关注");
        common_vendor.index.__f__("log", "at components/OtherInformation/OtherInformation.vue:104", r);
        if (r.code == 200) {
          otherInfoState.value.fanCount = r.data.follow_count;
          otherInfoState.value.isfollow = r.data.is_followed;
          common_vendor.index.showToast({
            title: r.msg,
            icon: "success"
          });
        }
      } catch (e) {
        common_vendor.index.__f__("error", "at components/OtherInformation/OtherInformation.vue:115", e);
      }
    }
    return (_ctx, _cache) => {
      return {
        a: common_vendor.p({
          type: "gear",
          size: "30",
          color: "#fff"
        }),
        b: avatar_url.value,
        c: common_vendor.t(name.value),
        d: `url(${background_url.value})`,
        e: common_vendor.f(content_list.value, (item, index, i0) => {
          return {
            a: common_vendor.t(item.num),
            b: common_vendor.t(item.content),
            c: index
          };
        }),
        f: common_vendor.t(personalSignature.value),
        g: common_vendor.t(follow_content.value),
        h: common_vendor.o(handleClick),
        i: common_vendor.n({
          "active": !isfollow.value
        })
      };
    };
  }
};
wx.createComponent(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/OtherInformation/OtherInformation.js.map
