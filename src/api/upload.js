import request from '@/utils/request'

/**
 * 上传文件到七牛云
 * @param {File} file - 文件对象
 * @param {String} type - 文件类型限制 (image|video|file|all)
 * @returns {Promise} 上传结果
 */
export function uploadFile(file, type = 'all') {
  const formData = new FormData()
  formData.append('file', file)
  formData.append('type', type)
  
  return request({
    url: '/api/admin/file/upload',
    method: 'post',
    data: formData,
    headers: {
      'Content-Type': 'multipart/form-data'
    }
  })
}

/**
 * 删除七牛云文件
 * @param {String} fileUrl - 文件URL
 * @returns {Promise} 删除结果
 */
export function deleteFile(fileUrl) {
  return request({
    url: '/api/admin/file/delete',
    method: 'delete',
    params: { fileUrl }
  })
}

/**
 * 获取文件信息
 * @param {String} fileUrl - 文件URL
 * @returns {Promise} 文件信息
 */
export function getFileInfo(fileUrl) {
  return request({
    url: '/api/admin/file/info',
    method: 'get',
    params: { fileUrl }
  })
} 