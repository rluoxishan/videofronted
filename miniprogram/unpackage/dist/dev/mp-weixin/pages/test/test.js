"use strict";
const common_vendor = require("../../common/vendor.js");
const _sfc_main = {
  __name: "test",
  setup(__props) {
    const resultMessage = common_vendor.ref("");
    const saveMessage = async () => {
      try {
        const path = `${common_vendor.index.env.USER_DATA_PATH}/hello.txt`;
        common_vendor.index.__f__("log", "at pages/test/test.vue:38", "✅ 用户数据路径:", path);
        const fs = common_vendor.index.getFileSystemManager();
        await new Promise((resolve, reject) => {
          fs.writeFile({
            filePath: path,
            data: "你好",
            encoding: "utf8",
            success: resolve,
            fail: reject
          });
        });
        const content = await new Promise((resolve, reject) => {
          fs.readFile({
            filePath: path,
            encoding: "utf8",
            success: (res) => resolve(res.data),
            fail: reject
          });
        });
        if (content === "你好") {
          resultMessage.value = "✅ 验证成功！文件已永久保存到用户数据目录";
          common_vendor.index.__f__("log", "at pages/test/test.vue:67", "✅ 文件内容验证:", content);
          common_vendor.index.showToast({
            title: "✅ 保存成功！文件永久存储",
            icon: "success"
          });
        } else {
          resultMessage.value = `⚠️ 验证失败！内容: "${content}"`;
          common_vendor.index.__f__("error", "at pages/test/test.vue:74", "❌ 内容不匹配:", content);
          common_vendor.index.showToast({
            title: "⚠️ 验证失败",
            icon: "none"
          });
        }
      } catch (e) {
        common_vendor.index.__f__("error", "at pages/test/test.vue:82", "❌ 操作失败:", e);
        resultMessage.value = `❌ 错误: ${e.errMsg || e.message}`;
        common_vendor.index.showToast({
          title: "❌ 保存失败",
          icon: "none"
        });
      }
    };
    return (_ctx, _cache) => {
      return common_vendor.e({
        a: common_vendor.o(saveMessage),
        b: resultMessage.value
      }, resultMessage.value ? {
        c: common_vendor.t(resultMessage.value)
      } : {});
    };
  }
};
wx.createPage(_sfc_main);
//# sourceMappingURL=../../../.sourcemap/mp-weixin/pages/test/test.js.map
