// src/types/index.ts（完整最终版）
// 全局统一
export type Gender = 'male' | 'female' | 'unknown';
export interface UserItem {
  id: string;
  username: string;
  nickname: string;
  avatar?: string;
  role: "admin" | "editor" | "viewer";
  status: "enabled" | "disabled";
  createTime: string;
  updateTime: string;
}
export interface UserInfo {
  /** 用户头像url */
  avatarUrl: null | string;
  /** 用户性别 */
  gender: string;
  /** 用户id */
  id: number;
  /** 登录时间 */
  loginTime: string;
  /** 用户注册的手机号 */
  phone: string;
  /** 用户个人简介 */
  profile: null | string;
  /** 注册时间 */
  registerTime: string;
  /** 用户状态 */
  status: string;
  /** 更新时间 */
  updateTime: string;
  /** 用户昵称 */
  username: string;
  /** 用户类型 */
  userType: string;
  [property: string]: any;
}

export interface PageParams {
  page: number;
  size: number;
  keyword?: string;
}

// 分页结果类型（必须导出）
export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  size: number;
  totalPages: number;
}

// 内容分类类型
export interface ContentCategory {
  id: string;
  name: string;
  parentId?: string;
  sort: number;
  createTime: string;
  updateTime: string;
}

// 核心：补全 ContentParams 字段（添加 type）
export interface ContentParams {
  page: number;
  size: number;
  keyword?: string;
  categoryId?: string;
  status?: "draft" | "published" | "rejected" | "";
  startTime?: string;
  endTime?: string;
  // 核心添加：组件中用到的 type 筛选参数
  type?: "article" | "image" | "video" | "audio" | "";
}

// 核心：补全 ContentFormParams 字段（添加 type/cover/author）
export interface ContentFormParams {
  id?: string;
  title: string;
  content: string;
  categoryId: string;
  status: "draft" | "published" | "rejected";
  tags?: string[];
  coverImage?: string;
  type: "article" | "image" | "video" | "audio"; // 新增 type 字段
  cover?: string; // 新增 cover 兼容字段
  author?: string; // 新增 author 兼容字段
}

// 核心：补全 ContentItem 字段（添加 type/cover/author）
export interface ContentItem {
  id: string;
  title: string;
  content: string;
  categoryId: string;
  categoryName: string;
  authorId: string;
  authorName: string;
  status: "draft" | "published" | "rejected";
  viewCount: number;
  commentCount: number;
  createTime: string;
  updateTime: string;
  publishTime?: string;
  tags?: string[];
  coverImage?: string;
  // 核心添加：组件中用到的 type 属性（内容类型：文章/图片/视频/音频）
  type: "article" | "image" | "video" | "audio";
  // 兼容组件中用到的 cover（别名 coverImage，可选）
  cover?: string;
  // 兼容组件中用到的 author（别名 authorName，可选）
  author?: string;
}

// 系统设置类型
export interface SystemSetting {
  id: string;
  siteTitle: string;
  siteLogo?: string;
  siteDesc?: string;
  siteKeyword?: string;
  copyright?: string;
  updateTime: string;
}

export interface UserParams extends PageParams {
  status?: "" | "enabled" | "disabled"; // 状态可选值，根据你的实际业务调整
}

// 用户信息类型（确保包含 status 字段，与查询参数对应）


export interface UserParams extends PageParams {
  status?: "" | "enabled" | "disabled"; // 用户状态筛选
  role?: "" | "admin" | "editor" | "viewer"; // 角色筛选（根据实际业务调整可选值）
}

// 2. 用户列表项类型（UserItem，替换原来的 UserInfo 或新增）


// 3. 用户新增/编辑表单类型（UserForm）
export interface UserForm {
  id?: string; // 编辑时必填，新增时可选
  username: string;
  nickname: string;
  password?: string; // 新增必填，编辑可选（可空表示不修改密码）
  avatar?: string;
  role: "admin" | "editor" | "viewer"; // 角色
  status: "enabled" | "disabled"; // 状态
}
export interface SystemSetting {
 id: string;
  siteTitle: string;
  siteLogo?: string;
  siteDesc?: string;
  siteKeyword?: string;
  copyright?: string;
  updateTime: string;

  // ===== 新增：兼容 Settings.vue 所有字段 =====
  siteName?: string; // 与 siteTitle 同义，可映射
  siteDomain?: string;
  contactEmail?: string;
  loginCaptcha?: 'enabled' | 'disabled';
  passwordComplexity?: 'low' | 'medium' | 'high';
  tokenExpireHours?: number;
  loginFailLockCount?: number;
  maxUploadSize?: number;
  allowUploadTypes?: string;
  systemName?: string;
  systemVersion?: string;
  domain?: string;
  language?: string;
  description?: string;
  timezone?: string;
  dateFormat?: string;
  switches?: {
    register: boolean;
    captchaLogin: boolean;
    emailNotify: boolean;
    dataStat: boolean;
  };
}