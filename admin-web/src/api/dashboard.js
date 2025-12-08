import request from './index';

// 获取数据概览（统计数字+图表数据）
export function getDashboardData() {
  return request({
    url: '/dashboard',
    method: 'GET'
  });
}