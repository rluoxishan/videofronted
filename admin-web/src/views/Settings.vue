<template>
  <div class="settings-container">
    <div class="settings-header">
      <h2>系统设置</h2>
      <p>配置系统相关参数和全局选项</p>
    </div>

    <div class="settings-content">
      <form @submit.prevent="handleSubmit" class="settings-form">
        <div class="form-section">
          <h3 class="section-title">网站基本设置</h3>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">网站名称</label>
              <input
                type="text"
                v-model="form.siteName"
                class="form-input"
                placeholder="请输入网站名称"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label">网站域名</label>
              <input
                type="url"
                v-model="form.siteDomain"
                class="form-input"
                placeholder="请输入网站域名（如 https://example.com）"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label">网站描述</label>
              <input
                type="text"
                v-model="form.siteDesc"
                class="form-input"
                placeholder="请输入网站描述"
                maxlength="100"
              />
            </div>

            <div class="form-group">
              <label class="form-label">联系邮箱</label>
              <input
                type="email"
                v-model="form.contactEmail"
                class="form-input"
                placeholder="请输入联系邮箱"
                required
              />
            </div>
          </div>
        </div>

        <div class="form-section">
          <h3 class="section-title">安全设置</h3>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">登录验证码</label>
              <select v-model="form.loginCaptcha" class="form-select" required>
                <option value="enabled">启用</option>
                <option value="disabled">禁用</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">密码复杂度要求</label>
              <select v-model="form.passwordComplexity" class="form-select" required>
                <option value="low">低（仅需6位以上）</option>
                <option value="medium">中（字母+数字）</option>
                <option value="high">高（字母+数字+特殊字符）</option>
              </select>
            </div>

            <div class="form-group">
              <label class="form-label">token 过期时间（小时）</label>
              <input
                type="number"
                v-model="form.tokenExpireHours"
                class="form-input"
                min="1"
                max="720"
                placeholder="请输入 token 过期时间（默认 24 小时）"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label">登录失败锁定次数</label>
              <input
                type="number"
                v-model="form.loginFailLockCount"
                class="form-input"
                min="3"
                max="20"
                placeholder="登录失败 N 次后锁定账号（默认 5 次）"
                required
              />
            </div>
          </div>
        </div>

        <div class="form-section">
          <h3 class="section-title">上传设置</h3>
          <div class="form-grid">
            <div class="form-group">
              <label class="form-label">最大上传文件大小（MB）</label>
              <input
                type="number"
                v-model="form.maxUploadSize"
                class="form-input"
                min="1"
                max="1024"
                placeholder="请输入最大上传文件大小（默认 50 MB）"
                required
              />
            </div>

            <div class="form-group">
              <label class="form-label">允许上传的文件类型</label>
              <input
                type="text"
                v-model="form.allowUploadTypes"
                class="form-input"
                placeholder="用逗号分隔（如 jpg,png,pdf,doc）"
                required
              />
            </div>
          </div>
        </div>

        <div class="form-actions">
          <button type="submit" class="btn btn-primary" :disabled="loading">
            <span v-if="loading" class="loading-spinner"></span>
            保存设置
          </button>
          <button type="button" class="btn btn-secondary" @click="resetForm">重置默认</button>
        </div>
      </form>
    </div>
  </div>
</template>

<script setup lang="ts">


import { ref, onMounted } from 'vue';
// 核心修复1：用 // @ts-ignore 忽略 setting.js 的类型警告
// @ts-ignore
import { getSettings, saveSettings } from '../api/setting';
// 核心修复2：使用仅类型导入（import type），适配 verbatimModuleSyntax 配置
import type { SystemSetting} from '../types/index';

// 加载状态
const loading = ref(false);
// 系统设置表单数据（类型为 SystemSettings）
const form = ref<SystemSetting>({
  id: '',
  siteTitle: '', // 对应 systemName
  siteLogo: '',
  siteDesc: '', // 对应 description
  siteKeyword: '',
  copyright: '',
  updateTime: '', // 必须给

  // 以下字段继续保留，接口已扩展
  systemName: '',
  systemVersion: '',
  domain: '',
  language: '',
  description: '',
  timezone: '',
  dateFormat: '',
  switches: {
    register: true,
    captchaLogin: true,
    emailNotify: true,
    dataStat: true
  },
  siteDomain: '',
  contactEmail: '',
  loginCaptcha: 'enabled',
  passwordComplexity: 'medium',
  tokenExpireHours: 24,
  loginFailLockCount: 5,
  maxUploadSize: 50,
  allowUploadTypes: 'jpg,png,gif,pdf,doc,docx,xls,xlsx'
});


// 页面挂载时获取系统设置
onMounted(async () => {
  try {
    loading.value = true;
    // @ts-ignore
    const data = await getSettings();
    // 核心修复2：合并数据后添加 as SystemSettings 断言
    form.value = { ...form.value, ...data } as SystemSetting;
  } catch (error) {
    console.error('获取系统设置失败：', error);
    alert('获取系统设置失败，请刷新重试！');
  } finally {
    loading.value = false;
  }
});

// 提交设置
const handleSubmit = async () => {
  try {
    loading.value = true;
    await saveSettings(form.value); // 现在参数类型匹配
    alert('系统设置保存成功！');
  } catch (error) {
    console.error('保存系统设置失败：', error);
    alert('保存系统设置失败，请重试！');
  } finally {
    loading.value = false;
  }
};


// 重置为默认设置
const resetForm = () => {
  // 核心修复3：重置时添加 as SystemSettings 断言
form.value = {
  id: '',
  siteTitle: 'Admin System', // 对应 systemName
  siteLogo: '',
  siteDesc: '后台管理系统', // 对应 description
  siteKeyword: '',
  copyright: '',
  updateTime: new Date().toISOString(), // 必须给

  // 以下字段继续保留（接口已扩展）
  systemName: 'Admin System',
  systemVersion: 'v1.0.0',
  domain: '',
  language: 'zh-CN',
  timezone: 'Asia/Shanghai',
  dateFormat: 'YYYY-MM-DD HH:mm:ss',
  switches: { register: true, captchaLogin: true, emailNotify: true, dataStat: true },
  siteDomain: '',
  contactEmail: '',
  loginCaptcha: 'enabled',
  passwordComplexity: 'medium',
  tokenExpireHours: 24,
  loginFailLockCount: 5,
  maxUploadSize: 50,
  allowUploadTypes: 'jpg,png,gif,pdf,doc,docx,xls,xlsx'
} as SystemSetting;// 强制断言
};

</script>

<style scoped>
/* 核心修复3：替换所有 @apply 为具体 CSS 样式，解决 unknown at rule 报错 */
.settings-container {
  padding: 24px;
  background-color: #f5f7fa;
  min-height: calc(100vh - 60px);
}

.settings-header {
  margin-bottom: 32px;
  text-align: center;
}

.settings-header h2 {
  font-size: 28px;
  color: #1d2129;
  font-weight: 600;
  margin: 0 0 8px 0;
}

.settings-header p {
  font-size: 16px;
  color: #9aa5b1;
  margin: 0;
}

.settings-content {
  max-width: 1200px;
  margin: 0 auto;
  background-color: #ffffff;
  border-radius: 12px;
  box-shadow: 0 4px 20px rgba(0, 0, 0, 0.08);
  padding: 32px;
  box-sizing: border-box;
}

.form-section {
  margin-bottom: 32px;
  padding-bottom: 24px;
  border-bottom: 1px solid #f0f2f5;
}

.form-section:last-child {
  margin-bottom: 0;
  padding-bottom: 0;
  border-bottom: none;
}

.section-title {
  font-size: 18px;
  color: #1d2129;
  font-weight: 600;
  margin: 0 0 24px 0;
  display: flex;
  align-items: center;
  gap: 8px;
}

.section-title::before {
  content: '';
  width: 4px;
  height: 20px;
  background-color: #165dff;
  border-radius: 2px;
}

.form-grid {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(350px, 1fr));
  gap: 24px;
}

.form-group {
  width: 100%;
}

.form-label {
  display: block;
  font-size: 14px;
  color: #1d2129;
  margin-bottom: 8px;
  font-weight: 500;
}

.form-input,
.form-select {
  width: 100%;
  padding: 12px 16px;
  border: 1px solid #e5e7eb;
  border-radius: 8px;
  font-size: 14px;
  color: #1d2129;
  box-sizing: border-box;
  transition: border-color 0.2s ease-in-out, box-shadow 0.2s ease-in-out;
}

.form-input:focus,
.form-select:focus {
  outline: none;
  border-color: #165dff;
  box-shadow: 0 0 0 2px rgba(22, 93, 255, 0.1);
}

.form-actions {
  display: flex;
  justify-content: flex-end;
  gap: 16px;
  margin-top: 24px;
}

.btn {
  padding: 10px 20px;
  border-radius: 8px;
  font-size: 14px;
  font-weight: 500;
  cursor: pointer;
  transition: all 0.2s ease-in-out;
  border: none;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: 8px;
}

.btn-primary {
  background-color: #165dff;
  color: #ffffff;
}

.btn-primary:hover {
  background-color: #1565c0;
}

.btn-primary:disabled {
  background-color: #85a5ff;
  cursor: not-allowed;
}

.btn-secondary {
  background-color: #f0f2f5;
  color: #1d2129;
}

.btn-secondary:hover {
  background-color: #e5e7eb;
}

.loading-spinner {
  width: 16px;
  height: 16px;
  border: 2px solid rgba(255, 255, 255, 0.3);
  border-top-color: #ffffff;
  border-radius: 50%;
  animation: spin 1s linear infinite;
}

@keyframes spin {
  to {
    transform: rotate(360deg);
  }
}

/* 响应式调整 */
@media (max-width: 992px) {
  .form-grid {
    grid-template-columns: repeat(auto-fit, minmax(300px, 1fr));
  }
}

@media (max-width: 768px) {
  .settings-content {
    padding: 24px;
  }

  .form-grid {
    grid-template-columns: 1fr;
  }

  .form-actions {
    flex-direction: column;
  }

  .btn {
    width: 100%;
  }
}
</style>