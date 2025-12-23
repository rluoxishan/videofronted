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
  __name: "UserInformation",
  props: {
    userInfo: Object
  },
  setup(__props) {
    stores_userData.useUserDataStore();
    const props = __props;
    const name = common_vendor.computed(() => props.userInfo.nickname);
    const personalSignature = common_vendor.computed(() => props.userInfo.intro);
    const avatar_url = common_vendor.computed(() => props.userInfo.avatarUrl);
    const background_url = common_vendor.computed(() => props.userInfo.bgImageUrl);
    const likeCount = common_vendor.computed(() => props.userInfo.likeCount);
    const followCount = common_vendor.computed(() => props.userInfo.followCount);
    const fanCount = common_vendor.computed(() => props.userInfo.fanCount);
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
    function Onclick() {
      common_vendor.index.navigateTo({
        url: "/pages/ChangeUserInformation/ChangeUserInformation"
      });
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
        g: common_vendor.o(Onclick)
      };
    };
  }
};
wx.createComponent(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/UserInformation/UserInformation.js.map
