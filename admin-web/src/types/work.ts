// 作者信息类型
export interface Author {
  id: string;
  nickname: string;
  avatar: string;
  phone: string;
  email: string;
  createTime: string;
}

// 作品标签类型
export interface Tag {
  id: string;
  name: string;
}

// 作品类型定义
export interface Work {
  id: string;
  title: string;
  content: string;
  cover: string;
  tags: Tag[];
  author: Author;
  likeCount: number; // 点赞数
  commentCount: number; // 评论数
  viewCount: number; // 浏览数
  publishTime: string; // 发布时间
  status: 'normal' | 'rejected' | 'offline'; // 状态：正常/驳回/下架
  rejectReason?: {
    type: 'sensitive' | 'violation' | 'other'; // 驳回类型
    remark: string; // 驳回备注
  };
  updateTime: string;
}

// 筛选参数类型
export interface WorkFilterParams {
  // 标签筛选
  tagId?: string;
  // 数值区间筛选
  likeMin?: number;
  likeMax?: number;
  commentMin?: number;
  commentMax?: number;
  viewMin?: number;
  viewMax?: number;
  // 时间区间筛选
  publishStartTime?: string;
  publishEndTime?: string;
  // 状态筛选
  status?: 'normal' | 'rejected' | 'offline' | '';
  // 分页参数
  page: number;
  size: number;
}

// 分页结果类型
export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  size: number;
}

// 接口响应通用类型
export interface ApiResponse<T = any> {
  code: number;
  msg: string;
  data: T;
}

// 操作结果类型
export interface OperationResult {
  success: boolean;
  message: string;
}