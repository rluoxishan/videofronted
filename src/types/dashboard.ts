// src/types/dashboard.ts (完善后)
export interface RecentUserItem {
  id: string;
  name: string;
  avatar?: string;
  registerTime: string;
  lastActiveTime: string;
  role?: string; // 新增角色信息
}

export interface TrendItem {
  date: string;
  value: number;
}

export interface CategoryItem {
  name: string;
  value: number;
  percentage?: number; // 新增百分比
}

export interface DashboardData {
  totalUsers: number;
  activeUsers: number;
  totalContent: number;
  pendingContent: number;
  totalViews: number; // 新增总浏览量
  totalComments: number; // 新增总评论数
  userGrowth: number;
  contentGrowth: number;
  activeGrowth: number;
  pendingDrop: number;
  viewGrowth: number; // 新增浏览量增长率
  userActivityData: {
    labels: string[];
    activeUser: number[];
    newUser: number[];
  };
  contentCategoryData: CategoryItem[];
  recentUsers: RecentUserItem[];
  contentTrendData: TrendItem[]; // 新增内容趋势
}