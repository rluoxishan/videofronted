"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_userData = require("../../stores/userData.js");
if (!Array) {
  const _easycom_searchBar2 = common_vendor.resolveComponent("searchBar");
  const _easycom_postCard2 = common_vendor.resolveComponent("postCard");
  const _easycom_navigationBar2 = common_vendor.resolveComponent("navigationBar");
  (_easycom_searchBar2 + _easycom_postCard2 + _easycom_navigationBar2)();
}
const _easycom_searchBar = () => "../../components/searchBar/searchBar.js";
const _easycom_postCard = () => "../../components/postCard/postCard.js";
const _easycom_navigationBar = () => "../../components/navigationBar/navigationBar.js";
if (!Math) {
  (_easycom_searchBar + _easycom_postCard + _easycom_navigationBar)();
}
const _sfc_main = {
  __name: "index",
  setup(__props) {
    const store = stores_userData.useUserDataStore();
    const token = store.token;
    const list = common_vendor.ref([]);
    const isCommentBoxVisible = common_vendor.ref(false);
    const loading = common_vendor.ref(false);
    const hasMore = common_vendor.ref(true);
    const nextCursor = common_vendor.ref(null);
    const isRefreshing = common_vendor.ref(false);
    common_vendor.onMounted(async () => {
      await fetchData();
      common_vendor.index.$on("show-comment-box", () => {
        isCommentBoxVisible.value = true;
      });
      common_vendor.index.$on("hide-comment-box", () => {
        isCommentBoxVisible.value = false;
      });
    });
    common_vendor.onUnmounted(() => {
      common_vendor.index.$off("show-comment-box");
      common_vendor.index.$off("hide-comment-box");
    });
    async function getwork(cursor = null) {
      try {
        common_vendor.index.__f__("log", "at pages/index/index.vue:74", cursor);
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/visit/recommend`,
          method: "GET",
          header: {
            Authorization: token
          },
          data: cursor ? {
            cursor
          } : {}
        });
        common_vendor.index.__f__("log", "at pages/index/index.vue:85", "【调试】接口完整响应:", res.data);
        const data = res.data;
        if (data.code === 200) {
          return {
            list: data.data.list || [],
            nextCursor: data.data.nextCursor,
            hasMore: data.data.hasmore === "true"
            // 注意：后端返回的是字符串 'true'/'false'
          };
        } else {
          common_vendor.index.__f__("error", "at pages/index/index.vue:94", "接口返回错误:", data.msg);
          return {
            list: [],
            nextCursor: null,
            hasMore: false
          };
        }
      } catch (e) {
        common_vendor.index.__f__("error", "at pages/index/index.vue:102", "网络请求失败:", e);
        return {
          list: [],
          nextCursor: null,
          hasMore: false
        };
      }
    }
    async function fetchData() {
      const result = await getwork(nextCursor.value);
      list.value = result.list;
      nextCursor.value = result.nextCursor;
      hasMore.value = result.hasMore;
    }
    async function handleRefresh() {
      isRefreshing.value = true;
      await fetchData();
      setTimeout(() => {
        isRefreshing.value = false;
      }, 300);
    }
    async function loadMore() {
      if (loading.value || !hasMore.value || isRefreshing.value)
        return;
      loading.value = true;
      try {
        const result = await getwork(nextCursor.value);
        list.value.push(...result.list);
        nextCursor.value = result.nextCursor;
        hasMore.value = result.hasMore;
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/index/index.vue:140", "加载更多失败:", error);
      } finally {
        loading.value = false;
      }
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.f(list.value, (item, index, i0) => {
          return {
            a: "1cf27b2a-1-" + i0,
            b: common_vendor.p({
              workInfo: item
            }),
            c: item.id
          };
        }),
        b: !hasMore.value && list.value.length > 0
      }, !hasMore.value && list.value.length > 0 ? {} : {}, {
        c: loading.value && hasMore.value
      }, loading.value && hasMore.value ? {} : {}, {
        d: isRefreshing.value,
        e: common_vendor.o(handleRefresh),
        f: common_vendor.o(loadMore),
        g: isCommentBoxVisible.value ? 1 : "",
        h: common_vendor.p({
          father_index: 0
        })
      });
    };
  }
};
const MiniProgramPage = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-1cf27b2a"]]);
wx.createPage(MiniProgramPage);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/index/index.js.map
