import request from '@/utils/request'

// 获取定时任务列表
export function getJobList(params) {
  return request({
    url: '/api/admin/job/list',
    method: 'post',
    data: params
  })
}

// 根据ID获取定时任务
export function getJobById(id) {
  return request({
    url: `/api/admin/job/${id}`,
    method: 'get'
  })
}

// 创建定时任务
export function createJob(data) {
  return request({
    url: '/api/admin/job/save',
    method: 'post',
    data: data
  })
}

// 更新定时任务
export function updateJob(data) {
  return request({
    url: '/api/admin/job/update',
    method: 'post',
    data: data
  })
}

// 删除定时任务
export function deleteJob(id) {
  return request({
    url: `/api/admin/job/delete/${id}`,
    method: 'post'
  })
}

// 修改定时任务状态
export function changeJobStatus(id, status) {
  return request({
    url: `/api/admin/job/status/${id}`,
    method: 'post',
    params: { status: status }
  })
}

// 立即执行定时任务
export function executeJobNow(id) {
  return request({
    url: `/api/admin/job/execute/${id}`,
    method: 'post'
  })
}

// 获取定时任务运行状态
export function getJobStatus(id) {
  return request({
    url: `/api/admin/job/status/${id}`,
    method: 'get'
  })
}

// 获取定时任务执行日志列表
export function getJobLogList(params) {
  return request({
    url: '/api/admin/job/log/list',
    method: 'post',
    data: params
  })
}

// 删除执行日志
export function deleteJobLog(id) {
  return request({
    url: `/api/admin/job/log/delete/${id}`,
    method: 'post'
  })
}

// 清理过期日志
export function cleanExpiredLogs(days) {
  return request({
    url: `/api/admin/job/log/clean`,
    method: 'post',
    params: { days: days }
  })
} 