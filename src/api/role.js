import request from '@/utils/request'

/**
 * 分页查询角色列表
 * @param {Object} data 查询参数
 * @returns {Promise} 返回角色列表数据
 */
export function getRoleList(data) {
  return request({
    url: '/api/admin/sys/role/list',
    method: 'post',
    data
  })
}

/**
 * 查询所有角色列表（不分页）
 * @returns {Promise} 返回角色列表数据
 */
export function getAllRoles() {
  return request({
    url: '/api/admin/sys/role/all',
    method: 'get'
  })
}

/**
 * 根据ID查询角色详情
 * @param {Number} id 角色ID
 * @returns {Promise} 返回角色详情数据
 */
export function getRoleById(id) {
  return request({
    url: `/api/admin/sys/role/${id}`,
    method: 'get'
  })
}

/**
 * 新增角色
 * @param {Object} data 角色数据
 * @returns {Promise} 返回操作结果
 */
export function createRole(data) {
  return request({
    url: '/api/admin/sys/role',
    method: 'post',
    data
  })
}

/**
 * 更新角色
 * @param {Object} data 角色数据
 * @returns {Promise} 返回操作结果
 */
export function updateRole(data) {
  return request({
    url: `/api/admin/sys/role/${data.id}`,
    method: 'put',
    data
  })
}

/**
 * 删除角色
 * @param {Number} id 角色ID
 * @returns {Promise} 返回操作结果
 */
export function deleteRole(id) {
  return request({
    url: `/api/admin/sys/role/${id}`,
    method: 'delete'
  })
}

/**
 * 获取角色的菜单权限
 * @param {Number} id 角色ID
 * @returns {Promise} 返回菜单权限数据
 */
export function getRoleMenus(id) {
  return request({
    url: `/api/admin/sys/role/${id}/menus`,
    method: 'get'
  })
}

/**
 * 为角色分配菜单权限
 * @param {Number} id 角色ID
 * @param {Array} menuIds 菜单ID数组
 * @returns {Promise} 返回操作结果
 */
export function assignRoleMenus(id, menuIds) {
  return request({
    url: `/api/admin/sys/role/${id}/menus`,
    method: 'post',
    data: { menuIds }
  })
}
