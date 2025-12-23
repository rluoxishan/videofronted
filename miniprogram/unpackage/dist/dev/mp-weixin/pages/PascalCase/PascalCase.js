"use strict";
const common_vendor = require("../../common/vendor.js");
const stores_userData = require("../../stores/userData.js");
if (!Array) {
  const _easycom_uni_tag2 = common_vendor.resolveComponent("uni-tag");
  const _easycom_uni_file_picker2 = common_vendor.resolveComponent("uni-file-picker");
  (_easycom_uni_tag2 + _easycom_uni_file_picker2)();
}
const _easycom_uni_tag = () => "../../uni_modules/uni-tag/components/uni-tag/uni-tag.js";
const _easycom_uni_file_picker = () => "../../uni_modules/uni-file-picker/components/uni-file-picker/uni-file-picker.js";
if (!Math) {
  (_easycom_uni_tag + _easycom_uni_file_picker)();
}
const _sfc_main = {
  __name: "PascalCase",
  setup(__props) {
    const store = stores_userData.useUserDataStore();
    const token = common_vendor.computed(() => store.token);
    const content = common_vendor.ref("");
    const video_urls = common_vendor.ref([]);
    const video_url = common_vendor.ref("");
    const image_urls = common_vendor.ref([]);
    const uploadedUrls = common_vendor.ref([]);
    const change_button = common_vendor.ref("上传图片");
    const imageOrvideo = common_vendor.ref("image");
    const ifvideo = common_vendor.ref(false);
    const ifup = common_vendor.ref(true);
    const filePickerRef = common_vendor.ref(null);
    const isFocused = common_vendor.ref(false);
    const realTextareaRef = common_vendor.ref(null);
    const formattedContent = common_vendor.computed(() => {
      const text = content.value;
      if (!text)
        return [{
          type: "text",
          text: ""
        }];
      const segments = [];
      const regex = /(#(?:[a-zA-Z0-9_\u4e00-\u9fa5]+))/g;
      let lastIndex = 0;
      let match;
      while ((match = regex.exec(text)) !== null) {
        if (match.index > lastIndex) {
          segments.push({
            type: "text",
            text: text.slice(lastIndex, match.index)
          });
        }
        segments.push({
          type: "tag",
          text: match[0]
        });
        lastIndex = match.index + match[0].length;
      }
      if (lastIndex < text.length) {
        segments.push({
          type: "text",
          text: text.slice(lastIndex)
        });
      }
      return segments;
    });
    function focusInput() {
      isFocused.value = true;
      common_vendor.nextTick$1(() => {
        var _a;
        (_a = realTextareaRef.value) == null ? void 0 : _a.focus();
      });
    }
    function onRealInput(e) {
    }
    const recommendedTags = common_vendor.ref([
      "日常",
      "旅行",
      "美食",
      "摄影",
      "运动",
      "学习",
      "心情",
      "宠物",
      "科技",
      "穿搭"
    ]);
    function addTag(tag) {
      const tagWithHash = `#${tag}`;
      const current = content.value.trim();
      const newContent = current ? `${current} ${tagWithHash}` : tagWithHash;
      content.value = newContent;
    }
    function extractTags(text) {
      const tagRegex = /#([a-zA-Z0-9_\u4e00-\u9fa5]+)/g;
      const matches = text.match(tagRegex);
      if (!matches)
        return [];
      return matches.map((tag) => tag.slice(1));
    }
    const up_content = common_vendor.ref("上传图片");
    function Onclick() {
      var _a;
      if (imageOrvideo.value === "image") {
        imageOrvideo.value = "video";
        change_button.value = "上传图片";
        up_content.value = "上传视频";
        video_url.value = "";
        ifvideo.value = true;
      } else {
        imageOrvideo.value = "image";
        change_button.value = "上传视频";
        up_content.value = "上传图片";
        ifvideo.value = false;
        ifup.value = true;
      }
      (_a = filePickerRef.value) == null ? void 0 : _a.clearFiles();
    }
    const isImage = (path) => {
      var _a;
      const ext = (_a = path.split(".").pop()) == null ? void 0 : _a.toLowerCase();
      return ["jpg", "jpeg", "png", "gif", "webp"].includes(ext || "");
    };
    const isVideo = (path) => {
      var _a;
      const ext = (_a = path.split(".").pop()) == null ? void 0 : _a.toLowerCase();
      return ["mp4", "mov", "avi", "mkv", "flv"].includes(ext || "");
    };
    const image_count = common_vendor.ref(0);
    const video_count = common_vendor.ref(0);
    async function handleSelect(e) {
      const tempFiles = e.tempFiles || [];
      const images = tempFiles.filter((item) => isImage(item.name));
      const videos = tempFiles.filter((item) => isVideo(item.name));
      common_vendor.index.__f__("log", "at pages/PascalCase/PascalCase.vue:222", images);
      const current_image_count = images.length;
      const current_video_count = videos.length;
      if (current_image_count > 0) {
        if (current_image_count + image_count.value > 9) {
          common_vendor.index.showToast({ title: "最多上传9张图片", icon: "none" });
          e.tempFiles.clearFiles();
          return;
        }
        image_count.value += current_image_count;
        imageOrvideo.value = "image";
        image_urls.value = [...image_urls.value, ...images];
        common_vendor.index.__f__("log", "at pages/PascalCase/PascalCase.vue:239", image_count.value);
        video_urls.value = [];
        ifvideo.value = false;
        ifup.value = true;
      } else if (current_video_count > 0) {
        if (current_video_count + video_count.value > 1) {
          common_vendor.index.showToast({ title: "最多上传1个视频", icon: "none" });
          return;
        }
        video_count.value = 1;
        imageOrvideo.value = "video";
        video_urls.value = videos;
        image_urls.value = [];
        ifvideo.value = true;
        ifup.value = false;
        video_url.value = videos[0].url || videos[0].path;
      }
    }
    function handleDelete(e) {
      const { tempFile } = e;
      if (isVideo(tempFile.name)) {
        video_count.value = 0;
        ifvideo.value = false;
        video_urls.value = [];
        video_url.value = "";
      } else {
        if (image_count.value > 0) {
          image_count.value--;
        }
        image_urls.value = image_urls.value.filter((img) => img.uuid !== tempFile.uuid);
      }
      if (image_urls.value.length === 0 && video_urls.value.length === 0) {
        ifup.value = true;
      }
    }
    function handleSuccess() {
      common_vendor.index.__f__("log", "at pages/PascalCase/PascalCase.vue:285", "上传成功（组件内部）");
    }
    function handleFail(err) {
      common_vendor.index.__f__("log", "at pages/PascalCase/PascalCase.vue:289", "上传失败", err);
    }
    function handleProgress(progress) {
      common_vendor.index.__f__("log", "at pages/PascalCase/PascalCase.vue:293", "上传进度", progress);
    }
    const imageStyles = common_vendor.ref({
      width: "220rpx",
      height: "220rpx",
      border: {
        color: "black",
        width: "1rpx",
        style: "solid"
      },
      background: "#f5f5f5"
    });
    common_vendor.ref("color: #999; font-size: 32rpx; line-height: 1.5");
    function generateUniqueFileName(originalPath, prefix = "") {
      const fileExtension = originalPath.slice(originalPath.lastIndexOf("."));
      const timestamp = Date.now();
      const randomStr = Math.random().toString(36).slice(2, 8);
      return `${prefix}${timestamp}_${randomStr}${fileExtension}`;
    }
    async function request() {
      if (!content.value.trim()) {
        common_vendor.index.showToast({
          title: "内容不能为空",
          icon: "none"
        });
        return;
      }
      common_vendor.index.showLoading({
        title: "发布中...",
        mask: true
      });
      uploadedUrls.value = [];
      try {
        if (video_urls.value.length === 1) {
          const size = video_urls.value[0].size;
          const filePath = video_urls.value[0].path;
          if (size > 1024 * 1024 * 1024) {
            common_vendor.index.showToast({
              title: "视频文件过大",
              icon: "error"
            });
            return;
          } else {
            const ossRes = await common_vendor.index.request({
              url: `${common_vendor.index.$baseURL}/oss/sts-token`,
              // url: "http://localhost:8080/oss/sts-token",
              method: "POST",
              header: {
                Authorization: token.value
              },
              data: {
                bizType: "works_upload",
                fileType: "video"
              },
              timeout: 5e3
            });
            const credentials = ossRes.data.data;
            const formData = {
              "key": credentials.uploadPath + generateUniqueFileName(filePath),
              // 2. 这三个是V1签名的核心字段，直接从你打印的对象里取
              "policy": credentials.policy,
              "OSSAccessKeyId": credentials.accessKeyId,
              "signature": credentials.signature,
              // 注意：字段名是 signature，不是 xossSignature
              // 3. 使用STS时必须包含的安全令牌
              "x-oss-security-token": credentials.securityToken,
              // 4. 告诉OSS成功后返回200状态码
              "success_action_status": "200"
              // ！！！ 关键：删除所有V4签名特有的字段 ！！！
            };
            const uploadRes = await common_vendor.index.uploadFile({
              url: credentials.host,
              filePath,
              name: "file",
              formData
            });
            if (uploadRes.statusCode === 200) {
              const vedioUrl = `${credentials.host}/${formData.key}`;
              common_vendor.index.__f__("log", "at pages/PascalCase/PascalCase.vue:477", vedioUrl);
              uploadedUrls.value.push(vedioUrl);
            } else {
              throw new Error("视频上传失败");
            }
          }
        } else if (image_urls.value.length > 0) {
          for (const img of image_urls.value) {
            const ossRes = await common_vendor.index.request({
              url: `${common_vendor.index.$baseURL}/oss/sts-token`,
              // url: "http://localhost:8080/oss/sts-token",
              method: "POST",
              header: {
                Authorization: token.value
              },
              data: {
                bizType: "works_upload",
                fileType: "image"
              },
              timeout: 5e3
            });
            const credentials = ossRes.data.data;
            common_vendor.index.__f__("log", "at pages/PascalCase/PascalCase.vue:506", "push");
            common_vendor.index.__f__("log", "at pages/PascalCase/PascalCase.vue:507", credentials);
            const formData = {
              "key": credentials.uploadPath + generateUniqueFileName(img.path),
              // 2. 这三个是V1签名的核心字段，直接从你打印的对象里取
              "policy": credentials.policy,
              "OSSAccessKeyId": credentials.accessKeyId,
              "signature": credentials.signature,
              // 注意：字段名是 signature，不是 xossSignature
              // 3. 使用STS时必须包含的安全令牌
              "x-oss-security-token": credentials.securityToken,
              // 4. 告诉OSS成功后返回200状态码
              "success_action_status": "200"
              // ！！！ 关键：删除所有V4签名特有的字段 ！！！
            };
            common_vendor.index.__f__("log", "at pages/PascalCase/PascalCase.vue:521", formData.key);
            const uploadRes = await common_vendor.index.uploadFile({
              url: credentials.host,
              filePath: img.path,
              name: "file",
              formData
            });
            if (uploadRes.statusCode === 200) {
              const imageUrl = `${credentials.host}/${formData.key}`;
              common_vendor.index.__f__("log", "at pages/PascalCase/PascalCase.vue:532", "服务器返回的路径" + imageUrl);
              uploadedUrls.value.push(imageUrl);
            } else {
              throw new Error(`图片 ${img.name} 上传失败`);
            }
          }
        }
        const res = await common_vendor.index.request({
          url: `${common_vendor.index.$baseURL}/release/application`,
          // url: "http://localhost:8080/release/application",
          method: "POST",
          header: {
            Authorization: token.value
          },
          data: {
            content: content.value,
            image_urls: uploadedUrls.value,
            video_url: video_urls.value.length ? uploadedUrls.value[0] : "",
            //新增tags字段
            tags: extractTags(content.value)
          },
          timeout: 5e3
        });
        common_vendor.index.__f__("log", "at pages/PascalCase/PascalCase.vue:557", res);
        common_vendor.index.hideLoading();
        if (res.data.code === 200) {
          common_vendor.index.showToast({
            title: "发布成功",
            icon: "success",
            duration: 1e3
          });
          setTimeout(() => common_vendor.index.navigateBack(), 1e3);
        } else {
          common_vendor.index.showToast({
            title: res.data.message || "发布失败",
            icon: "none"
          });
        }
      } catch (err) {
        common_vendor.index.hideLoading();
        common_vendor.index.__f__("error", "at pages/PascalCase/PascalCase.vue:575", "发布异常:", err);
        common_vendor.index.showToast({
          title: "操作失败，请重试",
          icon: "none"
        });
      }
    }
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.t(change_button.value),
        b: common_vendor.o(Onclick),
        c: common_vendor.o(request),
        d: !content.value.trim() && !isFocused.value
      }, !content.value.trim() && !isFocused.value ? {} : {}, {
        e: common_vendor.f(formattedContent.value, (segment, index, i0) => {
          return {
            a: common_vendor.t(segment.text),
            b: index,
            c: common_vendor.n(segment.type === "tag" ? "highlight-tag" : "")
          };
        }),
        f: isFocused.value
      }, isFocused.value ? {} : {}, {
        g: common_vendor.o(focusInput),
        h: common_vendor.o([($event) => content.value = $event.detail.value, onRealInput]),
        i: common_vendor.o(($event) => isFocused.value = false),
        j: common_vendor.o(($event) => isFocused.value = true),
        k: content.value,
        l: recommendedTags.value.length > 0
      }, recommendedTags.value.length > 0 ? {
        m: common_vendor.f(recommendedTags.value, (tag, k0, i0) => {
          return {
            a: "7f719ea0-0-" + i0,
            b: common_vendor.p({
              text: "#" + tag,
              type: "success"
            }),
            c: tag,
            d: common_vendor.o(($event) => addTag(tag), tag)
          };
        })
      } : {}, {
        n: common_vendor.t(up_content.value),
        o: common_vendor.n(imageOrvideo.value == "image" ? "custom-upload-btn" : "custom-upload-btn-video"),
        p: ifup.value,
        q: common_vendor.sr(filePickerRef, "7f719ea0-1", {
          "k": "filePickerRef"
        }),
        r: common_vendor.o(handleSelect),
        s: common_vendor.o(handleDelete),
        t: common_vendor.o(handleSuccess),
        v: common_vendor.o(handleFail),
        w: common_vendor.o(handleProgress),
        x: common_vendor.p({
          ["file-mediatype"]: imageOrvideo.value,
          limit: "9",
          ["image-styles"]: imageStyles.value,
          mode: "grid",
          ["auto-upload"]: false
        }),
        y: ifvideo.value && video_url.value,
        z: video_url.value
      });
    };
  }
};
wx.createPage(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/PascalCase/PascalCase.js.map
