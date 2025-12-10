"use strict";

const e = require("../../common/vendor.js");

// 无效条件（Array 始终存在，仅为混淆或打包残留）
if (!Array) {
  e.resolveComponent("uni-easyinput")();
}

// 类似地，Math 永远为真，此行不会执行；保留原结构
Math ||
  ((() => "../../uni_modules/uni-easyinput/components/uni-easyinput/uni-easyinput.js")() + a());

const a = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";

const l = {
  __name: "UserRegistration",
  setup(props) {
    // 手机号正则：1开头，第二位3-9，共11位
    const PHONE_REGEX = /^[1][3-9]\d{9}$/;

    // 响应式数据
    const phoneNumber = e.ref("");
    const password = e.ref("");
    const confirmPassword = e.ref("");
    const agreedToTerms = e.ref(false);

    // 计算属性：手机号是否非空但格式错误
    const isPhoneInvalid = e.computed(() => phoneNumber.value.length > 0 && !PHONE_REGEX.test(phoneNumber.value));

    // 密码是否满足长度要求（两个密码都 ≥6 位）
    const isPasswordLengthValid = e.computed(() => password.value.length >= 6 && confirmPassword.value.length >= 6);

    // 两次密码是否一致
    const isPasswordMatch = e.computed(() => password.value === confirmPassword.value);

    // 整体表单是否有效
    const isFormValid = e.computed(() =>
      !isPhoneInvalid.value &&
      isPasswordLengthValid.value &&
      isPasswordMatch.value &&
      agreedToTerms.value
    );

    // 切换用户协议同意状态
    const toggleAgreement = () => {
      agreedToTerms.value = !agreedToTerms.value;
    };

    // 提交注册（跳转到完善信息页）
    const handleSubmit = () => {
      if (isFormValid.value) {
        // 对密码进行 MD5 加密
        const encryptedPassword = e.CryptoJS.MD5(password.value).toString();
        console.log("注册加密后密码：", encryptedPassword);

        // 跳转并携带手机号和加密密码
        e.index.navigateTo({
          url: `/pages/FirstUserInformation/FirstUserInformation?phone=${phoneNumber.value}&password=${encryptedPassword}`
        });
      } else if (
        !isPhoneInvalid.value &&
        isPasswordLengthValid.value &&
        isPasswordMatch.value &&
        !agreedToTerms.value
      ) {
        // 仅当其他条件满足但未同意协议时提示
        e.index.showToast({
          title: "请同意用户协议和隐私协议",
          icon: "none",
          duration: 500,
          position: "top"
        });
      }
    };

    // 返回模板所需的数据与方法（由编译器生成的 render 函数使用）
    return (props, ctx) => ({
      a: e.o((val) => (phoneNumber.value = val)),
      b: e.p({
        placeholder: "请输入手机号",
        modelValue: phoneNumber.value
      }),
      c: isPhoneInvalid.value,
      d: e.o((val) => (password.value = val)),
      e: e.p({
        type: "password",
        placeholder: "请输入密码（至少6位）",
        maxlength: "64",
        modelValue: password.value
      }),
      f: e.o((val) => (confirmPassword.value = val)),
      g: e.p({
        type: "password",
        placeholder: "请再次输入密码",
        maxlength: "64",
        modelValue: confirmPassword.value
      }),
      h: confirmPassword.value.length > 0 && !isPasswordMatch.value,
      i: isFormValid.value ? 1 : "",
      j: e.o(handleSubmit),
      k: e.p({
        type: agreedToTerms.value ? "checkbox-filled" : "circle",
        size: "30",
        color: agreedToTerms.value ? "#04AE34" : "#bbbbbb"
      }),
      l: e.o(toggleAgreement)
    });
  }
};

const o = e._export_sfc(l, [["__scopeId", "data-v-9643565e"]]);
wx.createPage(o);