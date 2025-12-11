"use strict";
const common_vendor = require("../../common/vendor.js");
if (!Array) {
  const _easycom_uni_easyinput2 = common_vendor.resolveComponent("uni-easyinput");
  const _easycom_uni_file_picker2 = common_vendor.resolveComponent("uni-file-picker");
  (_easycom_uni_easyinput2 + _easycom_uni_file_picker2)();
}
const _easycom_uni_easyinput = () => "../../uni_modules/uni-easyinput/components/uni-easyinput/uni-easyinput.js";
const _easycom_uni_file_picker = () => "../../uni_modules/uni-file-picker/components/uni-file-picker/uni-file-picker.js";
if (!Math) {
  (_easycom_uni_easyinput + _easycom_uni_file_picker)();
}
const _sfc_main = {
  __name: "PascalCase",
  setup(__props) {
    const content = common_vendor.ref("");
    const imageStyles = common_vendor.ref({
      width: 140,
      height: 140,
      border: {
        color: "black",
        width: 1,
        style: "solid",
        radius: "8px"
      },
      background: "#f5f5f5"
    });
    const placeholderStyleString = common_vendor.ref("color: #999; font-size: 32rpx; line-height: 1.5");
    return (_ctx, _cache) => {
      return {
        a: common_vendor.o(($event) => content.value = $event),
        b: common_vendor.p({
          type: "textarea",
          autoHeight: true,
          inputBorder: false,
          placeholder: "这一刻的想法.......",
          placeholderStyle: placeholderStyleString.value,
          ["input-style"]: {
            "letter-spacing": "6px"
          },
          modelValue: content.value
        }),
        c: common_vendor.p({
          limit: "9",
          ["image-styles"]: imageStyles.value,
          mode: "grid"
        })
      };
    };
  }
};
wx.createPage(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/PascalCase/PascalCase.js.map
