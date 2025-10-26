import request from '@/utils/request'

/**
 * 分页查询管理员列表
 * @param {Object} data 查询参数
 * @returns {Promise} 返回管理员列表数据
 */
export function getAdminList(data) {
  return request({
    url: '/api/admin/sys/admin/list',
    method: 'post',
    data
  })
}

/**
 * 查询所有管理员列表（不分页）
 * @returns {Promise} 返回管理员列表数据
 */
export function getAllAdmins() {
  return request({
    url: '/api/admin/sys/admin/all',
    method: 'get'
  })
}

/**
 * 根据ID查询管理员详情
 * @param {Number} id 管理员ID
 * @returns {Promise} 返回管理员详情数据
 */
export function getAdminById(id) {
  return request({
    url: `/api/admin/sys/admin/${id}`,
    method: 'get'
  })
}

/**
 * 新增管理员
 * @param {Object} data 管理员数据
 * @returns {Promise} 返回操作结果
 */
export function createAdmin(data) {
  return request({
    url: '/api/admin/sys/admin',
    method: 'post',
    data
  })
}

/**
 * 更新管理员
 * @param {Object} data 管理员数据
 * @returns {Promise} 返回操作结果
 */
export function updateAdmin(data) {
  return request({
    url: `/api/admin/sys/admin/${data.id}`,
    method: 'put',
    data
  })
}

/**
 * 删除管理员
 * @param {Number} id 管理员ID
 * @returns {Promise} 返回操作结果
 */
export function deleteAdmin(id) {
  return request({
    url: `/api/admin/sys/admin/${id}`,
    method: 'delete'
  })
}

/**
 * 获取管理员的角色权限
 * @param {Number} id 管理员ID
 * @returns {Promise} 返回角色权限数据
 */
export function getAdminRoles(id) {
  return request({
    url: `/api/admin/sys/admin/${id}/roles`,
    method: 'get'
  })
}

/**
 * 为管理员分配角色
 * @param {Number} id 管理员ID
 * @param {Array} roleIds 角色ID数组
 * @returns {Promise} 返回操作结果
 */
export function assignAdminRoles(id, roleIds) {
  return request({
    url: `/api/admin/sys/admin/${id}/roles`,
    method: 'post',
    data: { roleIds }
  })
}

/**
 * 修改管理员状态
 * @param {Number} id 管理员ID
 * @param {Number} status 状态：0-禁用，1-正常
 * @returns {Promise} 返回操作结果
 */
export function changeAdminStatus(id, status) {
  return request({
    url: `/api/admin/sys/admin/${id}/status`,
    method: 'put',
    params: { status }
  })
}

/**
 * 重置管理员密码
 * @param {Number} id 管理员ID
 * @param {String} newPassword 新密码
 * @returns {Promise} 返回操作结果
 */
export function resetAdminPassword(id, newPassword) {
  return request({
    url: `/api/admin/sys/admin/${id}/password`,
    method: 'put',
    params: { newPassword }
  })
} 