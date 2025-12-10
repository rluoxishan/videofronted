"use strict";
const common_vendor = require("../../common/vendor.js");
if (!Array) {
  const _easycom_uni_easyinput2 = common_vendor.resolveComponent("uni-easyinput");
  _easycom_uni_easyinput2();
}
const _easycom_uni_easyinput = () => "../../uni_modules/uni-easyinput/components/uni-easyinput/uni-easyinput.js";
if (!Math) {
  (_easycom_uni_easyinput + uniIcons)();
}
const uniIcons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
const _sfc_main = {
  __name: "UserInfo",
  setup(__props) {
    const phoneReg = /^[1]([3-9])\d{9}$/;
    const phoneNumber = common_vendor.ref("");
    const password = common_vendor.ref("");
    const isCheck = common_vendor.ref(false);
    const isNumberReal = common_vendor.computed(
      () => !phoneReg.test(phoneNumber.value) && phoneNumber.value.length > 0
    );
    const isPassword = common_vendor.computed(() => password.value.length >= 6);
    const clickCheck = () => {
      isCheck.value = !isCheck.value;
    };
    const canDoNext = common_vendor.computed(
      () => !isNumberReal.value && isPassword.value && isCheck.value
    );
    async function request() {
      if (!canDoNext.value)
        return;
      try {
        const [err, res] = await common_vendor.index.request({
          url: "/login",
          method: "POST",
          data: {
            phone: phoneNumber.value,
            // 如果是 ref，加 .value
            password: password.value,
            user_type: "user"
          },
          timeout: 5e3
        });
        common_vendor.index.hideLoading();
        if (err) {
          common_vendor.index.__f__("error", "at pages/UserInfo/UserInfo.vue:104", "请求失败:", err);
          common_vendor.index.showToast({ title: "网络错误，请重试", icon: "none" });
          return;
        }
        const data = res.data;
        if (data.code === 200) {
          common_vendor.index.showToast({
            title: data.message || "登录成功",
            icon: "success",
            duration: 1e3
          });
          setTimeout(() => {
            common_vendor.index.switchTab({ url: "/pages/index/index" });
          }, 1e3);
        } else if (data.code === 400) {
          common_vendor.index.showToast({
            title: data.message || "登录失败",
            icon: "none",
            duration: 1500
          });
        } else {
          common_vendor.index.showToast({
            title: data.message || "操作失败",
            icon: "none",
            duration: 1500
          });
        }
      } catch (e) {
        common_vendor.index.hide_LOADING();
        common_vendor.index.__f__("error", "at pages/UserInfo/UserInfo.vue:139", "未知异常:", e);
        common_vendor.index.showToast({ title: "系统异常", icon: "none" });
      }
    }
    function Onclick() {
      request();
    }
    return (_ctx, _cache) => {
      return {
        a: common_vendor.o(($event) => phoneNumber.value = $event),
        b: common_vendor.p({
          placeholder: "请输入手机号",
          type: "number",
          modelValue: phoneNumber.value
        }),
        c: isNumberReal.value,
        d: common_vendor.o(($event) => password.value = $event),
        e: common_vendor.p({
          type: "password",
          placeholder: "请输入密码",
          modelValue: password.value
        }),
        f: common_vendor.n(canDoNext.value ? "nextTwo" : "next"),
        g: common_vendor.o(Onclick),
        h: common_vendor.p({
          type: "checkbox",
          size: "30",
          color: isCheck.value ? "#04AE34" : "#bbbbbb"
        }),
        i: common_vendor.o(clickCheck)
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-b54bb566"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/UserInfo/UserInfo.js.map
