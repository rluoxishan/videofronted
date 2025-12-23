"use strict";
const common_vendor = require("../../common/vendor.js");
if (!Array) {
  const _easycom_uni_search_bar2 = common_vendor.resolveComponent("uni-search-bar");
  _easycom_uni_search_bar2();
}
const _easycom_uni_search_bar = () => "../../uni_modules/uni-search-bar/components/uni-search-bar/uni-search-bar.js";
if (!Math) {
  _easycom_uni_search_bar();
}
const HISTORY_KEY = "search_history";
const MAX_HISTORY = 10;
const _sfc_main = {
  __name: "searchBar",
  props: {
    searchValue: {
      type: String,
      default: ""
    }
  },
  setup(__props) {
    const props = __props;
    const searchValue = common_vendor.ref(props.searchValue);
    const showHistory = common_vendor.ref(false);
    const historyList = common_vendor.ref([]);
    const initHistory = () => {
      const history = common_vendor.index.getStorageSync(HISTORY_KEY) || [];
      historyList.value = history.slice(0, MAX_HISTORY);
    };
    const saveHistory = (keyword) => {
      if (!keyword)
        return;
      const history = common_vendor.index.getStorageSync(HISTORY_KEY) || [];
      const filtered = history.filter((item) => item !== keyword);
      const newHistory = [keyword, ...filtered].slice(0, MAX_HISTORY);
      common_vendor.index.setStorageSync(HISTORY_KEY, newHistory);
      historyList.value = newHistory;
    };
    const search = (e) => {
      const keyword = e.value.trim();
      if (keyword) {
        saveHistory(keyword);
        const encodedKeyword = encodeURIComponent(keyword);
        common_vendor.index.navigateTo({
          url: `/pages/SearchIndex/SearchIndex?searchValue=${encodedKeyword}`
        });
      }
    };
    const selectHistory = (keyword) => {
      searchValue.value = keyword;
      search({ value: keyword });
    };
    common_vendor.onMounted(() => {
      initHistory();
    });
    const hideHistory = () => {
      setTimeout(() => {
        showHistory.value = false;
      }, 200);
    };
    common_vendor.watch(() => props.searchValue, (newVal) => {
      searchValue.value = newVal;
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(search),
        b: common_vendor.o(($event) => showHistory.value = true),
        c: common_vendor.o(hideHistory),
        d: common_vendor.o(($event) => searchValue.value = $event),
        e: common_vendor.p({
          placeholder: "搜索作品/用户",
          modelValue: searchValue.value
        }),
        f: showHistory.value && historyList.value.length > 0
      }, showHistory.value && historyList.value.length > 0 ? {
        g: common_vendor.f(historyList.value, (item, index, i0) => {
          return {
            a: common_vendor.t(item),
            b: index,
            c: common_vendor.o(($event) => selectHistory(item), index)
          };
        })
      } : {});
    };
  }
};
wx.createComponent(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/searchBar/searchBar.js.map
