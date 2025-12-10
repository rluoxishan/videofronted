"use strict";
const common_vendor = require("../../common/vendor.js");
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
  __name: "ChangeUserInformation",
  setup(__props) {
    const formRef = common_vendor.ref(null);
    const backgroundImage = common_vendor.ref("/static/background.jpg");
    const avatarImage = common_vendor.ref("/static/avatar.jpg");
    const formData = common_vendor.reactive({
      name: "",
      gender: "男",
      signature: "",
      birthday: "2000-01-01",
      location: "中国"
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
      // 移除了其他字段的验证规则
    });
    common_vendor.onLoad((options) => {
      common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:125", "页面参数:", options);
      const pages = getCurrentPages();
      if (pages && pages.length > 0) {
        const currentPage = pages[pages.length - 1];
        if (currentPage && currentPage.eventChannel) {
          const eventChannel = currentPage.eventChannel;
          eventChannel.on("UserReg", (data) => {
            common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:134", "收到注册数据:", data);
            if (data.background_image) {
              backgroundImage.value = data.background_image;
            }
            if (data.avatar) {
              avatarImage.value = data.avatar;
            }
            if (data.phoneNumber) {
              extraData.phoneNumber = data.phoneNumber;
            }
            if (data.password) {
              extraData.password = data.password;
            }
            if (data.name)
              formData.name = data.name;
            if (data.gender)
              formData.gender = data.gender;
            if (data.signature)
              formData.signature = data.signature || "";
            if (data.birthday)
              formData.birthday = data.birthday;
            if (data.location)
              formData.location = data.location;
            common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:159", "更新后的表单数据:", formData);
            common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:160", "额外数据:", extraData);
            common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:161", "背景图片:", backgroundImage.value);
            common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:162", "头像:", avatarImage.value);
          });
        }
      }
    });
    const genderChange = (e) => {
      formData.gender = e.detail.value;
    };
    const birthdayChange = (e) => {
      formData.birthday = e.detail.value;
    };
    const submitForm = async () => {
      try {
        const validateFields = ["name", "gender"];
        await formRef.value.validate(validateFields);
        const completeData = {
          ...formData,
          ...extraData,
          background_image: backgroundImage.value,
          avatar: avatarImage.value
        };
        common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:193", "完整表单数据:", completeData);
        common_vendor.index.showToast({
          title: "提交成功",
          icon: "success",
          duration: 2e3
        });
        const pages = getCurrentPages();
        if (pages && pages.length > 0) {
          const currentPage = pages[pages.length - 1];
          if (currentPage && currentPage.eventChannel) {
            const eventChannel = currentPage.eventChannel;
            eventChannel.emit("UserRegSuccess", completeData);
          }
        }
        setTimeout(() => {
          common_vendor.index.navigateBack();
        }, 2e3);
      } catch (err) {
        common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:217", "表单验证失败:", err);
        common_vendor.index.showToast({
          title: "请填写姓名和选择性别",
          icon: "none",
          duration: 2e3
        });
      }
    };
    common_vendor.onMounted(() => {
      common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:228", "组件已挂载");
    });
    return (_ctx, _cache) => {
      return {
        a: backgroundImage.value,
        b: avatarImage.value,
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
        j: common_vendor.o(($event) => formData.signature = $event),
        k: common_vendor.p({
          type: "text",
          placeholder: "介绍喜好",
          inputBorder: false,
          clearable: false,
          modelValue: formData.signature
        }),
        l: common_vendor.p({
          label: "签名",
          name: "signature"
        }),
        m: common_vendor.t(formData.birthday || "请选择生日"),
        n: formData.birthday,
        o: common_vendor.o(birthdayChange),
        p: common_vendor.p({
          label: "生日",
          name: "birthday"
        }),
        q: common_vendor.o(($event) => formData.location = $event),
        r: common_vendor.p({
          type: "text",
          placeholder: "请输入所在地",
          inputBorder: false,
          clearable: false,
          modelValue: formData.location
        }),
        s: common_vendor.p({
          label: "所在地",
          name: "location"
        }),
        t: common_vendor.sr(formRef, "69c71b44-0", {
          "k": "formRef"
        }),
        v: common_vendor.p({
          modelValue: formData,
          rules
        }),
        w: common_vendor.o(submitForm)
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-69c71b44"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/ChangeUserInformation/ChangeUserInformation.js.map
