// src/types/content.ts

// 补充：分页参数通用类型（用于列表查询）
export interface PageParams {
  page: number; // 当前页码（默认1）
  size: number; // 每页条数（默认10）
  keyword?: string; // 搜索关键词（可选）
}

// 内容项类型（如果已有可保留，没有则添加）
export interface ContentItem {
  id: string;
  title: string;
  type: 'article' | 'image' | 'video' | 'audio';
  status: 'published' | 'pending' | 'rejected' | 'draft';
  cover?: string; // 封面图（可选）
  content?: string; // 内容详情（可选）
  createTime: string; // 创建时间
  publishTime?: string; // 发布时间（可选）
  viewCount?: number; // 浏览量（可选）
  author: {
    id: string;
    name: string;
    avatar?: string;
  };
}

// 内容列表响应类型（如果已有可保留，没有则添加）
export interface ContentListResponse {
  code: number;
  data: {
    list: ContentItem[];
    total: number;
    page: number;
    size: number;
    totalPages: number;
  };
  message: string;
}

// 内容创建/编辑参数类型（如果已有可保留，没有则添加）
export interface ContentFormParams {
  title: string;
  type: 'article' | 'image' | 'video' | 'audio';
  status: 'published' | 'pending' | 'rejected' | 'draft';
  cover?: string;
  content?: string;
}