// src/api/profile.ts
import request from './index';
import type { UserInfo } from '../types/index'; // 导入用户信息类型

// 获取个人信息
export function getProfile(): Promise<UserInfo> {
  return request({
    url: '/profile',
    method: 'GET'
  });
}

// 更新个人信息（参数类型为 UserInfo 的部分字段）
export function updateProfile(data: Partial<UserInfo>): Promise<UserInfo> {
  return request({
    url: '/profile',
    method: 'PUT',
    data
  });
}

// 修改密码（定义密码修改参数类型）
interface ChangePasswordParams {
  oldPassword: string;
  newPassword: string;
  confirmPassword: string;
}
export function changePassword(data: ChangePasswordParams): Promise<{ success: boolean }> {
  return request({
    url: '/profile/password',
    method: 'PUT',
    data
  });
}

// 上传头像（参数为 FormData 类型）
export function updateAvatar(formData: FormData): Promise<{ avatar: string }> {
  return request({
    url: '/profile/avatar',
    method: 'POST',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  });
}