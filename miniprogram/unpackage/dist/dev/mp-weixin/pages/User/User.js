"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_userData = require("../../stores/userData.js");
if (!Array) {
  const _easycom_UserInformation2 = common_vendor.resolveComponent("UserInformation");
  const _easycom_feedCard2 = common_vendor.resolveComponent("feedCard");
  const _easycom_likeCard2 = common_vendor.resolveComponent("likeCard");
  const _easycom_navigationBar2 = common_vendor.resolveComponent("navigationBar");
  (_easycom_UserInformation2 + _easycom_feedCard2 + _easycom_likeCard2 + _easycom_navigationBar2)();
}
const _easycom_UserInformation = () => "../../components/UserInformation/UserInformation.js";
const _easycom_feedCard = () => "../../components/feedCard/feedCard.js";
const _easycom_likeCard = () => "../../components/likeCard/likeCard.js";
const _easycom_navigationBar = () => "../../components/navigationBar/navigationBar.js";
if (!Math) {
  (_easycom_UserInformation + _easycom_feedCard + _easycom_likeCard + _easycom_navigationBar)();
}
const STICKY_THRESHOLD = 500;
const _sfc_main = {
  __name: "User",
  setup(__props) {
    const store = stores_userData.useUserDataStore();
    const token = common_vendor.computed(() => store.token);
    const isSticky = common_vendor.ref(false);
    const current_navigation_index = common_vendor.ref(0);
    const navigation_pages = common_vendor.ref([
      {
        text: "内容"
      },
      {
        text: "收藏"
      },
      {
        text: "喜欢"
      }
    ]);
    const userInfo = common_vendor.ref({});
    const workInfo = common_vendor.ref([{}]);
    const handleScroll = (e) => {
      const scrollTop = e.detail.scrollTop;
      isSticky.value = scrollTop >= STICKY_THRESHOLD;
    };
    const type = common_vendor.ref("");
    async function handleNavigationClick(index) {
      current_navigation_index.value = index;
      if (index == 0) {
        const workData = await getWorkInformation();
        workInfo.value = workData;
      } else if (index == 1) {
        const workData = await getRelatedWork("like");
        workInfo.value = workData;
        type.value = "like";
      } else if (index == 2) {
        const workData = await getRelatedWork("collect");
        workInfo.value = workData;
        type.value = "collect";
      }
    }
    common_vendor.onMounted(async () => {
      try {
        const data = await getUserInformation();
        userInfo.value = data;
        store.setavatarUrl(data.avatarUrl);
        store.setname(data.nickname);
        common_vendor.index.__f__("log", "at pages/User/User.vue:91", "用户信息");
        common_vendor.index.__f__("log", "at pages/User/User.vue:92", userInfo.value);
        const workData = await getWorkInformation();
        workInfo.value = workData;
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/User/User.vue:96", "获取用户信息失败:", error);
        workInfo.value = [];
      }
    });
    async function getUserInformation() {
      try {
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/user/openinfo`,
          // url: "http://localhost:8080/user/openinfo",
          method: "GET",
          header: {
            Authorization: token.value
          }
        });
        const r = res.data;
        common_vendor.index.__f__("log", "at pages/User/User.vue:113", r);
        if (r.code == 200) {
          return r.data;
        } else {
          throw new Error(`API 错误: ${res.data.message || "未知错误"} (Code: ${res.data.code})`);
        }
      } catch (error) {
      }
    }
    async function getRelatedWork(type2) {
      try {
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/user/works/related`,
          method: "POST",
          header: {
            Authorization: token.value
          },
          data: {
            type: type2
          }
        });
        const r = res.data;
        common_vendor.index.__f__("log", "at pages/User/User.vue:136", type2);
        common_vendor.index.__f__("log", "at pages/User/User.vue:137", r);
        if (r.code == 200) {
          return r.data.list;
        }
      } catch (e) {
        common_vendor.index.__f__("error", "at pages/User/User.vue:142", e);
      }
    }
    async function getWorkInformation() {
      try {
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/visit/personalworks`,
          // url: "http://localhost:8080/visit/personalworks",
          method: "GET",
          header: {
            Authorization: token.value
          }
        });
        const r = res.data;
        common_vendor.index.__f__("log", "at pages/User/User.vue:157", "作品信息");
        common_vendor.index.__f__("log", "at pages/User/User.vue:158", r.data);
        if (r.code == 200) {
          return r.data.list;
        } else {
          throw new Error(`API 错误: ${res.data.message || "未知错误"} (Code: ${res.data.code})`);
        }
      } catch (error) {
        throw error;
      }
    }
    return (_ctx, _cache) => {
      return {
        a: common_vendor.p({
          userInfo: userInfo.value
        }),
        b: common_vendor.f(navigation_pages.value, (item, index, i0) => {
          return {
            a: common_vendor.t(item.text),
            b: common_vendor.n({
              "active": index === current_navigation_index.value
            }),
            c: index,
            d: common_vendor.o(($event) => handleNavigationClick(index), index)
          };
        }),
        c: isSticky.value ? 1 : "",
        d: common_vendor.f(workInfo.value, (item, index, i0) => {
          return common_vendor.e(current_navigation_index.value === 0 ? {
            a: "1e1b347f-1-" + i0,
            b: common_vendor.p({
              workInfo: item
            })
          } : {
            c: "1e1b347f-2-" + i0,
            d: common_vendor.p({
              workInfo: item,
              type: type.value
            })
          }, {
            e: item.id
          });
        }),
        e: current_navigation_index.value === 0,
        f: common_vendor.o(handleScroll),
        g: common_vendor.p({
          father_index: 2
        })
      };
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1e1b347f"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/User/User.js.map
