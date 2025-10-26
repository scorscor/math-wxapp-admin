import request from '@/utils/request'

/**
 * 获取路由配置
 * @returns {Promise} 返回路由配置数据
 */
export function getRoutes() {
  return request({
    url: '/api/admin/routes',
    method: 'get'
  })
} 