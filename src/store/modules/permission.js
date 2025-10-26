import { constantRoutes } from '@/router'
import { generateRoutes } from '@/router/routeGenerator'
import { getRoutes } from '@/api/routes'

/**
 * Use meta.role to determine if the current user has permission
 * @param roles
 * @param route
 */
function hasPermission(roles, route) {
  if (route.meta && route.meta.roles) {
    return roles.some(role => route.meta.roles.includes(role))
  } else {
    return true
  }
}

/**
 * Filter routes by menus permissions
 * @param routes
 * @param menus
 */
export function filterRoutesByMenus(routes, menus) {
  const res = []

  routes.forEach(route => {
    const tmp = { ...route }
    
    // 检查路由的 name 是否在 menus 数组中
    if (menus.includes(tmp.name)) {
      // 如果有子路由，递归过滤子路由
      if (tmp.children) {
        tmp.children = filterRoutesByMenus(tmp.children, menus)
      }
      res.push(tmp)
    }
  })

  return res
}

/**
 * Filter asynchronous routing tables by recursion
 * @param routes asyncRoutes
 * @param roles
 */
export function filterAsyncRoutes(routes, roles) {
  const res = []

  routes.forEach(route => {
    const tmp = { ...route }
    if (hasPermission(roles, tmp)) {
      if (tmp.children) {
        tmp.children = filterAsyncRoutes(tmp.children, roles)
      }
      res.push(tmp)
    }
  })

  return res
}

const state = {
  routes: [],
  addRoutes: []
}

const mutations = {
  SET_ROUTES: (state, routes) => {
    state.addRoutes = routes
    state.routes = constantRoutes.concat(routes)
  }
}

const actions = {
  generateRoutes({ commit }, { roles, menus }) {
    return new Promise(resolve => {
      // 从后端获取路由配置
      getRoutes().then(response => {
        const { data } = response
        
        // 使用路由生成器生成路由配置
        let accessedRoutes = generateRoutes(data)
        
        // 判断是否有admin角色，如果有则获得所有权限
        const hasAdminRole = roles && roles.includes('admin')
        
        // 根据菜单权限过滤路由（admin角色跳过过滤）
        if (!hasAdminRole && menus && menus.length > 0) {
          accessedRoutes = filterRoutesByMenus(accessedRoutes, menus)
        }
        
        commit('SET_ROUTES', accessedRoutes)
        resolve(accessedRoutes)
      }).catch(error => {
        console.error('获取路由配置失败:', error)
        // 如果获取失败，使用空数组
        commit('SET_ROUTES', [])
        resolve([])
      })
    })
  }
}

export default {
  namespaced: true,
  state,
  mutations,
  actions
}
