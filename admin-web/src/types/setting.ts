// 系统设置类型
export interface SystemSettings {
  systemName: string;
  systemVersion: string;
  domain: string;
  language: 'zh-CN' | 'en-US' | 'ja-JP';
  description: string;
  timezone: string;
  dateFormat: 'YYYY-MM-DD' | 'MM/DD/YYYY' | 'DD-MM-YYYY';
  switches: {
    register: boolean; // 开启注册
    captchaLogin: boolean; // 验证码登录
    emailNotify: boolean; // 邮件通知
    dataStat: boolean; // 数据统计
  };
  security: {
    passwordExpire: 'never' | '30' | '90' | '180' | '365';
    loginFailLimit: '5' | '10' | '0';
    sensitiveVerify: 'password' | 'sms' | 'email' | 'none';
    https: 'on' | 'off';
    xssProtect: boolean;
    csrfProtect: boolean;
    sqlInjectionProtect: boolean;
    ipWhitelist: string[];
  };
  notification: {
    channels: {
      system: boolean;
      email: boolean;
      sms: boolean;
      wechat: boolean;
    };
    smtp: {
      host: string;
      port: string;
      account: string;
      password: string;
    };
    templates: {
      register: 'default' | 'custom';
      resetPassword: 'default' | 'custom';
      audit: 'default' | 'custom';
    };
  };
  update: {
    currentVersion: string;
    latestVersion: string;
    hasUpdate: boolean;
    changelog: string[];
  };
}