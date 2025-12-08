// src/api/dashboard.d.ts
// 声明 dashboard.js 的导出类型
export declare function getDashboardData(timeRange: string): Promise<{
  totalUsers: number;
  activeUsers: number;
  totalContent: number;
  pendingContent: number;
  userGrowth: number;
  contentGrowth: number;
  activeGrowth: number;
  pendingDrop: number;
  userActivityData: {
    labels: string[];
    activeUser: number[];
    newUser: number[];
  };
  contentCategoryData: { name: string; value: number }[];
}>;