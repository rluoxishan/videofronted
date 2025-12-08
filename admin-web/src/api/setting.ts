// @ts-ignore
import request from './index.js';
import type { SystemSetting} from '../types/index';
// 获取系统设置
export function getSettings() {
  return request({
    url: '/settings',
    method: 'GET'
  });
}

// 保存系统设置
export const saveSettings = (data: SystemSetting) => { // 用你定义的类型
  return request<SystemSetting>({
    url: '/settings',
    method: 'post',
    data
  });
}
