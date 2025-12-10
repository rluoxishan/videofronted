// 用户信息类型
export interface UserInfo {
  id: string;
  username: string;
  email: string;
  phone?: string;
  avatar?: string;
  role: 'admin' | 'editor' | 'user' | 'guest';
  status: 'active' | 'normal' | 'inactive' | 'banned';
  registerTime: string;
  lastLoginTime: string;
  lastLoginIp: string;
  // 添加缺少的字段
  nickname: string;
  createTime: string;
  updateTime: string;
}

// 用户列表项类型保持不变，但现在继承了完整字段
// src/types/user.ts


// 登录表单类型
// 登录表单类型
export interface LoginForm {
  phone: string;  // 替换username为phone
  password: string;
  user_type?: string; // 新增用户类型字段
}

// 分页请求参数
export interface PageParams {
  page: number;
  size: number;
  keyword?: string;
  status?: string;
  role?: string;
}

// 分页响应结果
export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  size: number;
  totalPages: number;
}