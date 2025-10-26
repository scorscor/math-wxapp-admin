<template>
  <div class="app-container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span>系统配置管理</span>
        <el-button 
          style="float: right; padding: 3px 0" 
          type="text" 
          @click="handleAdd"
          v-permission="['sys:conf:save']"
        >新增配置</el-button>
      </div>
      
      <!-- 查询表单 -->
      <div class="filter-container">
        <el-form :model="listQuery" ref="queryForm" :inline="true" class="demo-form-inline">
          <el-form-item label="配置名称">
            <el-input
              v-model="listQuery.name"
              placeholder="请输入配置名称"
              style="width: 200px;"
              clearable
              @keyup.enter.native="handleFilter"
            />
          </el-form-item>
          <el-form-item label="中文名称">
            <el-input
              v-model="listQuery.cnName"
              placeholder="请输入中文名称"
              style="width: 200px;"
              clearable
              @keyup.enter.native="handleFilter"
            />
          </el-form-item>
          <el-form-item label="配置类型">
            <el-select v-model="listQuery.configType" placeholder="请选择配置类型" clearable style="width: 150px;">
              <el-option label="文本" value="TEXT" />
              <el-option label="富文本" value="RICH_TEXT" />
              <el-option label="多媒体" value="MEDIA" />
            </el-select>
          </el-form-item>
          <el-form-item>
            <el-button type="primary" icon="el-icon-search" @click="handleFilter">查询</el-button>
            <el-button type="info" icon="el-icon-refresh" @click="resetFilter">重置</el-button>
          </el-form-item>
        </el-form>
      </div>
      
      <el-table
        v-loading="listLoading"
        :data="list"
        element-loading-text="加载中..."
        border
        fit
        highlight-current-row
      >
        <el-table-column align="center" label="ID" width="80">
          <template slot-scope="scope">
            {{ scope.row.id }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="配置名称" width="200">
          <template slot-scope="scope">
            <el-tooltip :content="scope.row.name" placement="top">
              <span>{{ scope.row.name }}</span>
            </el-tooltip>
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="中文名称" width="180">
          <template slot-scope="scope">
            {{ scope.row.cnName || '-' }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="配置类型" width="120">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.configType === 'TEXT'" type="primary">文本</el-tag>
            <el-tag v-else-if="scope.row.configType === 'RICH_TEXT'" type="success">富文本</el-tag>
            <el-tag v-else-if="scope.row.configType === 'MEDIA'" type="warning">多媒体</el-tag>
            <el-tag v-else type="info">{{ scope.row.configType }}</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="配置内容" min-width="200">
          <template slot-scope="scope">
            <el-tooltip v-if="scope.row.content && scope.row.content.length > 50" 
                       :content="scope.row.content" 
                       placement="top" 
                       class="item">
              <span>{{ scope.row.content.substring(0, 50) }}...</span>
            </el-tooltip>
            <span v-else>{{ scope.row.content || '-' }}</span>
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="操作" width="200">
          <template slot-scope="scope">
            <el-button 
              type="primary" 
              size="small" 
              @click="handleEdit(scope.row)"
              v-permission="['sys:conf:update']"
            >编辑</el-button>
            <el-button 
              type="success" 
              size="small" 
              @click="handleViewContent(scope.row)"
            >查看内容</el-button>
            <el-button 
              type="danger" 
              size="small" 
              @click="handleDelete(scope.row)"
              v-permission="['sys:conf:delete']"
            >删除</el-button>
          </template>
        </el-table-column>
      </el-table>
      
      <div class="pagination-container">
        <el-pagination
          background
          :current-page="listQuery.currentPage"
          :page-sizes="[10, 20, 30, 50]"
          :page-size="listQuery.pageSize"
          layout="total, sizes, prev, pager, next, jumper"
          :total="total"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </el-card>
    
    <!-- 添加或编辑对话框 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="60%">
      <el-form ref="dataForm" :model="temp" :rules="rules" label-position="left" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="配置名称" prop="name">
              <el-input v-model="temp.name" placeholder="请输入配置名称（英文，唯一）" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="中文名称" prop="cnName">
              <el-input v-model="temp.cnName" placeholder="请输入中文名称" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-row :gutter="20">
          <el-col :span="24">
            <el-form-item label="配置类型" prop="configType">
              <el-radio-group v-model="temp.configType">
                <el-radio label="TEXT">文本</el-radio>
                <el-radio label="RICH_TEXT">富文本</el-radio>
                <el-radio label="MEDIA">多媒体</el-radio>
              </el-radio-group>
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="配置内容" prop="content">
          <el-input 
            v-if="temp.configType === 'TEXT'"
            v-model="temp.content" 
            type="textarea" 
            :rows="6"
            placeholder="请输入配置内容"
          />
          <!-- 富文本编辑器 -->
          <div v-else-if="temp.configType === 'RICH_TEXT'" class="rich-text-container">
            <Tinymce
              :id="'tinymce-' + temp.id + '-' + Date.now()"
              v-model="temp.content"
              :height="400"
              width="100%"
              :toolbar="['searchreplace bold italic underline strikethrough alignleft aligncenter alignright outdent indent blockquote undo redo removeformat subscript superscript code', 'hr bullist numlist link image charmap preview anchor pagebreak insertdatetime media table emoticons forecolor backcolor fullscreen']"
              menubar="edit insert view format table"
            />
            <div class="form-tip">
              <small>提示：使用富文本编辑器编辑内容，支持文字格式、图片、链接等</small>
            </div>
          </div>
          <!-- 多媒体上传组件 -->
          <div v-else-if="temp.configType === 'MEDIA'" class="media-upload-container">
            <FileUpload
              :key="'media-upload-' + temp.id + '-' + temp.configType"
              v-model="temp.content"
              action="/api/admin/file/upload"
              file-type="all"
              :max-size="50 * 1024 * 1024"
              tip-text="支持图片、视频等多媒体文件上传"
              @change="handleMediaChange"
            />
            <div class="form-tip">
              <small>提示：支持图片、视频等多媒体文件，文件大小不超过50MB</small>
            </div>
          </div>
        </el-form-item>
        
        <el-form-item label="配置描述" prop="describe">
          <el-input 
            v-model="temp.describe" 
            type="textarea" 
            :rows="3"
            placeholder="请输入配置描述"
          />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="dialogStatus === 'create' ? createData() : updateData()">确认</el-button>
      </div>
    </el-dialog>
    
    <!-- 查看内容对话框 -->
    <el-dialog title="配置内容" :visible.sync="contentDialogVisible" width="70%">
      <div class="content-container">
        <div class="content-header">
          <el-tag>{{ currentConf.configType }}</el-tag>
          <span class="config-name">{{ currentConf.name }}</span>
          <span class="config-cn-name">{{ currentConf.cnName }}</span>
        </div>
        
        <div class="content-body">
          <!-- 文本内容 -->
          <div v-if="currentConf.configType === 'TEXT'" class="text-content">
            <pre>{{ currentConf.content }}</pre>
          </div>
          
          <!-- 富文本内容 -->
          <div v-else-if="currentConf.configType === 'RICH_TEXT'" class="rich-text-content">
            <div class="preview-mode">
              <h4>预览效果：</h4>
              <div v-html="currentConf.content" class="html-preview"></div>
            </div>
            <div class="source-mode">
              <h4>HTML源码：</h4>
              <pre>{{ currentConf.content }}</pre>
            </div>
          </div>
          
          <!-- 多媒体内容 -->
          <div v-else-if="currentConf.configType === 'MEDIA'" class="media-content">
            <div class="media-url">
              <strong>媒体地址：</strong>{{ currentConf.content }}
            </div>
            <!-- 如果是图片URL，显示图片预览 -->
            <div v-if="isImageUrl(currentConf.content)" class="image-preview">
              <img :src="currentConf.content" alt="配置图片" style="max-width: 100%; max-height: 400px;" />
            </div>
            <!-- 如果是视频URL，显示视频预览 -->
            <div v-else-if="isVideoUrl(currentConf.content)" class="video-preview">
              <video 
                :src="currentConf.content" 
                controls 
                style="max-width: 100%; max-height: 400px;"
                preload="metadata"
              >
                您的浏览器不支持视频播放
              </video>
            </div>
            <!-- 其他文件类型 -->
            <div v-else class="file-info">
              <i class="el-icon-document" style="font-size: 48px; color: #ccc; margin-bottom: 10px;"></i>
              <p>{{ getFileName(currentConf.content) }}</p>
              <el-button type="primary" size="small" @click="openFile(currentConf.content)">
                <i class="el-icon-view"></i> 查看文件
              </el-button>
            </div>
          </div>
        </div>
        
        <div v-if="currentConf.describe" class="content-footer">
          <strong>描述：</strong>{{ currentConf.describe }}
        </div>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getConfList, createConf, updateConf, deleteConf } from '@/api/conf'
import Tinymce from '@/components/Tinymce'

export default {
  name: 'ConfManagement',
  components: {
    Tinymce
  },
  data() {
    return {
      list: [],
      total: 0,
      listLoading: true,
      listQuery: {
        currentPage: 1,
        pageSize: 10,
        name: '',
        cnName: '',
        configType: ''
      },
      dialogVisible: false,
      dialogStatus: '',
      dialogTitle: '',
      temp: {
        id: undefined,
        name: '',
        cnName: '',
        content: '',
        configType: 'TEXT',
        describe: ''
      },
      // 存储原始content值，用于类型切换时的恢复
      originalContent: '',
      rules: {
        name: [
          { required: true, message: '请输入配置名称', trigger: 'blur' },
          { min: 2, max: 255, message: '长度在 2 到 255 个字符', trigger: 'blur' },
          { pattern: /^[a-zA-Z0-9_-]+$/, message: '配置名称只能包含字母、数字、下划线和横线', trigger: 'blur' }
        ],
        cnName: [
          { max: 255, message: '长度不能超过 255 个字符', trigger: 'blur' }
        ],
        configType: [
          { required: true, message: '请选择配置类型', trigger: 'change' }
        ],
        content: [
          { required: true, message: '请输入配置内容', trigger: 'blur' }
        ],
        describe: [
          { max: 500, message: '长度不能超过 500 个字符', trigger: 'blur' }
        ]
      },
      contentDialogVisible: false,
      currentConf: {}
    }
  },
  watch: {
    // 监听配置类型变化
    'temp.configType': {
      handler(newType, oldType) {
        // 只在编辑模式下处理
        if (this.dialogStatus === 'update' && oldType && newType !== oldType) {
          this.handleConfigTypeChange(newType, oldType)
        }
      }
    }
  },
  created() {
    this.getList()
  },
  methods: {
    // 获取配置列表
    getList() {
      this.listLoading = true
      
      const queryParams = {
        currentPage: this.listQuery.currentPage,
        pageSize: this.listQuery.pageSize,
        name: this.listQuery.name || undefined,
        cnName: this.listQuery.cnName || undefined,
        configType: this.listQuery.configType || undefined
      }
      
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] === undefined || queryParams[key] === '') {
          delete queryParams[key]
        }
      })
      
      getConfList(queryParams).then(response => {
        const { data, page } = response
        this.list = data || []
        this.total = page ? page.totalRecords : 0
        this.listLoading = false
      }).catch(error => {
        console.error('获取系统配置列表失败:', error)
        this.listLoading = false
        this.$message({
          message: '获取系统配置数据失败',
          type: 'error'
        })
      })
    },
    
    // 处理查询
    handleFilter() {
      this.listQuery.currentPage = 1
      this.getList()
    },
    
    // 重置查询
    resetFilter() {
      this.$refs.queryForm.resetFields()
      this.listQuery = {
        currentPage: 1,
        pageSize: this.listQuery.pageSize,
        name: '',
        cnName: '',
        configType: ''
      }
      this.getList()
    },
    
    // 处理页码变化
    handleCurrentChange(val) {
      this.listQuery.currentPage = val
      this.getList()
    },
    
    // 处理每页条数变化
    handleSizeChange(val) {
      this.listQuery.pageSize = val
      this.listQuery.currentPage = 1
      this.getList()
    },
    
    // 处理添加
    handleAdd() {
      this.resetTemp()
      this.dialogStatus = 'create'
      this.dialogTitle = '添加系统配置'
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    
    // 处理编辑
    handleEdit(row) {
      this.temp = Object.assign({}, row)
      // 保存原始content值
      this.originalContent = row.content || ''
      this.dialogStatus = 'update'
      this.dialogTitle = '编辑系统配置'
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    
    // 查看配置内容
    handleViewContent(row) {
      this.currentConf = Object.assign({}, row)
      this.contentDialogVisible = true
    },
    
    // 处理删除
    handleDelete(row) {
      this.$confirm('确认删除该系统配置?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteConf(row.id).then(response => {
          this.$message({
            type: 'success',
            message: '删除成功!'
          })
          this.getList()
        }).catch(error => {
          console.error('删除系统配置失败:', error)
          this.$message({
            message: '删除系统配置失败',
            type: 'error'
          })
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消删除'
        })
      })
    },
    
    // 重置表单
    resetTemp() {
      this.temp = {
        id: undefined,
        name: '',
        cnName: '',
        content: '',
        configType: 'TEXT',
        describe: ''
      }
    },
    
    // 创建数据
    createData() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          createConf(this.temp).then(response => {
            this.$message({
              type: 'success',
              message: '创建成功!'
            })
            this.dialogVisible = false
            this.getList()
          }).catch(error => {
            console.error('创建系统配置失败:', error)
            this.$message({
              message: error.message || '创建系统配置失败',
              type: 'error'
            })
          })
        }
      })
    },
    
    // 更新数据
    updateData() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          updateConf(this.temp).then(response => {
            this.$message({
              type: 'success',
              message: '更新成功!'
            })
            this.dialogVisible = false
            this.getList()
          }).catch(error => {
            console.error('更新系统配置失败:', error)
            this.$message({
              message: error.message || '更新系统配置失败',
              type: 'error'
            })
          })
        }
      })
    },
    
    // 判断是否为图片URL
    isImageUrl(url) {
      if (!url) return false
      const imageExtensions = ['jpg', 'jpeg', 'png', 'gif', 'bmp', 'webp']
      const ext = url.split('.').pop().toLowerCase()
      return imageExtensions.includes(ext)
    },
    
    // 判断是否为视频URL
    isVideoUrl(url) {
      if (!url) return false
      const videoExtensions = ['mp4', 'avi', 'mov', 'wmv', 'flv', 'webm', 'mkv']
      const ext = url.split('.').pop().toLowerCase()
      return videoExtensions.includes(ext)
    },
    
    // 处理多媒体文件变化
    handleMediaChange(fileUrl) {
      // FileUpload组件已经自动更新了temp.content
      // 这里可以添加额外的处理逻辑，比如验证文件类型等
      if (fileUrl) {
        this.$message.success('文件上传成功')
      }
    },
    
    // 格式化日期
    formatDate(date) {
      if (!date) return '-'
      const d = new Date(date)
      return d.toLocaleString('zh-CN')
    },
    
    // 获取文件名
    getFileName(url) {
      if (!url) return '-'
      const parts = url.split('/')
      return parts[parts.length - 1]
    },
    
    // 打开文件
    openFile(url) {
      if (url) {
        window.open(url, '_blank')
      }
    },
    
    // 处理配置类型变化
    handleConfigTypeChange(newType, oldType) {
      // 如果切换到多媒体类型
      if (newType === 'MEDIA') {
        const currentContent = this.temp.content
        
        // 检查当前content是否为有效的HTTP URL
        if (currentContent && this.isValidHttpUrl(currentContent)) {
          // 如果是有效URL，保留
          // console.log('保留有效URL:', currentContent)
        } else {
          // 如果不是有效URL，清空content
          this.temp.content = ''
          
          if (currentContent) {
            this.$message.info('检测到非URL内容，已清空多媒体字段，请重新上传文件')
          }
        }
      } else {
        // 切换到其他类型时，如果当前是空的，可以考虑恢复原始值
        if (!this.temp.content && this.originalContent && !this.isValidHttpUrl(this.originalContent)) {
          // 只有当原始内容不是URL时才恢复
          this.temp.content = this.originalContent
        }
      }
    },
    
    // 检查是否为有效的HTTP URL
    isValidHttpUrl(string) {
      if (!string || typeof string !== 'string') return false
      
      // 检查是否以http://或https://开头
      const httpRegex = /^https?:\/\//i
      return httpRegex.test(string)
    }
  }
}
</script>

<style scoped>
.filter-container {
  padding-bottom: 10px;
}

.pagination-container {
  margin-top: 20px;
  text-align: center;
}

.form-tip {
  margin-top: 5px;
  color: #666;
  font-size: 12px;
}

.rich-text-container {
  width: 100%;
}

.media-upload-container {
  width: 100%;
}

.content-container {
  max-height: 500px;
  overflow-y: auto;
}

.content-header {
  padding-bottom: 10px;
  border-bottom: 1px solid #e4e7ed;
  margin-bottom: 15px;
}

.config-name {
  margin-left: 10px;
  font-weight: bold;
  color: #2c3e50;
}

.config-cn-name {
  margin-left: 10px;
  color: #7f8c8d;
}

.content-body {
  margin-bottom: 15px;
}

.text-content pre,
.source-mode pre {
  background: #f5f5f5;
  padding: 15px;
  border-radius: 4px;
  white-space: pre-wrap;
  word-wrap: break-word;
  color: #2c3e50;
  font-family: 'Courier New', Courier, monospace;
}

.preview-mode {
  margin-bottom: 20px;
}

.html-preview {
  border: 1px solid #e4e7ed;
  padding: 15px;
  border-radius: 4px;
  min-height: 100px;
}

.media-content .media-url {
  margin-bottom: 15px;
  word-break: break-all;
}

.image-preview {
  text-align: center;
  margin-top: 15px;
}

.video-preview {
  text-align: center;
  margin-top: 15px;
}

.file-info {
  text-align: center;
  margin-top: 15px;
}

.content-footer {
  padding-top: 15px;
  border-top: 1px solid #e4e7ed;
  color: #7f8c8d;
}
</style> 