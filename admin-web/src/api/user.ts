import request from './request';
import type { LoginForm, UserInfo } from '../types/user';
import type { PageParams, PageResult ,UserItem} from '../types/index';
import type { UserForm } from '../types/index'; // UserForm 在 src/types/index.ts 中定义

// 登录参数类型
export interface LoginParams {
  username: string;
  password: string;
}

// 登录响应类型
interface LoginResult {
  code: number;
  data: {
    token: string;
    expiresIn: number;
  };
  message: string;
}

// 用户信息响应类型
interface UserInfoResult {
  code: number;
  data: UserInfo;
  message: string;
}

// 退出登录响应类型
interface LogoutResult {
  code: number;
  message: string;
}

// 登录接口
export const login = (params: LoginParams) => {
  return request<LoginResult['data']>({
    url: '/auth/login',
    method: 'post',
    data: params
  });
};

// 退出登录接口
export const logout = () => {
  return request<LogoutResult>({
    url: '/auth/logout',
    method: 'post'
  });
};

// 获取当前用户信息接口
export const getUserInfo = () => {
  return request<UserInfoResult['data']>({
    url: '/user/info',
    method: 'get'
  });
};

// 获取用户列表（分页+筛选）
export const getUserList = (params: PageParams) => {
  return request<PageResult<UserItem>>({
    url: '/system/user/list', // 后端接口地址，根据实际调整
    method: 'get',
    params
  });
};

// 添加用户
export const addUser = (data: Omit<UserForm, 'id'>) => {
  return request({
    url: '/system/user/add', // 后端接口地址，根据实际调整
    method: 'post',
    data
  });
};

// 编辑用户
export const editUser = (data: UserForm) => {
  return request({
    url: '/system/user/edit', // 后端接口地址，根据实际调整
    method: 'put',
    data
  });
};

// 切换用户状态（启用/禁用）
export const toggleUserStatus = (userId: string, status: 'active' | 'inactive') => {
  return request({
    url: `/system/user/status/${userId}`, // 后端接口地址，根据实际调整
    method: 'patch',
    data: { status }
  });
};

// 删除用户
export const deleteUser = (userId: string) => {
  return request({
    url: `/system/user/${userId}`, // 后端接口地址，根据实际调整
    method: 'delete'
  });
};