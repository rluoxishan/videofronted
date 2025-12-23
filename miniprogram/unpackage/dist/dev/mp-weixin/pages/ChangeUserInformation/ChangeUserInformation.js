"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_userData = require("../../stores/userData.js");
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
    const store = stores_userData.useUserDataStore();
    const token = common_vendor.computed(() => store.token);
    const formRef = common_vendor.ref(null);
    const backgroundImage = common_vendor.ref("");
    const avatarImage = common_vendor.ref("");
    const name = common_vendor.ref("");
    const gender = common_vendor.ref(0);
    const signature = common_vendor.ref("");
    const formData = common_vendor.reactive({
      name: name.value,
      gender: gender.value,
      signature: signature.value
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
      }
    });
    const genderChange = (e) => {
      formData.gender = e.detail.value;
    };
    common_vendor.onMounted(async () => {
      try {
        common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:106", "修改信息");
        getInfo();
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/ChangeUserInformation/ChangeUserInformation.vue:109", "错误", error);
      }
    });
    function generateUniqueFileName(originalPath, prefix = "") {
      const fileExtension = originalPath.slice(originalPath.lastIndexOf("."));
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).slice(2, 8);
      return `${prefix}${timestamp}_${randomStr}${fileExtension}`;
    }
    async function getInfo() {
      try {
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/personal/info`,
          // url: "http://localhost:8080/personal/info",
          method: "GET",
          header: {
            Authorization: token.value
          }
        });
        const r = res.data;
        if (r.code == 200) {
          common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:137", r.data);
          name.value = r.data.nickname;
          gender.value = r.data.gender;
          signature.value = r.data.intro;
          avatarImage.value = r.data.avatar_url;
          backgroundImage.value = r.data.bg_image_url;
          formData.name = r.data.nickname;
          formData.gender = r.data.gender;
          formData.signature = r.data.intro;
        } else {
          common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:147", r);
        }
      } catch (e) {
        common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:150", "获取信息接口" + e);
      }
    }
    async function getOss(bizType, filePath) {
      const ossRes = await common_vendor.index.request({
        url: `${common_vendor.index.$baseURL}/oss/sts-token`,
        // url: "http://localhost:8080/oss/sts-token",
        method: "POST",
        header: {
          Authorization: token.value
        },
        data: {
          bizType,
          fileType: "image"
        },
        timeout: 5e3
      });
      if (ossRes.data.code == 200) {
        const credentials = ossRes.data.data;
        common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:173", credentials);
        const formOss = {
          "key": credentials.uploadPath + generateUniqueFileName(filePath),
          "policy": credentials.policy,
          "OSSAccessKeyId": credentials.accessKeyId,
          "signature": credentials.signature,
          "x-oss-security-token": credentials.securityToken,
          "success_action_status": "200"
        };
        return {
          host: credentials.host,
          formOss
        };
      } else {
        throw new Error("获取OSS信息失败");
      }
    }
    async function openCoverPicker(bizType) {
      try {
        const res = await common_vendor.index.chooseImage({
          count: 1,
          sizeType: ["compressed"],
          sourceType: ["album", "camera"]
        });
        if (res.tempFilePaths.length > 0) {
          const tempFile = res.tempFilePaths[0];
          const {
            host,
            formOss
          } = await getOss(bizType, tempFile);
          const uploadRes = await common_vendor.index.uploadFile({
            url: host,
            filePath: tempFile,
            name: "file",
            formData: formOss
          });
          common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:213", uploadRes);
          if (uploadRes.statusCode === 200) {
            const imageUrl = `${host}/${formOss.key}`;
            if (bizType === "avatar") {
              avatarImage.value = imageUrl;
            } else {
              backgroundImage.value = imageUrl;
            }
            const newAssetUrl = imageUrl;
            common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:222", "服务器");
            common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:223", bizType);
            common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:224", newAssetUrl);
            const updataAssets = await common_vendor.index.request({
              url: `${common_vendor.index.$baseURL}/personal/user/update-assets`,
              // url: "http://localhost:8080/personal/user/update-assets",
              method: "POST",
              header: {
                Authorization: token.value
              },
              data: {
                assetType: bizType,
                newAssetUrl
              },
              timeout: 5e3
            });
            common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:238", updataAssets.data);
            if (updataAssets.data.code == 200) {
              common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:240", "上次成功");
            } else {
              common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:242", "上传失败");
            }
          } else {
            throw new Error("上传失败");
          }
        }
      } catch (e) {
        common_vendor.index.__f__("error", "at pages/ChangeUserInformation/ChangeUserInformation.vue:250", "上传失败", e);
        common_vendor.index.showToast({
          title: "图片上传失败",
          icon: "none"
        });
      }
    }
    const submitForm = async () => {
      try {
        const validateFields = ["name"];
        await formRef.value.validate(validateFields);
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/personal/info/modify`,
          // url: "http://localhost:8080/personal/info/modify",
          method: "POST",
          header: {
            Authorization: token.value
          },
          data: {
            nickname: formData.name,
            gender: formData.gender,
            intro: formData.signature
          }
        });
        const r = res.data;
        if (r.code == 200) {
          common_vendor.index.showToast({
            title: "修改成功",
            icon: "success",
            duration: 2e3
          });
          setTimeout(() => {
            common_vendor.index.navigateBack();
          }, 2e3);
        }
      } catch (err) {
        common_vendor.index.__f__("log", "at pages/ChangeUserInformation/ChangeUserInformation.vue:290", "表单验证失败:", err);
        common_vendor.index.showToast({
          title: "请填写姓名",
          icon: "none",
          duration: 2e3
        });
      }
    };
    return (_ctx, _cache) => {
      return {
        a: backgroundImage.value,
        b: common_vendor.o(($event) => openCoverPicker("background")),
        c: avatarImage.value,
        d: common_vendor.o(($event) => openCoverPicker("avatar")),
        e: common_vendor.o(($event) => formData.name = $event),
        f: common_vendor.p({
          type: "text",
          placeholder: "请输入名字",
          inputBorder: false,
          clearable: false,
          inputStyle: {
            fontSize: "30rpx",
            color: "black"
          },
          modelValue: formData.name
        }),
        g: common_vendor.p({
          label: "名字",
          name: "name"
        }),
        h: formData.gender === 0,
        i: formData.gender === 1,
        j: common_vendor.o(genderChange),
        k: common_vendor.p({
          label: "性别",
          name: "gender"
        }),
        l: common_vendor.o(($event) => formData.signature = $event),
        m: common_vendor.p({
          type: "text",
          placeholder: "个人签名",
          inputBorder: false,
          clearable: false,
          inputStyle: {
            fontSize: "30rpx",
            color: "black"
          },
          modelValue: formData.signature
        }),
        n: common_vendor.p({
          label: "签名",
          name: "signature"
        }),
        o: common_vendor.o(submitForm),
        p: common_vendor.sr(formRef, "69c71b44-0", {
          "k": "formRef"
        }),
        q: common_vendor.p({
          modelValue: formData,
          rules
        })
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-69c71b44"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/ChangeUserInformation/ChangeUserInformation.js.map
