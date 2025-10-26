import store from '@/store'

/**
 * 检查权限（支持权限标识符）
 * @param {Array} value 权限标识符数组
 * @returns {Boolean}
 * @example checkPermission(['sys:admin:delete','sys:admin:save'])
 */
export default function checkPermission(value) {
  if (value && value instanceof Array && value.length > 0) {
    const roles = store.getters && store.getters.roles
    const permissions = store.getters && store.getters.permissions

    // 检查是否有admin角色，如果有则拥有所有权限
    const hasAdminRole = roles && roles.some(role => role === 'admin')
    
    // 检查是否有所需的权限
    const hasPermission = hasAdminRole || (permissions && value.some(permission => {
      return permissions.includes(permission)
    }))
    
    return hasPermission
  } else {
    console.error(`need permissions! Like checkPermission(['sys:admin:delete','sys:admin:save'])`)
    return false
  }
}

/**
 * 检查单个权限标识符
 * @param {String} permission 权限标识符
 * @returns {Boolean}
 */
export function hasPermission(permission) {
  if (!permission) return false
  
  const roles = store.getters && store.getters.roles
  const permissions = store.getters && store.getters.permissions
  
  // 检查是否有admin角色，如果有则拥有所有权限
  const hasAdminRole = roles && roles.some(role => role === 'admin')
  if (hasAdminRole) return true
  
  // 检查具体的权限
  return permissions && permissions.includes(permission)
}

/**
 * 检查按钮权限
 * @param {String|Array} value 权限标识
 * @returns {Boolean}
 */
export function checkButtonPermission(value) {
  if (!value) return false
  
  const roles = store.getters && store.getters.roles
  const permissions = store.getters && store.getters.permissions
  
  // 检查是否有admin角色，如果有则拥有所有权限
  const hasAdminRole = roles && roles.some(role => role === 'admin')
  if (hasAdminRole) return true
  
  // 检查具体的按钮权限
  if (typeof value === 'string') {
    return permissions && permissions.includes(value)
  } else if (value instanceof Array && value.length > 0) {
    return value.some(permission => permissions && permissions.includes(permission))
  }
  
  return false
}
