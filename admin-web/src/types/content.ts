// 发布者信息类型（完善用户信息字段，适配作者展示场景）
export interface Publisher {
  id?: string;
  nickname?: string;
  username?: string;
  avatar?: string;
  role?: 'admin' | 'editor' | 'user'; // 补充角色信息，用于权限控制
  join_time?: string; // 加入时间，用于作者信息展示
}

// 标签类型（增强UI展示相关字段）
export interface Tag {
  id: string;
  name: string;
  color?: string; // 标签颜色，如 "#165DFF"
  is_system?: boolean; // 是否为系统标签
  create_time?: string; // 标签创建时间
}

// 媒体资源类型（细化资源属性，适配多场景展示）
export interface Resource {
  id?: string;
  url: string;
  type: 'image' | 'video' | 'audio';
  cover?: string; // 视频/音频封面图
  size?: number; // 资源大小（字节）
  duration?: number; // 视频/音频时长（秒）
  width?: number; // 图片/视频宽度（像素）
  height?: number; // 图片/视频高度（像素）
  format?: string; // 文件格式，如 "jpg"、"mp4"
  upload_time?: string; // 上传时间
  file_name?: string; // 原始文件名
}

// 内容项类型（整合状态描述，增强业务关联性）
export interface ContentItem {
  id: string;
  title?: string;
  content: string;
  resources?: Resource[];
  tags?: Tag[];
  publisher?: Publisher;
  
  // 统计数据
  like_count?: number;
  comment_count?: number;
  view_count?: number;
  collect_count?: number;
  share_count?: number; // 补充分享数
  
  // 时间信息
  publish_time?: string;
  create_time?: string;
  update_time?: string;
  reject_time?: string; // 补充驳回时间
  
  // 状态信息（统一状态描述，添加驳回原因）
  status_1?: 0 | 1 | 2; // 0-待审核 1-已发布 2-已驳回
  status?: 'pending' | 'published' | 'rejected';
  reject_reason?: string; // 驳回原因
  
  // 分类与类型
  category_id?: string;
  category_name?: string;
  type?: 'article' | 'image' | 'video' | 'audio';
  
  // 扩展字段
  is_featured?: boolean; // 是否为精选内容
  report_count?: number; // 举报次数
}

// 内容筛选参数（优化参数关联性，补充场景化筛选）
export interface ContentParams {
  // 分页参数（兼容两种分页模式）
  page?: number;
  size?: number;
  cursor?: string;
  
  // 状态筛选
  status?: 'pending' | 'published' | 'rejected' | '';
  status_1?: 0 | 1 | 2 | '';
  
  // 类型筛选
  type?: 'article' | 'image' | 'video' | 'audio' | '';
  
  // 关键词筛选
  keyword?: string;
  search_field?: 'title' | 'content' | 'publisher' | ''; // 指定搜索字段
  
  // 时间范围筛选
  start_time?: string;
  end_time?: string;
  time_field?: 'publish_time' | 'create_time' | 'update_time'; // 指定时间字段
  
  // 统计数据筛选
  likeMin?: number;
  likeMax?: number;
  commentMin?: number;
  commentMax?: number;
  viewMin?: number;
  viewMax?: number;
  
  // 分类与作者筛选
  category_id?: string;
  author_id?: string;
  is_featured?: boolean; // 精选内容筛选
}

// 分页请求基础参数（标准化分页参数）
export interface PageParams {
  page: number;
  size: number;
  [key: string]: any;
}

// 游标分页参数（用于滚动加载场景）
export interface CursorParams {
  cursor?: string;
  pageSize: number;
  [key: string]: any;
}

// 接口返回数据通用类型（标准化响应格式）
export interface ApiResponse<T = any> {
  code: number; // 200/0 表示成功
  msg?: string;
  data: T;
  requestId?: string; // 增加请求ID，用于问题排查
  timestamp?: number; // 响应时间戳
}

// 页码分页结果（标准化分页结构）
export interface PageResult<T> {
  list: T[];
  total: number;
  page: number;
  size: number;
  totalPages: number;
}

// 游标分页结果（用于无限滚动场景）
export interface CursorResult<T> {
  list: T[];
  nextCursor: string;
  hasMore: boolean;
  total?: number; // 可选总条数
}

// 内容列表响应类型（支持两种分页模式）
export type ContentListResponse = 
  | ApiResponse<PageResult<ContentItem>> 
  | ApiResponse<CursorResult<ContentItem>>;

// 内容操作参数（标准化操作入参）
export interface ContentOperationParams {
  id: string;
  operator_id: string; // 操作人ID
  remark?: string; // 操作备注（如驳回原因）
}

// 内容操作结果（细化操作反馈）
export interface ContentOperationResult {
  id: string;
  success: boolean;
  message?: string;
  operation?: 'publish' | 'reject' | 'delete' | 'feature'; // 操作类型
  operate_time?: string; // 操作时间
}

// 内容操作响应类型
export type ContentOperationResponse = ApiResponse<ContentOperationResult>;