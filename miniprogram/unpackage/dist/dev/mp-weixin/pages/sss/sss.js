"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  __name: "sss",
  setup(__props) {
    const showBottomSheet = common_vendor.ref(false);
    const showConfirm = common_vendor.ref(false);
    const showActionSheet = () => {
      showBottomSheet.value = true;
    };
    const hideBottomSheet = () => {
      showBottomSheet.value = false;
    };
    const showConfirmDialog = () => {
      showBottomSheet.value = false;
      setTimeout(() => {
        showConfirm.value = true;
      }, 300);
    };
    const hideConfirmDialog = () => {
      showConfirm.value = false;
    };
    const handleDelete = () => {
      hideConfirmDialog();
      common_vendor.index.showToast({
        title: "删除成功",
        icon: "success"
      });
      common_vendor.index.__f__("log", "at pages/sss/sss.vue:86", "执行删除操作");
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(showActionSheet),
        b: showBottomSheet.value
      }, showBottomSheet.value ? {
        c: common_vendor.o(hideBottomSheet),
        d: common_vendor.o(showConfirmDialog),
        e: common_vendor.o(hideBottomSheet)
      } : {}, {
        f: showConfirm.value
      }, showConfirm.value ? {
        g: common_vendor.o(hideConfirmDialog),
        h: common_vendor.o(hideConfirmDialog),
        i: common_vendor.o(handleDelete)
      } : {});
    };
  }
};
wx.createPage(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/sss/sss.js.map
