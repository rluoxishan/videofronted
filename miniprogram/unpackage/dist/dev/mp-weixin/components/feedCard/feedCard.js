"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_userData = require("../../stores/userData.js");
const MAX_LENGTH = 40;
const _sfc_main = {
  __name: "feedCard",
  props: {
    workInfo: Object
  },
  setup(__props) {
    const props = __props;
    const store = stores_userData.useUserDataStore();
    const publisher = common_vendor.computed(() => ({
      avatar: store.avatar_url,
      name: store.name
    }));
    const inf = common_vendor.computed(() => ({
      ...props.workInfo,
      publisher: publisher.value,
      // ✅ 作为嵌套对象
      index: 1
    }));
    function handleOnclik() {
      const workInfoStr = inf.value;
      store.setCurrentIscollected(props.workInfo.isLiked);
      store.setCurrentIsliked(props.workInfo.isCollected);
      const storageKey = `workInfo_${Date.now()}_${props.workInfo.id}`;
      common_vendor.index.setStorageSync(storageKey, workInfoStr);
      common_vendor.index.navigateTo({
        url: `/pages/UserWork/UserWork?storageKey=${storageKey}`
      });
    }
    common_vendor.computed(() => {
      var _a;
      return ((_a = props.workInfo) == null ? void 0 : _a.id) || "";
    });
    const content = common_vendor.computed(() => {
      var _a;
      return ((_a = props.workInfo) == null ? void 0 : _a.content) || "";
    });
    const tags = common_vendor.computed(() => {
      var _a;
      return ((_a = props.workInfo) == null ? void 0 : _a.tags) || [];
    });
    const resources = common_vendor.computed(() => {
      var _a;
      return ((_a = props.workInfo) == null ? void 0 : _a.resources) || [];
    });
    const publish_time = common_vendor.computed(() => {
      var _a;
      return ((_a = props.workInfo) == null ? void 0 : _a.publish_time) || "";
    });
    common_vendor.computed(() => {
      var _a;
      return ((_a = props.workInfo) == null ? void 0 : _a.status) || 0;
    });
    common_vendor.computed(() => {
      var _a;
      return ((_a = props.workInfo) == null ? void 0 : _a.like_count) || 0;
    });
    common_vendor.computed(() => {
      var _a;
      return ((_a = props.workInfo) == null ? void 0 : _a.comment_count) || 0;
    });
    common_vendor.computed(() => {
      var _a;
      return ((_a = props.workInfo) == null ? void 0 : _a.collect_count) || 0;
    });
    common_vendor.computed(() => {
      var _a;
      return ((_a = props.workInfo) == null ? void 0 : _a.view_count) || 0;
    });
    const tagString = common_vendor.computed(() => {
      if (!tags.value || !Array.isArray(tags.value) || tags.value.length === 0) {
        return "";
      }
      const tagNames = tags.value.filter((tag) => tag && tag.name).map((tag) => tag.name);
      if (tagNames.length === 0)
        return "";
      return "#" + tagNames.join(" #");
    });
    const hasMedia = common_vendor.computed(() => resources.value && resources.value.length > 0);
    const isVideo = common_vendor.computed(() => {
      var _a;
      return resources.value && resources.value.length === 1 && ((_a = resources.value[0]) == null ? void 0 : _a.type) === 0;
    });
    const videoUrl = common_vendor.computed(() => {
      if (resources.value && resources.value[0] && isVideo.value) {
        return resources.value[0].url;
      }
      return "";
    });
    const validImages = common_vendor.computed(() => {
      if (!resources.value || resources.value.length === 0)
        return [];
      return resources.value.filter((item) => item && item.type === 1).map((item) => item.url).filter((url) => url);
    });
    const truncatedContent = common_vendor.computed(() => {
      const text = content.value || "";
      if (text.length <= MAX_LENGTH)
        return text;
      return text.slice(0, MAX_LENGTH) + "...";
    });
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.t(publish_time.value),
        b: tagString.value
      }, tagString.value ? {
        c: common_vendor.t(tagString.value)
      } : {}, {
        d: hasMedia.value
      }, hasMedia.value ? common_vendor.e({
        e: isVideo.value
      }, isVideo.value ? {
        f: videoUrl.value
      } : validImages.value.length > 0 ? common_vendor.e({
        h: validImages.value.length === 1
      }, validImages.value.length === 1 ? {
        i: validImages.value[0]
      } : validImages.value.length <= 4 ? {
        k: common_vendor.f(validImages.value, (img, index, i0) => {
          return {
            a: index,
            b: img
          };
        })
      } : validImages.value.length <= 6 ? {
        m: common_vendor.f(validImages.value, (img, index, i0) => {
          return {
            a: index,
            b: img
          };
        })
      } : {
        n: common_vendor.f(validImages.value, (img, index, i0) => {
          return {
            a: index,
            b: img
          };
        })
      }, {
        j: validImages.value.length <= 4,
        l: validImages.value.length <= 6
      }) : {}, {
        g: validImages.value.length > 0
      }) : {}, {
        o: common_vendor.t(truncatedContent.value),
        p: common_vendor.o(handleOnclik),
        q: !hasMedia.value ? 1 : ""
      });
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-31ece702"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/feedCard/feedCard.js.map
