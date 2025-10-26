<template>
  <div class="simple-file-upload">
    <!-- 上传区域，只在没有文件时显示 -->
    <div v-if="!fileUrl" class="upload-area" :class="{ uploading }" @click="triggerUpload">
      <div v-if="uploading" class="uploading-status">
        <i class="el-icon-loading upload-icon"></i>
      </div>
      <div v-else>
        <i class="el-icon-plus upload-icon"></i>
      </div>
    </div>
    
    <!-- 文件显示区域，有文件时显示 -->
    <div v-else class="file-display">
      <!-- 图片预览 -->
      <div v-if="isImage(fileUrl)" class="image-preview" @click="handlePreview">
        <img :src="fileUrl" alt="预览图片" />
        <div class="file-actions">
          <el-button type="text" size="small" @click.stop="handleReupload">
            <i class="el-icon-refresh-right"></i> 重新上传
          </el-button>
          <el-button type="text" size="small" @click.stop="handleDelete">
            <i class="el-icon-delete"></i> 删除
          </el-button>
        </div>
      </div>
      
      <!-- 视频预览 -->
      <div v-else-if="isVideo(fileUrl)" class="video-preview">
        <video :src="fileUrl" controls style="width: 100%; max-height: 200px;">
          您的浏览器不支持视频播放
        </video>
        <div class="file-actions">
          <el-button type="text" size="small" @click="handleReupload">
            <i class="el-icon-refresh-right"></i> 重新上传
          </el-button>
          <el-button type="text" size="small" @click="handleDelete">
            <i class="el-icon-delete"></i> 删除
          </el-button>
        </div>
      </div>
      
      <!-- 其他文件 -->
      <div v-else class="file-info">
        <i class="el-icon-document file-icon"></i>
        <p class="file-name">{{ getFileName(fileUrl) }}</p>
        <div class="file-actions">
          <el-button type="text" size="small" @click="handlePreview">
            <i class="el-icon-view"></i> 查看
          </el-button>
          <el-button type="text" size="small" @click="handleReupload">
            <i class="el-icon-refresh-right"></i> 重新上传
          </el-button>
          <el-button type="text" size="small" @click="handleDelete">
            <i class="el-icon-delete"></i> 删除
          </el-button>
        </div>
      </div>
    </div>
    
    <!-- 隐藏的文件上传input -->
    <input
      ref="fileInput"
      type="file"
      :accept="accept"
      @change="handleFileSelect"
      style="display: none;"
    />
    
    <!-- 预览对话框 -->
    <el-dialog 
      title="文件预览" 
      :visible.sync="previewVisible" 
      width="60%"
      :modal="false"
      :append-to-body="true"
    >
      <div v-if="fileUrl" class="preview-content">
        <!-- 图片预览 -->
        <div v-if="isImage(fileUrl)" class="image-preview-large">
          <img :src="fileUrl" alt="预览图片" style="max-width: 100%; max-height: 500px;" />
        </div>
        
        <!-- 视频预览 -->
        <div v-else-if="isVideo(fileUrl)" class="video-preview-large">
          <video :src="fileUrl" controls style="max-width: 100%; max-height: 500px;">
            您的浏览器不支持视频播放
          </video>
        </div>
        
        <!-- 文件信息 -->
        <div class="file-details">
          <p><strong>文件名:</strong> {{ getFileName(fileUrl) }}</p>
          <p><strong>文件地址:</strong></p>
          <el-input 
            :value="fileUrl" 
            readonly 
            size="small"
          >
            <el-button 
              slot="append" 
              icon="el-icon-copy-document" 
              @click="copyToClipboard(fileUrl)"
              title="复制链接"
            ></el-button>
          </el-input>
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getToken } from '@/utils/auth'
import request from '@/utils/request'

export default {
  name: 'FileUpload',
  props: {
    // 绑定值
    value: {
      type: String,
      default: ''
    },
    // 上传地址
    action: {
      type: String,
      default: '/api/admin/file/upload'
    },
    // 文件类型限制
    fileType: {
      type: String,
      default: 'all'
    },
    // 文件大小限制 (bytes)
    maxSize: {
      type: Number,
      default: 50 * 1024 * 1024 // 50MB
    },
    // 提示文字
    tipText: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      fileUrl: '',
      uploading: false,
      previewVisible: false
    }
  },
  computed: {
    // 文件类型限制
    accept() {
      const typeMap = {
        image: 'image/*',
        video: 'video/*',
        file: '.pdf,.doc,.docx,.xls,.xlsx,.txt',
        all: '*'
      }
      return typeMap[this.fileType] || '*'
    }
  },
  watch: {
    value: {
      handler(val) {
        this.fileUrl = val || ''
      },
      immediate: true
    }
  },
  methods: {
    // 触发文件选择
    triggerUpload() {
      this.$refs.fileInput.click()
    },
    
    // 处理文件选择
    handleFileSelect(event) {
      const file = event.target.files[0]
      if (!file) return
      
      // 检查文件类型和大小
      if (!this.validateFile(file)) {
        return
      }
      
      this.uploadFile(file)
    },
    
    // 验证文件
    validateFile(file) {
      // 检查文件大小
      if (file.size > this.maxSize) {
        this.$message.error(`文件大小不能超过 ${this.formatFileSize(this.maxSize)}`)
        return false
      }
      
      // 检查文件类型
      if (this.fileType !== 'all') {
        const typeMap = {
          image: ['image/'],
          video: ['video/'],
          file: ['.pdf', '.doc', '.docx', '.xls', '.xlsx', '.txt']
        }
        
        const allowedTypes = typeMap[this.fileType] || []
        const isValid = allowedTypes.some(type => {
          if (type.startsWith('.')) {
            return file.name.toLowerCase().endsWith(type)
          } else {
            return file.type.startsWith(type)
          }
        })
        
        if (!isValid) {
          this.$message.error('文件类型不支持')
          return false
        }
      }
      
      return true
    },
    
    // 上传文件
    async uploadFile(file) {
      this.uploading = true
      
      const formData = new FormData()
      formData.append('file', file)
      formData.append('type', this.fileType)
      
      try {
        const response = await request.post(this.action, formData, {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        })
        
        if (response.code === 200) {
          const fileUrl = response.data.url || response.data
          this.fileUrl = fileUrl
          this.$emit('input', fileUrl)
          this.$emit('change', fileUrl)
          this.$message.success('上传成功')
        } else {
          this.$message.error(response.message || '上传失败')
        }
      } catch (error) {
        console.error('上传失败:', error)
        this.$message.error('上传失败，请重试')
      } finally {
        this.uploading = false
        // 清空input
        this.$refs.fileInput.value = ''
      }
    },
    
    // 重新上传
    handleReupload() {
      this.triggerUpload()
    },
    
    // 删除文件
    handleDelete() {
      this.$confirm('确认删除该文件?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        this.fileUrl = ''
        this.$emit('input', '')
        this.$emit('change', '')
        this.$message.success('删除成功')
      }).catch(() => {
        // 取消删除
      })
    },
    
    // 预览文件
    handlePreview() {
      if (this.isImage(this.fileUrl) || this.isVideo(this.fileUrl)) {
        this.previewVisible = true
      } else {
        // 其他文件直接打开
        window.open(this.fileUrl, '_blank')
      }
    },
    
    // 判断是否为图片
    isImage(url) {
      if (!url) return false
      const imageExts = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp']
      const ext = this.getFileExtension(url)
      return imageExts.includes(ext)
    },
    
    // 判断是否为视频
    isVideo(url) {
      if (!url) return false
      const videoExts = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv']
      const ext = this.getFileExtension(url)
      return videoExts.includes(ext)
    },
    
    // 获取文件扩展名
    getFileExtension(filename) {
      if (!filename) return ''
      const parts = filename.split('.')
      return parts.length > 1 ? parts.pop().toLowerCase() : ''
    },
    
    // 获取文件名
    getFileName(url) {
      if (!url) return ''
      const parts = url.split('/')
      return parts[parts.length - 1] || 'unknown'
    },
    
    // 格式化文件大小
    formatFileSize(bytes) {
      if (bytes === 0) return '0 B'
      const k = 1024
      const sizes = ['B', 'KB', 'MB', 'GB']
      const i = Math.floor(Math.log(bytes) / Math.log(k))
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i]
    },
    
    // 复制到剪贴板
    copyToClipboard(text) {
      if (navigator.clipboard) {
        navigator.clipboard.writeText(text).then(() => {
          this.$message.success('链接已复制到剪贴板')
        }).catch(() => {
          this.fallbackCopyTextToClipboard(text)
        })
      } else {
        this.fallbackCopyTextToClipboard(text)
      }
    },
    
    // 备用复制方法
    fallbackCopyTextToClipboard(text) {
      const textArea = document.createElement('textarea')
      textArea.value = text
      document.body.appendChild(textArea)
      textArea.focus()
      textArea.select()
      try {
        document.execCommand('copy')
        this.$message.success('链接已复制到剪贴板')
      } catch (err) {
        this.$message.error('复制失败，请手动复制')
      }
      document.body.removeChild(textArea)
    }
  }
}
</script>

<style scoped>
.simple-file-upload {
  width: 100%;
}

/* 上传区域 */
.upload-area {
  width: 148px;
  height: 148px;
  border: 2px dashed #d9d9d9;
  border-radius: 6px;
  display: flex;
  align-items: center;
  justify-content: center;
  cursor: pointer;
  transition: border-color 0.3s;
  background-color: #fafafa;
}

.upload-area:hover {
  border-color: #409eff;
  background-color: #f0f9ff;
}

.upload-area.uploading {
  pointer-events: none;
  opacity: 0.8;
}

.uploading-status .upload-icon {
  animation: rotate 2s linear infinite;
}

@keyframes rotate {
  from {
    transform: rotate(0deg);
  }
  to {
    transform: rotate(360deg);
  }
}

.upload-icon {
  font-size: 32px;
  color: #8c939d;
  display: block;
  line-height: 1;
}

.upload-area:hover .upload-icon {
  color: #409eff;
}

/* 文件显示区域 */
.file-display {
  width: 148px;
  height: 148px;
  border: 1px solid #e4e7ed;
  border-radius: 6px;
  overflow: hidden;
  position: relative;
}

/* 图片预览 */
.image-preview {
  width: 100%;
  height: 100%;
  position: relative;
  cursor: pointer;
}

.image-preview img {
  width: 100%;
  height: 100%;
  object-fit: cover;
}

/* 视频预览 */
.video-preview {
  width: 100%;
  height: 100%;
  position: relative;
}

/* 文件信息 */
.file-info {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  padding: 10px;
  text-align: center;
}

.file-icon {
  font-size: 32px;
  color: #409eff;
  margin-bottom: 8px;
}

.file-name {
  font-size: 12px;
  color: #666;
  margin: 0 0 10px 0;
  word-break: break-all;
  overflow: hidden;
  display: -webkit-box;
  -webkit-line-clamp: 2;
  -webkit-box-orient: vertical;
}

/* 文件操作按钮 */
.file-actions {
  position: absolute;
  bottom: 0;
  left: 0;
  right: 0;
  background: rgba(0, 0, 0, 0.7);
  padding: 5px;
  text-align: center;
  opacity: 0;
  transition: opacity 0.3s;
}

.file-display:hover .file-actions {
  opacity: 1;
}

.file-actions .el-button {
  color: white;
  padding: 2px 4px;
  font-size: 12px;
}

.file-actions .el-button:hover {
  color: #409eff;
}

/* 预览内容 */
.preview-content {
  text-align: center;
}

.image-preview-large,
.video-preview-large {
  margin-bottom: 20px;
}

.file-details {
  text-align: left;
  background: #f5f5f5;
  padding: 15px;
  border-radius: 4px;
  margin-top: 15px;
}

.file-details p {
  margin: 8px 0;
  color: #666;
}

.file-details strong {
  color: #333;
}
</style> 