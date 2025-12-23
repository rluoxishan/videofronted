"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_userData = require("../../stores/userData.js");
if (!Array) {
  const _easycom_OtherInformation2 = common_vendor.resolveComponent("OtherInformation");
  const _easycom_Otherwork2 = common_vendor.resolveComponent("Otherwork");
  const _easycom_navigationBar2 = common_vendor.resolveComponent("navigationBar");
  (_easycom_OtherInformation2 + _easycom_Otherwork2 + _easycom_navigationBar2)();
}
const _easycom_OtherInformation = () => "../../components/OtherInformation/OtherInformation.js";
const _easycom_Otherwork = () => "../../components/Otherwork/Otherwork.js";
const _easycom_navigationBar = () => "../../components/navigationBar/navigationBar.js";
if (!Math) {
  (_easycom_OtherInformation + _easycom_Otherwork + _easycom_navigationBar)();
}
const _sfc_main = {
  __name: "OtherIndex",
  setup(__props) {
    const store = stores_userData.useUserDataStore();
    const token = common_vendor.computed(() => store.token);
    const OtherInfo = common_vendor.ref({});
    const workInfo = common_vendor.ref([]);
    const userId = common_vendor.ref("");
    common_vendor.onLoad((e) => {
      userId.value = decodeURIComponent(e.userId);
    });
    common_vendor.onMounted(async () => {
      try {
        OtherInfo.value = await getOtherInfo();
        common_vendor.index.__f__("log", "at pages/OtherIndex/OtherIndex.vue:86", "他人主页个人信息接口数据");
        common_vendor.index.__f__("log", "at pages/OtherIndex/OtherIndex.vue:87", OtherInfo.value);
        workInfo.value = await getOtherWork();
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/OtherIndex/OtherIndex.vue:91", "获取作品列表失败:", error);
        workInfo.value = [];
      }
    });
    async function getOtherInfo() {
      try {
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/user/openinfo/${userId.value}`,
          // url: `http://localhost:8080/user/openinfo/${userId.value}`,
          method: "GET",
          header: {
            Authorization: token.value
          }
        });
        const r = res.data;
        if (r.code == 200) {
          return r.data;
        }
      } catch (e) {
        console.err(e);
      }
    }
    async function getOtherWork() {
      try {
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/visit/personalworks/${userId.value}`,
          // url: `http://localhost:8080/visit/personalworks/${userId.value}`,
          method: "GET",
          header: {
            Authorization: token.value
          }
        });
        const r = res.data;
        if (r.code == 200) {
          return r.data.list;
        }
      } catch (e) {
        console.err(e);
      }
    }
    return (_ctx, _cache) => {
      return {
        a: common_vendor.p({
          OtherInfo: OtherInfo.value
        }),
        b: common_vendor.f(workInfo.value, (item, index, i0) => {
          return {
            a: "149a96b7-1-" + i0,
            b: common_vendor.p({
              workInfo: item
            }),
            c: item.id
          };
        }),
        c: common_vendor.p({
          father_index: 2
        })
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-149a96b7"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/OtherIndex/OtherIndex.js.map
