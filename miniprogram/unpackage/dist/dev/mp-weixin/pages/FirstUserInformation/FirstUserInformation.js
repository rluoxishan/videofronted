"use strict";
const common_vendor = require("../../common/vendor.js");
const common_assets = require("../../common/assets.js");
if (!Array) {
  const _easycom_uni_easyinput2 = common_vendor.resolveComponent("uni-easyinput");
  const _easycom_uni_forms_item2 = common_vendor.resolveComponent("uni-forms-item");
  const _easycom_uni_forms2 = common_vendor.resolveComponent("uni-forms");
  (_easycom_uni_easyinput2 + _easycom_uni_forms_item2 + _easycom_uni_forms2)();
}
const _easycom_uni_easyinput = () => "../../uni_modules/uni-easyinput/components/uni-easyinput/uni-easyinput.js";
const _easycom_uni_forms_item = () => "../../uni_modules/uni-forms/components/uni-forms-item/uni-forms-item.js";
const _easycom_uni_forms = () => "../../uni_modules/uni-forms/components/uni-forms/uni-forms.js";
if (!Math) {
  (_easycom_uni_easyinput + _easycom_uni_forms_item + _easycom_uni_forms)();
}
const _sfc_main = {
  __name: "FirstUserInformation",
  setup(__props) {
    const generateRandomSixDigit = () => {
      return Math.floor(1e5 + Math.random() * 9e5).toString();
    };
    const formRef = common_vendor.ref(null);
    const formData = common_vendor.reactive({
      name: "用户" + generateRandomSixDigit(),
      gender: "男"
    });
    const extraData = common_vendor.reactive({
      phoneNumber: "",
      password: ""
    });
    const rules = common_vendor.reactive({
      name: {
        rules: [{
          required: true,
          errorMessage: "请输入名字"
        }, {
          minLength: 1,
          errorMessage: "名字不能为空"
        }]
      },
      gender: {
        rules: [{
          required: true,
          errorMessage: "请选择性别"
        }]
      }
    });
    common_vendor.onLoad((e) => {
      extraData.phoneNumber = e.phone;
      extraData.password = e.password;
      common_vendor.index.__f__("log", "at pages/FirstUserInformation/FirstUserInformation.vue:93", "接收到的注册数据:", extraData);
    });
    const genderChange = (e) => {
      formData.gender = e.detail.value;
    };
    const submitForm = async () => {
      try {
        const validateFields = ["name", "gender"];
        await formRef.value.validate(validateFields);
        if (!extraData.phoneNumber || !extraData.password) {
          common_vendor.index.showToast({
            title: "注册信息缺失",
            icon: "none",
            duration: 2e3
          });
          return;
        }
        const registerData = {
          phone: extraData.phoneNumber,
          password: extraData.password,
          username: formData.name,
          gender: formData.gender
        };
        common_vendor.index.__f__("log", "at pages/FirstUserInformation/FirstUserInformation.vue:126", "发送到后端的注册数据:", registerData);
        await requestRegister(registerData);
      } catch (err) {
        common_vendor.index.__f__("log", "at pages/FirstUserInformation/FirstUserInformation.vue:132", "表单验证失败:", err);
        common_vendor.index.showToast({
          title: "请填写姓名和选择性别",
          icon: "none",
          duration: 2e3
        });
      }
    };
    async function requestRegister(registerData) {
      common_vendor.index.showLoading({ title: "注册中...", mask: true });
      try {
        const [err, res] = await common_vendor.index.request({
          url: "/register",
          // 修改为您的注册接口地址
          method: "POST",
          data: registerData,
          // 将数据放在 data 中，而不是 header
          header: {
            "Content-Type": "application/json"
            // 设置请求头为 JSON 格式
          },
          timeout: 5e3
        });
        common_vendor.index.hideLoading();
        if (err) {
          common_vendor.index.__f__("error", "at pages/FirstUserInformation/FirstUserInformation.vue:161", "请求失败:", err);
          common_vendor.index.showToast({
            title: "网络错误，请重试",
            icon: "none",
            duration: 2e3
          });
          return;
        }
        const data = res.data;
        if (data.code === 200) {
          common_vendor.index.showToast({
            title: data.message || "注册成功",
            icon: "success",
            duration: 1e3
          });
          if (data.data) {
            common_vendor.index.setStorageSync("userInfo", data.data);
          }
          setTimeout(() => {
            const pages = getCurrentPages();
            if (pages.length > 0) {
              common_vendor.index.switchTab({
                url: "/pages/index/index"
              });
            } else {
              common_vendor.index.navigateTo({
                url: "/pages/index/index"
              });
            }
          }, 1e3);
        } else if (data.code === 409) {
          common_vendor.index.showToast({
            title: data.message || "手机号已存在",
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
        common_vendor.index.hideLoading();
        common_vendor.index.__f__("error", "at pages/FirstUserInformation/FirstUserInformation.vue:216", "未知异常:", e);
        common_vendor.index.showToast({
          title: "系统异常",
          icon: "none",
          duration: 2e3
        });
      }
    }
    return (_ctx, _cache) => {
      return {
        a: common_assets._imports_0,
        b: common_assets._imports_1,
        c: common_vendor.o(($event) => formData.name = $event),
        d: common_vendor.p({
          type: "text",
          placeholder: "请输入名字",
          inputBorder: false,
          clearable: false,
          modelValue: formData.name
        }),
        e: common_vendor.p({
          label: "名字",
          name: "name"
        }),
        f: formData.gender === "男",
        g: formData.gender === "女",
        h: common_vendor.o(genderChange),
        i: common_vendor.p({
          label: "性别",
          name: "gender"
        }),
        j: common_vendor.sr(formRef, "d17d7351-0", {
          "k": "formRef"
        }),
        k: common_vendor.p({
          modelValue: formData,
          rules
        }),
        l: common_vendor.o(submitForm)
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-d17d7351"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/FirstUserInformation/FirstUserInformation.js.map
