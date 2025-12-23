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
  __name: "UserRegistration",
  setup(__props) {
    function hashMD5(str) {
      return common_vendor.CryptoJS.MD5(str).toString();
    }
    const PHONE_REG = /^[1][3-9]\d{9}$/;
    const phoneNumber = common_vendor.ref("");
    const password_one = common_vendor.ref("");
    const password_two = common_vendor.ref("");
    const isCheck = common_vendor.ref(false);
    const isNumberReal = common_vendor.computed(() => {
      return phoneNumber.value.length > 0 && !PHONE_REG.test(phoneNumber.value);
    });
    const isPasswordValid = common_vendor.computed(() => {
      return password_one.value.length >= 6 && password_two.value.length >= 6;
    });
    const isPasswordSame = common_vendor.computed(() => {
      return password_one.value === password_two.value;
    });
    const canDoNext = common_vendor.computed(() => {
      return !isNumberReal.value && isPasswordValid.value && isPasswordSame.value && isCheck.value;
    });
    const toggleAgreement = () => {
      isCheck.value = !isCheck.value;
    };
    const handleNextClick = () => {
      if (canDoNext.value) {
        const hashedPwd = hashMD5(password_one.value);
        common_vendor.index.__f__("log", "at pages/UserRegistration/UserRegistration.vue:120", "注册加密后密码：", hashedPwd);
        common_vendor.index.navigateTo({
          url: `/pages/FirstUserInformation/FirstUserInformation?phone=${phoneNumber.value}&password=${hashedPwd}`
        });
      } else if (!isNumberReal.value && isPasswordValid.value && isPasswordSame.value && !isCheck.value) {
        common_vendor.index.showToast({
          title: "请同意用户协议和隐私协议",
          icon: "none",
          duration: 500,
          position: "top"
        });
      }
    };
    return (_ctx, _cache) => {
      return {
        a: common_vendor.o(($event) => phoneNumber.value = $event),
        b: common_vendor.p({
          placeholder: "请输入手机号",
          modelValue: phoneNumber.value
        }),
        c: isNumberReal.value,
        d: common_vendor.o(($event) => password_one.value = $event),
        e: common_vendor.p({
          type: "password",
          placeholder: "请输入密码（至少6位）",
          maxlength: "64",
          modelValue: password_one.value
        }),
        f: common_vendor.o(($event) => password_two.value = $event),
        g: common_vendor.p({
          type: "password",
          placeholder: "请再次输入密码",
          maxlength: "64",
          modelValue: password_two.value
        }),
        h: password_two.value.length > 0 && !isPasswordSame.value,
        i: canDoNext.value ? 1 : "",
        j: common_vendor.o(handleNextClick),
        k: common_vendor.p({
          type: isCheck.value ? "checkbox-filled" : "circle",
          size: "30",
          color: isCheck.value ? "#04AE34" : "#bbbbbb"
        }),
        l: common_vendor.o(toggleAgreement)
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-82d3e47b"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/UserRegistration/UserRegistration.js.map
