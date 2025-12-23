"use strict";
const common_vendor = require("../../common/vendor.js");
if (!Array) {
  const _easycom_postCard2 = common_vendor.resolveComponent("postCard");
  _easycom_postCard2();
}
const _easycom_postCard = () => "../../components/postCard/postCard.js";
if (!Math) {
  _easycom_postCard();
}
const _sfc_main = {
  __name: "Work",
  setup(__props) {
    const workInfo = common_vendor.ref({});
    common_vendor.onLoad((options) => {
      if (options.storageKey) {
        workInfo.value = common_vendor.index.getStorageSync(options.storageKey);
        common_vendor.index.__f__("log", "at pages/Work/Work.vue:24", "接收到的对象:", workInfo.value);
        setTimeout(() => {
          common_vendor.index.removeStorageSync(options.storageKey);
        }, 1e3);
      }
    });
    return (_ctx, _cache) => {
      return {
        a: common_vendor.p({
          workInfo: workInfo.value
        })
      };
    };
  }
};
wx.createPage(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/Work/Work.js.map
