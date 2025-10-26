import { Layout, getComponent } from './componentMap'

/**
 * 路由配置生成器
 * 用于从后端返回的数据生成路由配置
 */

/**
 * 生成路由配置
 * @param {Array} routes 后端返回的路由配置数据
 * @returns {Array} 前端路由配置
 */
export function generateRoutes(routes) {
  const result = []
  
  routes.forEach(route => {
    result.push(generateRoute(route))
  })
  
  // 添加404路由到最后
  result.push({ path: '*', redirect: '/404', hidden: true })
  
  return result
}

/**
 * 生成单个路由配置
 * @param {Object} route 路由项
 * @returns {Object} 路由配置
 */
function generateRoute(route) {
  // 解构后端返回的路由数据
  const {
    path,
    name,
    redirect,
    meta,
    children
  } = route
  
  // 生成路由配置
  const newRoute = {
    path: path,
    name: name,
    component: path === '/system' ? Layout : getComponent(name),
    meta: meta || {},
    redirect: redirect
  }
  
  // 处理子路由
  if (children && children.length > 0) {
    newRoute.children = children.map(child => {
      return {
        path: child.path,
        component: getComponent(child.name),
        name: child.name,
        meta: child.meta || {},
        children: child.children ? generateChildRoutes(child.children) : []
      }
    })
  }
  
  return newRoute
}

/**
 * 生成子路由配置
 * @param {Array} children 子路由数据
 * @returns {Array} 子路由配置
 */
function generateChildRoutes(children) {
  return children.map(child => {
    return {
      path: child.path,
      component: getComponent(child.name),
      name: child.name,
      meta: child.meta || {},
      children: child.children ? generateChildRoutes(child.children) : []
    }
  })
}

export default {
  generateRoutes
} 