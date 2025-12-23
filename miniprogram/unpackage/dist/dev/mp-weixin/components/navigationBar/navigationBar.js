"use strict";
const common_vendor = require("../../common/vendor.js");
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  _easycom_uni_icons2();
}
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  _easycom_uni_icons();
}
const _sfc_main = {
  __name: "navigationBar",
  props: {
    father_index: {
      type: Number,
      default: 0
    }
  },
  setup(__props) {
    const pages = common_vendor.ref([
      { text: "首页", url: "/pages/index/index", icon: "home" },
      { text: "发布", url: "/pages/PascalCase/PascalCase", icon: "plusempty" },
      { text: "我", url: "/pages/User/User", icon: "person" }
    ]);
    function handleNavClick(index) {
      common_vendor.index.navigateTo({
        url: pages.value[index].url
      });
    }
    return (_ctx, _cache) => {
      return {
        a: common_vendor.f(pages.value, (item, index, i0) => {
          return {
            a: "8b9227cc-0-" + i0,
            b: common_vendor.p({
              type: item.icon,
              size: "20",
              color: index === __props.father_index ? "#007AFF" : "#666"
            }),
            c: common_vendor.t(item.text),
            d: common_vendor.n({
              "active": index === __props.father_index
            }),
            e: index,
            f: common_vendor.o(($event) => handleNavClick(index), index)
          };
        })
      };
    };
  }
};
wx.createComponent(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/navigationBar/navigationBar.js.map
