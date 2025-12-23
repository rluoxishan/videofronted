"use strict";
const common_vendor = require("../../common/vendor.js");
if (!Array) {
  const _easycom_WorkDetail2 = common_vendor.resolveComponent("WorkDetail");
  _easycom_WorkDetail2();
}
const _easycom_WorkDetail = () => "../../components/WorkDetail/WorkDetail.js";
if (!Math) {
  _easycom_WorkDetail();
}
const _sfc_main = {
  __name: "UserWork",
  setup(__props) {
    const workInfo = common_vendor.ref({});
    common_vendor.onLoad((e) => {
      workInfo.value = common_vendor.index.getStorageSync(e.storageKey);
      common_vendor.index.__f__("log", "at pages/UserWork/UserWork.vue:38", "Get information");
      common_vendor.index.__f__("log", "at pages/UserWork/UserWork.vue:39", workInfo.value);
      common_vendor.index.removeStorageSync(e.storageKey);
    });
    common_vendor.onMounted(async () => {
      common_vendor.index.$on("show-comment-box", () => {
        isCommentBoxVisible.value = true;
      });
      common_vendor.index.$on("hide-comment-box", () => {
        isCommentBoxVisible.value = false;
      });
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.p({
          workInfo: workInfo.value,
          type: _ctx.type
        })
      };
    };
  }
};
wx.createPage(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/UserWork/UserWork.js.map
