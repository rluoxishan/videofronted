"use strict";
const common_vendor = require("../../common/vendor.js");
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  const _easycom_searchBar2 = common_vendor.resolveComponent("searchBar");
  const _easycom_postCard2 = common_vendor.resolveComponent("postCard");
  const _easycom_searchUser2 = common_vendor.resolveComponent("searchUser");
  const _easycom_navigationBar2 = common_vendor.resolveComponent("navigationBar");
  (_easycom_uni_icons2 + _easycom_searchBar2 + _easycom_postCard2 + _easycom_searchUser2 + _easycom_navigationBar2)();
}
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
const _easycom_searchBar = () => "../../components/searchBar/searchBar.js";
const _easycom_postCard = () => "../../components/postCard/postCard.js";
const _easycom_searchUser = () => "../../components/searchUser/searchUser.js";
const _easycom_navigationBar = () => "../../components/navigationBar/navigationBar.js";
if (!Math) {
  (_easycom_uni_icons + _easycom_searchBar + _easycom_postCard + _easycom_searchUser + _easycom_navigationBar)();
}
const _sfc_main = {
  __name: "SearchIndex",
  setup(__props) {
    const searchValue = common_vendor.ref("");
    const isCommentBoxVisible = common_vendor.ref(false);
    const searchType = common_vendor.ref([
      {
        id: 0,
        name: "作品"
      },
      {
        id: 1,
        name: "用户"
      }
    ]);
    common_vendor.onLoad((e) => {
      const keyword = e.searchValue ? decodeURIComponent(e.searchValue) : "";
      searchValue.value = keyword;
      common_vendor.index.__f__("log", "at pages/SearchIndex/SearchIndex.vue:68", "搜索关键词:", searchValue.value);
    });
    const current_index = common_vendor.ref(0);
    const list = common_vendor.ref([]);
    common_vendor.onMounted(async () => {
      try {
        list.value = await GetWork(0);
      } catch (error) {
        common_vendor.index.__f__("error", "at pages/SearchIndex/SearchIndex.vue:78", "获取作品列表失败:", error);
        list.value = [];
      }
      common_vendor.index.$on("show-comment-box", () => {
        isCommentBoxVisible.value = true;
      });
      common_vendor.index.$on("hide-comment-box", () => {
        isCommentBoxVisible.value = false;
      });
    });
    async function GetWork(id) {
      const st = id === 0 ? "work" : "user";
      try {
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/search`,
          method: "POST",
          data: {
            searchType: st,
            keyword: searchValue.value
          }
        });
        const r = res.data;
        if (r.code == 200) {
          return r.data.list;
        }
      } catch (err) {
        common_vendor.index.__f__("error", "at pages/SearchIndex/SearchIndex.vue:106", err);
      }
    }
    async function handleClick(e) {
      current_index.value = e;
      list.value = await GetWork(current_index.value);
    }
    const goHome = () => {
      common_vendor.index.reLaunch({
        url: "/pages/index/index"
      });
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.p({
          type: "left",
          size: "30",
          color: "black"
        }),
        b: common_vendor.o(goHome),
        c: common_vendor.p({
          searchValue: searchValue.value
        }),
        d: common_vendor.f(searchType.value, (item, index, i0) => {
          return {
            a: common_vendor.t(item.name),
            b: common_vendor.n({
              "active": item.id === current_index.value
            }),
            c: item.id,
            d: common_vendor.o(($event) => handleClick(item.id), item.id)
          };
        }),
        e: current_index.value === 0
      }, current_index.value === 0 ? {
        f: common_vendor.f(list.value, (item, index, i0) => {
          return {
            a: "0f6184c6-2-" + i0,
            b: common_vendor.p({
              workInfo: item
            }),
            c: item.id
          };
        })
      } : {}, {
        g: current_index.value === 1
      }, current_index.value === 1 ? {
        h: common_vendor.f(list.value, (item, index, i0) => {
          return {
            a: "0f6184c6-3-" + i0,
            b: common_vendor.p({
              userInfo: item
            }),
            c: item.id
          };
        })
      } : {}, {
        i: isCommentBoxVisible.value ? 1 : "",
        j: common_vendor.p({
          father_index: 0
        })
      });
    };
  }
};
wx.createPage(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/SearchIndex/SearchIndex.js.map
