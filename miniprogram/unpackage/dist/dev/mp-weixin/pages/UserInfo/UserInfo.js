"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_userdata = require("../../stores/userdata2.js");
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
    const store = stores_userdata.useUserDataStore();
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
    function hashMD5(input) {
      return common_vendor.CryptoJS.MD5(input).toString();
    }
    async function request() {
      if (!canDoNext.value)
        return;
      const hashed = hashMD5(password.value);
      common_vendor.index.__f__("log", "at pages/UserInfo/UserInfo.vue:94", "加密后密码：", hashed);
      common_vendor.index.showLoading({ title: "登录中...", mask: true });
      try {
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/login`,
          // url: "http://localhost:8080/login",
          method: "POST",
          data: {
            phone: phoneNumber.value,
            password: hashed,
            user_type: "user"
          },
          timeout: 5e3
        });
        common_vendor.index.hideLoading();
        const e = res.data;
        if (e.code === 200) {
          common_vendor.index.showToast({
            title: e.message || "登录成功",
            // ✅ 修复：使用 e.message
            icon: "success",
            duration: 1e3
          });
          store.setToken(e.data.token);
          store.setUserInfo(e.data.userInfo);
          setTimeout(() => {
            common_vendor.index.navigateTo({
              url: "/pages/index/index"
            });
          }, 1e3);
        } else if (e.code === 400) {
          common_vendor.index.showToast({
            title: e.message || "手机号或密码错误",
            // ✅ 修复：使用 e.message
            icon: "none",
            duration: 1500
          });
        } else {
          common_vendor.index.showToast({
            title: e.message || "操作失败",
            // ✅ 修复：使用 e.message
            icon: "none",
            duration: 1500
          });
        }
      } catch (err) {
        common_vendor.index.hideLoading();
        common_vendor.index.__f__("error", "at pages/UserInfo/UserInfo.vue:143", "请求异常:", err);
        common_vendor.index.showToast({ title: "网络错误，请检查连接", icon: "none" });
      }
    }
    function Onclick() {
      if (canDoNext.value) {
        request();
      } else if (!isCheck.value && phoneNumber.value && password.value) {
        common_vendor.index.showToast({
          title: "请同意用户协议和隐私协议",
          icon: "none",
          duration: 1e3,
          position: "top"
        });
      }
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
