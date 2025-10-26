import request from '@/utils/request'

// 获取系统配置列表
export function getConfList(params) {
  return request({
    url: '/api/admin/conf/list',
    method: 'post',
    data: params
  })
}

// 根据ID获取系统配置
export function getConfById(id) {
  return request({
    url: `/api/admin/conf/${id}`,
    method: 'get'
  })
}

// 根据name获取系统配置
export function getConfByName(name) {
  return request({
    url: `/api/admin/conf/name/${name}`,
    method: 'get'
  })
}

// 创建系统配置
export function createConf(data) {
  return request({
    url: '/api/admin/conf/save',
    method: 'post',
    data: data
  })
}

// 更新系统配置
export function updateConf(data) {
  return request({
    url: '/api/admin/conf/update',
    method: 'post',
    data: data
  })
}

// 删除系统配置
export function deleteConf(id) {
  return request({
    url: `/api/admin/conf/delete/${id}`,
    method: 'post'
  })
}

// 获取所有系统配置
export function getAllConf() {
  return request({
    url: '/api/admin/conf/all',
    method: 'get'
  })
} 