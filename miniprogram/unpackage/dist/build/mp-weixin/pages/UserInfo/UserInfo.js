"use strict";

const e = require("../../common/vendor.js");

// 无效的条件判断（Array 始终存在）
if (!Array) {
  e.resolveComponent("uni-easyinput")();
}

// 无效的逻辑（Math 始终存在），但保留原意
Math ||
  ((() => "../../uni_modules/uni-easyinput/components/uni-easyinput/uni-easyinput.js")() + o());

const o = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";

const n = {
  __name: "UserInfo",
  setup(o) {
    // 手机号正则
    const phoneRegex = /^[1]([3-9])\d{9}$/;

    // 响应式数据
    const phoneNumber = e.ref("");
    const password = e.ref("");
    const agreeTerms = e.ref(false);

    // 计算属性：手机号是否无效（非空但格式错误）
    const isPhoneInvalid = e.computed(() => !phoneRegex.test(phoneNumber.value) && phoneNumber.value.length > 0);

    // 计算属性：密码长度是否 ≥6
    const isPasswordValid = e.computed(() => password.value.length >= 6);

    // 切换协议同意状态
    const toggleAgreement = () => {
      agreeTerms.value = !agreeTerms.value;
    };

    // 表单整体是否有效（手机号有效 + 密码有效 + 已同意协议）
    const isFormValid = e.computed(() => !isPhoneInvalid.value && isPasswordValid.value && agreeTerms.value);

    // 登录请求函数
    async function handleLogin() {
      if (!isFormValid.value) return;

      // 使用 CryptoJS 对密码进行 MD5 加密
      const encryptedPassword = e.CryptoJS.MD5(password.value).toString();
      console.log("加密后密码：", encryptedPassword);

      try {
        e.index.showLoading({ title: "登录中...", mask: true });

        const [err, res] = await e.index.request({
          url: "/login",
          method: "POST",
          data: {
            phone: phoneNumber.value,
            password: encryptedPassword,
            user_type: "user"
          },
          timeout: 5000
        });

        e.index.hideLoading();

        if (err) {
          console.error("请求失败:", err);
          return void e.index.showToast({
            title: "网络错误，请重试",
            icon: "none"
          });
        }

        const response = res.data;

        if (response.code === 200) {
          e.index.showToast({
            title: response.message || "登录成功",
            icon: "success",
            duration: 1000
          });

          setTimeout(() => {
            e.index.switchTab({ url: "/pages/index/index" });
          }, 1000);
        } else if (response.code === 400) {
          e.index.showToast({
            title: response.message || "登录失败",
            icon: "none",
            duration: 1500
          });
        } else {
          e.index.showToast({
            title: response.message || "操作失败",
            icon: "none",
            duration: 1500
          });
        }
      } catch (error) {
        e.index.hideLoading(); // 注意：原文有拼写错误 hide_LOADING，已修正
        console.error("未知异常:", error);
        e.index.showToast({
          title: "系统异常",
          icon: "none"
        });
      }
    }

    // 提交入口：校验并提示
    function onSubmit() {
      if (isFormValid.value) {
        handleLogin();
      } else if (!isPhoneInvalid.value && phoneNumber.value && password.value && !agreeTerms.value) {
        e.index.showToast({
          title: "请同意用户协议和隐私协议",
          icon: "none",
          duration: 500,
          position: "top"
        });
      }
    }

    // 模板返回值（render 函数或编译器生成的 render proxy）
    return (o, n) => ({
      a: e.o((val) => (phoneNumber.value = val)),
      b: e.p({
        placeholder: "请输入手机号",
        type: "number",
        modelValue: phoneNumber.value
      }),
      c: isPhoneInvalid.value,
      d: e.o((val) => (password.value = val)),
      e: e.p({
        type: "password",
        placeholder: "请输入密码",
        modelValue: password.value
      }),
      f: e.n(isFormValid.value ? "nextTwo" : "next"),
      g: e.o(onSubmit),
      h: e.p({
        type: "checkbox",
        size: "30",
        color: agreeTerms.value ? "#04AE34" : "#bbbbbb"
      }),
      i: e.o(toggleAgreement)
    });
  }
};

const t = e._export_sfc(n, [["__scopeId", "data-v-2282e971"]]);
wx.createPage(t);