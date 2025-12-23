"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_userData = require("../../stores/userData.js");
const MAX_LENGTH = 40;
const _sfc_main = {
  __name: "likeCard",
  props: {
    workInfo: Object,
    type: String
  },
  setup(__props) {
    const props = __props;
    const store = stores_userData.useUserDataStore();
    const inf = common_vendor.computed(() => ({
      ...props.workInfo,
      index: 1
    }));
    const isLiked = ref(false);
    const isCollected = ref(false);
    function handleClick(num) {
      if (num == 0) {
        const Id = encodeURIComponent(userId.value);
        common_vendor.index.navigateTo({
          url: `/pages/OtherIndex/OtherIndex?userId=${Id}`
        });
      } else if (num == 1) {
        const workInfoStr = inf.value;
        if (props.type == "like") {
          isLiked.value = true;
        } else if (props.type = "collect") {
          isCollected.validImages = true;
        }
        store.setCurrentIscollected(isCollected.validImages);
        store.setCurrentIsliked(isLiked.value);
        const storageKey = `workInfo_${Date.now()}_${props.workInfo.id}`;
        common_vendor.index.setStorageSync(storageKey, workInfoStr);
        common_vendor.index.navigateTo({
          url: `/pages/UserWork/UserWork?storageKey=${storageKey}`
        });
      }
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
    common_vendor.computed(() => {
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
    const publisher = common_vendor.computed(() => {
      var _a;
      return ((_a = props.workInfo) == null ? void 0 : _a.publisher) || {};
    });
    const userId = common_vendor.computed(() => {
      var _a;
      return (_a = publisher.value) == null ? void 0 : _a.id;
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
        a: publisher.value.avatar,
        b: common_vendor.t(publisher.value.name),
        c: common_vendor.o(($event) => handleClick(0)),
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
        p: tagString.value
      }, tagString.value ? {
        q: common_vendor.t(tagString.value)
      } : {}, {
        r: common_vendor.o(($event) => handleClick(1))
      });
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-f505899d"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/likeCard/likeCard.js.map
