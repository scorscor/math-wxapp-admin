/**
 * 组件映射表
 * 用于集中管理所有组件的导入路径
 * 便于后端通过接口返回组件名称，前端根据名称找到对应组件
 */

// Layout
export const Layout = () => import('@/layout')

// 视图组件
export const componentMap = {
  // 基础页面
  'Layout': () => import('@/layout'),
  'Redirect': () => import('@/views/redirect/index'),
  'Login': () => import('@/views/login/index'),
  'AuthRedirect': () => import('@/views/login/auth-redirect'),
  'Page404': () => import('@/views/error-page/404'),
  'Page401': () => import('@/views/error-page/401'),
  'Dashboard': () => import('@/views/dashboard/index'),
  'Profile': () => import('@/views/profile/index'),
  // 文档和指南
  'Documentation': () => import('@/views/documentation/index'),
  'Guide': () => import('@/views/guide/index'),
  // 新的组件命名方式
  'system': () => import('@/layout'),
  'system admin': () => import('@/views/system/admin/index'),
  'system role': () => import('@/views/system/role/index'),
  'system menu': () => import('@/views/system/menu/index'),
  'system job': () => import('@/views/system/job/index'),
  'system conf': () => import('@/views/system/conf/index')
}

/**
 * 根据组件名称获取组件
 * @param {String} name 组件名称
 * @returns {Function} 组件加载函数
 */
export function getComponent(name) {
  if (!componentMap[name]) {
    console.warn(`找不到组件: ${name}，使用404页面代替`)
    return componentMap['Page404']
  }
  return componentMap[name]
}

export default componentMap
