"use strict";
Object.defineProperty(exports, Symbol.toStringTag, { value: "Module" });
const common_vendor = require("./common/vendor.js");
if (!Math) {
  "./pages/UserInfo/UserInfo.js";
  "./pages/User/User.js";
  "./pages/test/test.js";
  "./pages/UserRegistration/UserRegistration.js";
  "./pages/index/index.js";
  "./pages/FirstUserInformation/FirstUserInformation.js";
  "./pages/ChangeUserInformation/ChangeUserInformation.js";
  "./pages/PascalCase/PascalCase.js";
  "./pages/sss/sss.js";
  "./pages/SearchIndex/SearchIndex.js";
  "./pages/Work/Work.js";
  "./pages/OtherIndex/OtherIndex.js";
  "./pages/UserWork/UserWork.js";
}
const _sfc_main = {
  onLaunch: function() {
    common_vendor.index.$baseURL = "http://localhost:8080";
    common_vendor.index.__f__("log", "at App.vue:7", "App Launch");
    common_vendor.index.__f__("log", "at App.vue:8", "基础URL已设置:", common_vendor.index.$baseURL);
  },
  onShow: function() {
    common_vendor.index.__f__("log", "at App.vue:11", "App Show");
  },
  onHide: function() {
    common_vendor.index.__f__("log", "at App.vue:14", "App Hide");
  }
};
function createApp() {
  const app = common_vendor.createSSRApp(_sfc_main);
  const pinia = common_vendor.createPinia();
  app.use(pinia);
  return {
    app
  };
}
createApp().app.mount("#app");
exports.createApp = createApp;
//# sourceMappingURL=../.sourcemap/mp-weixin/app.js.map
