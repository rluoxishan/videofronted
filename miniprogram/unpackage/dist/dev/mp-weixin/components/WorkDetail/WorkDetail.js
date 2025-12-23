"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_userData = require("../../stores/userData.js");
if (!Array) {
  const _easycom_uni_icons2 = common_vendor.resolveComponent("uni-icons");
  _easycom_uni_icons2();
}
const _easycom_uni_icons = () => "../../uni_modules/uni-icons/components/uni-icons/uni-icons.js";
if (!Math) {
  _easycom_uni_icons();
}
const MAX_LENGTH = 40;
const _sfc_main = {
  __name: "WorkDetail",
  props: {
    workInfo: {
      type: Object
    }
  },
  setup(__props) {
    const store = stores_userData.useUserDataStore();
    const token = common_vendor.computed(() => store.token);
    common_vendor.computed(() => store.avatar_url);
    common_vendor.computed(() => store.name);
    const props = __props;
    const workInfoState = common_vendor.ref({});
    const userId = common_vendor.computed(() => {
      var _a;
      return (_a = publisher.value) == null ? void 0 : _a.id;
    });
    const isLiked = common_vendor.ref(false);
    common_vendor.onMounted(() => {
      workInfoState.value = {
        ...props.workInfo
      };
      isLiked.value = store.isLiked;
      isCollected.value = store.isCollected;
    });
    common_vendor.watch(() => props.workInfo, (newVal) => {
      workInfoState.value = {
        ...newVal
      };
    }, {
      immediate: true
    });
    const id = common_vendor.computed(() => workInfoState.value.id);
    common_vendor.computed(() => workInfoState.value.content);
    const tags = common_vendor.computed(() => workInfoState.value.tags || []);
    const resources = common_vendor.computed(() => workInfoState.value.resources);
    const publisher = common_vendor.computed(() => workInfoState.value.publisher);
    const publish_time = common_vendor.computed(() => workInfoState.publish_time);
    const like_count = common_vendor.computed(() => workInfoState.value.like_count);
    const comment_count = common_vendor.computed(() => workInfoState.value.comment_count);
    const collect_count = common_vendor.computed(() => workInfoState.value.collect_count);
    const isCollected = common_vendor.ref(false);
    const hasMedia = common_vendor.computed(() => {
      return resources.value && resources.value.length > 0;
    });
    const newComment = common_vendor.ref("");
    const showCommentBox = common_vendor.ref(true);
    const comments = common_vendor.ref([]);
    const inf = common_vendor.computed(() => {
      return {
        ...workInfoState.value,
        isLiked: isLiked.value,
        isCollected: isCollected.value,
        index: 0
      };
    });
    const video = common_vendor.computed(() => {
      return resources.value && resources.value.length === 1 && resources.value[0].type === 0;
    });
    const validImages = common_vendor.computed(() => {
      if (!resources.value || resources.value.length === 0) {
        return [];
      }
      return resources.value.filter((item) => item.type === 1).map((item) => item.url);
    });
    const truncatedContent = common_vendor.computed(() => {
      var _a;
      const rawContent = (_a = workInfoState.value) == null ? void 0 : _a.content;
      let str = "";
      if (typeof rawContent === "string") {
        str = rawContent;
      } else if (rawContent != null) {
        str = String(rawContent);
      }
      return str.length > MAX_LENGTH ? str.slice(0, MAX_LENGTH) + "..." : str;
    });
    const isFourGrid = common_vendor.computed(() => {
      return !video.value && resources.value.length === 4;
    });
    async function handleComment() {
      showCommentBox.value = !showCommentBox.value;
      if (showCommentBox.value) {
        try {
          const res = await common_vendor.index.request({
            url: `${common_vendor.index.$baseURL}/works/${id.value}/comments`,
            // url: `http://localhost:8080/works/${id.value}/comments`,
            method: "GET"
          });
          const r = res.data;
          common_vendor.index.__f__("log", "at components/WorkDetail/WorkDetail.vue:214", "获取评论");
          common_vendor.index.__f__("log", "at components/WorkDetail/WorkDetail.vue:216", r);
          if (r.code == 200) {
            comments.value = r.data.list;
          }
        } catch (e) {
          common_vendor.index.__f__("error", "at components/WorkDetail/WorkDetail.vue:221", e);
        }
      }
      if (showCommentBox.value) {
        common_vendor.index.$emit("show-comment-box");
      } else {
        common_vendor.index.$emit("hide-comment-box");
      }
    }
    function closeCommentBox() {
      showCommentBox.value = false;
      common_vendor.index.$emit("hide-comment-box");
    }
    function handleClick(num) {
      if (num == 0) {
        const Id = encodeURIComponent(userId.value);
        common_vendor.index.navigateTo({
          url: `/pages/OtherIndex/OtherIndex?userId=${Id}`
        });
      } else if (num == 1) {
        const workInfoStr = inf.value;
        const storageKey = `workInfo_${Date.now()}_${workInfoState.value.id}`;
        common_vendor.index.setStorageSync(storageKey, workInfoStr);
        common_vendor.index.navigateTo({
          url: `/pages/UserWork/UserWork?storageKey=${storageKey}`
        });
      }
    }
    async function handleLike() {
      isLiked.value = !isLiked.value;
      try {
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/works/like`,
          // url: 'http://localhost:8080/works/like',
          method: "POST",
          header: {
            Authorization: token.value
          },
          data: {
            workid: id.value,
            operation: isLiked.value
          }
        });
        const r = res.data;
        common_vendor.index.__f__("log", "at components/WorkDetail/WorkDetail.vue:272", "点赞");
        common_vendor.index.__f__("log", "at components/WorkDetail/WorkDetail.vue:273", r);
        if (r.code == 200) {
          isLiked.value = r.data.is_liked;
          workInfoState.value.like_count = r.data.like_count;
        }
      } catch (e) {
        common_vendor.index.__f__("log", "at components/WorkDetail/WorkDetail.vue:280", "点赞出错" + e);
      }
    }
    async function handleCollect() {
      isCollected.value = !isCollected.value;
      try {
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/works/collect`,
          // url: 'http://localhost:8080/works/collect',
          method: "POST",
          header: {
            Authorization: token.value
          },
          data: {
            workid: id.value,
            operation: isCollected.value
          }
        });
        const r = res.data;
        if (r.code == 200) {
          isCollected.value = r.data.is_collected;
          workInfoState.value.collect_count = r.data.collect_count;
        }
      } catch (e) {
        common_vendor.index.__f__("log", "at components/WorkDetail/WorkDetail.vue:306", "收藏出错" + e);
      }
    }
    async function submitComment() {
      if (!newComment.value.trim())
        return;
      try {
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/works/comment/publish`,
          // url: 'http://localhost:8080/works/comment/publish',
          method: "POST",
          header: {
            Authorization: token.value
          },
          data: {
            workid: id.value,
            content: newComment.value
          }
        });
        const r = res.data;
        common_vendor.index.__f__("log", "at components/WorkDetail/WorkDetail.vue:327", r);
        if (r.code == 200) {
          comments.value.push({
            publisher: r.data.comment.publisher,
            content: r.data.comment.content
          });
          common_vendor.index.__f__("log", "at components/WorkDetail/WorkDetail.vue:334", "comments");
          common_vendor.index.__f__("log", "at components/WorkDetail/WorkDetail.vue:335", comments.value);
          newComment.value = "";
          workInfoState.value.comment_count = r.data.comment_count;
        }
      } catch (e) {
        common_vendor.index.__f__("error", "at components/WorkDetail/WorkDetail.vue:344", "评论失败", e);
        common_vendor.index.showToast({
          title: "评论失败",
          icon: "none"
        });
      }
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: __props.workInfo
      }, __props.workInfo ? common_vendor.e({
        b: publisher.value.avatar,
        c: common_vendor.t(publisher.value.name),
        d: common_vendor.t(publish_time.value),
        e: _ctx.index === 1
      }, _ctx.index === 1 ? {
        f: common_vendor.p({
          type: "more",
          size: "30"
        }),
        g: common_vendor.o(handleClick)
      } : {}, {
        h: common_vendor.f(tags.value, (tag, index, i0) => {
          return {
            a: common_vendor.t(tag.name),
            b: index
          };
        }),
        i: common_vendor.o(($event) => handleClick(0)),
        j: common_vendor.t(truncatedContent.value),
        k: common_vendor.o(($event) => handleClick(1)),
        l: hasMedia.value
      }, hasMedia.value ? common_vendor.e({
        m: video.value
      }, video.value ? {
        n: resources.value[0].url
      } : {
        o: common_vendor.f(validImages.value, (item, index, i0) => {
          return {
            a: item,
            b: index
          };
        }),
        p: common_vendor.n({
          "four-grid": isFourGrid.value
        })
      }) : {}, {
        q: common_vendor.p({
          type: isLiked.value ? "heart-filled" : "heart",
          color: isLiked.value ? "#e74c3c" : "#999",
          size: "22"
        }),
        r: common_vendor.t(like_count.value),
        s: common_vendor.o(handleLike),
        t: common_vendor.p({
          type: isCollected.value ? "star-filled" : "star",
          color: isCollected.value ? "#f39c12" : "#999",
          size: "22"
        }),
        v: common_vendor.t(collect_count.value),
        w: common_vendor.o(handleCollect),
        x: common_vendor.p({
          type: "chatbubble",
          color: "#999",
          size: "22"
        }),
        y: common_vendor.t(comment_count.value),
        z: common_vendor.o(handleComment),
        A: showCommentBox.value
      }, showCommentBox.value ? {
        B: common_vendor.o(closeCommentBox)
      } : {}, {
        C: showCommentBox.value
      }, showCommentBox.value ? {
        D: common_vendor.f(comments.value, (comment, index, i0) => {
          return {
            a: comment.publisher.avatar,
            b: common_vendor.t(comment.publisher.name),
            c: common_vendor.t(comment.content),
            d: index
          };
        }),
        E: common_vendor.o(submitComment),
        F: newComment.value,
        G: common_vendor.o(($event) => newComment.value = $event.detail.value),
        H: common_vendor.o(submitComment)
      } : {}) : {});
    };
  }
};
const Component = /* @__PURE__ */ common_vendor._export_sfc(_sfc_main, [["__scopeId", "data-v-b8d9c4c8"]]);
wx.createComponent(Component);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/components/WorkDetail/WorkDetail.js.map
