import store from '@/store'

function checkPermission(el, binding) {
  const { value } = binding
  const roles = store.getters && store.getters.roles
  const permissions = store.getters && store.getters.permissions

  if (value && value instanceof Array) {
    if (value.length > 0) {
      const requiredPermissions = value

      // 检查是否有admin角色，如果有则拥有所有权限
      const hasAdminRole = roles && roles.some(role => role === 'admin')
      
      if (hasAdminRole) {
        // admin角色拥有所有权限，直接返回
        return
      }
      
      // 检查是否有所需的权限
      let hasPermission = false
      if (permissions && permissions.length > 0) {
        hasPermission = requiredPermissions.some(permission => {
          return permissions.includes(permission)
        })
      }

      // 如果没有权限，移除元素
      if (!hasPermission) {
        el.parentNode && el.parentNode.removeChild(el)
      }
    }
  } else {
    throw new Error(`need permissions! Like v-permission="['sys:admin:delete','sys:admin:save']"`)
  }
}

export default {
  inserted(el, binding) {
    checkPermission(el, binding)
  },
  update(el, binding) {
    checkPermission(el, binding)
  }
}
