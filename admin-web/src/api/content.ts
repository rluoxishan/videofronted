// src/api/content.ts（完整修复版）
import request from './request';
// 确保导入路径正确，且 PageResult 已导出
import type { PageResult, ContentItem, ContentParams, ContentFormParams } from '../types';

// 后端统一响应格式
interface ApiResult<T = any> {
  code: number;
  data: T;
  message: string;
}

// 所有接口函数保持不变...
export const cmsGetContentList = (params: ContentParams) => {
  return request<ApiResult<PageResult<ContentItem>>>({
    url: '/system/content/list',
    method: 'get',
    params,
  });
};

export const cmsGetContentDetail = (id: string) => {
  return request<ApiResult<ContentItem>>({
    url: `/system/content/${id}`,
    method: 'get',
  });
};

export const cmsAddContent = (data: Omit<ContentFormParams, 'id'>) => {
  return request<ApiResult>({
    url: '/system/content/add',
    method: 'post',
    data,
  });
};

export const cmsUpdateContent = (data: ContentFormParams) => {
  return request<ApiResult>({
    url: '/system/content/edit',
    method: 'put',
    data,
  });
};

export const cmsDeleteContent = (id: string) => {
  return request<ApiResult>({
    url: `/system/content/${id}`,
    method: 'delete',
  });
};

export const cmsChangeContentStatus = (id: string, status: ContentItem['status']) => {
  return request<ApiResult>({
    url: `/system/content/status/${id}`,
    method: 'patch',
    data: { status },
  });
};

export const cmsGetContentCategoryList = () => {
  return request<ApiResult<Array<{ id: string; name: string; parentId?: string }>>>({
    url: '/system/content/category/list',
    method: 'get',
  });
};