"use strict";

const e = require("../../common/vendor.js");
const n = require("../../common/assets.js");

// 条件判断（实际上不会执行，因为 Array 始终存在）
if (!Array) {
  (e.resolveComponent("uni-easyinput") +
    e.resolveComponent("uni-forms-item") +
    e.resolveComponent("uni-forms"))();
}

// 类似地，Math 也始终存在，此段逻辑不会执行
Math ||
  ((() => "../../uni_modules/uni-easyinput/components/uni-easyinput/uni-easyinput.js")() +
    (() => "../../uni_modules/uni-forms/components/uni-forms-item/uni-forms-item.js")() +
    (() => "../../uni_modules/uni-forms/components/uni-forms/uni-forms.js")());

const o = {
  __name: "FirstUserInformation",
  setup(o) {
    const s = e.ref(null);

    const t = e.reactive({
      name: "用户" + Math.floor(1e5 + 9e5 * Math.random()).toString(),
      gender: "男"
    });

    const r = e.reactive({
      phoneNumber: "",
      password: ""
    });

    const a = e.reactive({
      name: {
        rules: [
          { required: !0, errorMessage: "请输入名字" },
          { minLength: 1, errorMessage: "名字不能为空" }
        ]
      },
      gender: {
        rules: [{ required: !0, errorMessage: "请选择性别" }]
      }
    });

    // 页面加载时接收参数
    e.onLoad((params) => {
      r.phoneNumber = params.phone;
      r.password = params.password;
      console.log("接收到的注册数据:", r);
    });

    // 性别选择处理
    const i = (event) => {
      t.gender = event.detail.value;
    };

    // 提交注册
    const d = async () => {
      try {
        const fieldsToValidate = ["name", "gender"];
        await s.value.validate(fieldsToValidate);

        if (!r.phoneNumber || !r.password) {
          return void e.index.showToast({
            title: "注册信息缺失",
            icon: "none",
            duration: 2000
          });
        }

        const payload = {
          phone: r.phoneNumber,
          password: r.password,
          username: t.name,
          gender: t.gender
        };

        console.log("发送到后端的注册数据:", payload);

        await (async (data) => {
          e.index.showLoading({ title: "注册中...", mask: !0 });

          try {
            const [err, res] = await e.index.request({
              url: "/register",
              method: "POST",
              data,
              header: { "Content-Type": "application/json" },
              timeout: 5000
            });

            e.index.hideLoading();

            if (err) {
              console.error("请求失败:", err);
              return void e.index.showToast({
                title: "网络错误，请重试",
                icon: "none",
                duration: 2000
              });
            }

            const response = res.data;

            if (response.code === 200) {
              e.index.showToast({
                title: response.message || "注册成功",
                icon: "success",
                duration: 1000
              });

              if (response.data) {
                e.index.setStorageSync("userInfo", response.data);
              }

              setTimeout(() => {
                const pages = getCurrentPages();
                if (pages.length > 0) {
                  e.index.switchTab({ url: "/pages/index/index" });
                } else {
                  e.index.navigateTo({ url: "/pages/index/index" });
                }
              }, 1000);
            } else if (response.code === 409) {
              e.index.showToast({
                title: response.message || "手机号已存在",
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
            e.index.hideLoading();
            console.error("未知异常:", error);
            e.index.showToast({
              title: "系统异常",
              icon: "none",
              duration: 2000
            });
          }
        })(payload);
      } catch (error) {
        console.log("表单验证失败:", error);
        e.index.showToast({
          title: "请填写姓名和选择性别",
          icon: "none",
          duration: 2000
        });
      }
    };

    return (o, r) => ({
      a: n._imports_0,
      b: n._imports_1,
      c: e.o((val) => (t.name = val)),
      d: e.p({
        type: "text",
        placeholder: "请输入名字",
        inputBorder: !1,
        clearable: !1,
        modelValue: t.name
      }),
      e: e.p({ label: "名字", name: "name" }),
      f: "男" === t.gender,
      g: "女" === t.gender,
      h: e.o(i),
      i: e.p({ label: "性别", name: "gender" }),
      j: e.sr(s, "d6e837b7-0", { k: "formRef" }),
      k: e.p({ modelValue: t, rules: a }),
      l: e.o(d)
    });
  }
};

const s = e._export_sfc(o, [["__scopeId", "data-v-d6e837b7"]]);
wx.createPage(s);