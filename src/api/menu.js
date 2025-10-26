import request from '@/utils/request'

/**
 * 获取菜单树
 * @param {Object} params 查询参数
 * @returns {Promise} 返回菜单树数据
 */
export function getMenuTree(params) {
  return request({
    url: '/api/admin/sys/menu/tree',
    method: 'get',
    params
  })
}

/**
 * 添加菜单
 * @param {Object} data 菜单数据
 * @returns {Promise} 返回操作结果
 */
export function addMenu(data) {
  return request({
    url: '/api/admin/sys/menu',
    method: 'post',
    data
  })
}

/**
 * 更新菜单
 * @param {Object} data 菜单数据
 * @returns {Promise} 返回操作结果
 */
export function updateMenu(data) {
  return request({
    url: `/api/admin/sys/menu/${data.id}`,
    method: 'put',
    data
  })
}

/**
 * 删除菜单
 * @param {Number} id 菜单ID
 * @returns {Promise} 返回操作结果
 */
export function deleteMenu(id) {
  return request({
    url: `/api/admin/sys/menu/${id}`,
    method: 'delete'
  })
} 