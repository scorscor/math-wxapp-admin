<template>
  <div class="app-container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span>定时任务管理</span>
        <el-button 
          style="float: right; padding: 3px 0" 
          type="text" 
          @click="handleAdd"
          v-permission="['sys:job:save']"
        >新增任务</el-button>
      </div>
      
      <!-- 查询表单 -->
      <div class="filter-container">
        <el-form :model="listQuery" ref="queryForm" :inline="true" class="demo-form-inline">
          <el-form-item label="任务名称">
            <el-input
              v-model="listQuery.jobName"
              placeholder="请输入任务名称"
              style="width: 200px;"
              clearable
              @keyup.enter.native="handleFilter"
            />
          </el-form-item>
          <el-form-item label="任务中文名">
            <el-input
              v-model="listQuery.jobNameCn"
              placeholder="请输入任务中文名"
              style="width: 200px;"
              clearable
              @keyup.enter.native="handleFilter"
            />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="listQuery.status" placeholder="请选择状态" clearable style="width: 120px;">
              <el-option label="启用" :value="1" />
              <el-option label="禁用" :value="0" />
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
        
        <el-table-column align="center" label="任务名称" width="180">
          <template slot-scope="scope">
            {{ scope.row.jobName }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="任务中文名" width="150">
          <template slot-scope="scope">
            {{ scope.row.jobNameCn || '-' }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="Cron表达式" width="150">
          <template slot-scope="scope">
            <el-tooltip :content="scope.row.cronExpression" placement="top">
              <span>{{ scope.row.cronExpression }}</span>
            </el-tooltip>
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="超时时间(秒)" width="120">
          <template slot-scope="scope">
            {{ scope.row.jobTimeoutSec }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="锁定状态" width="100">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.locked === 1" type="warning">锁定</el-tag>
            <el-tag v-else type="info">正常</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.status === 1" type="success">启用</el-tag>
            <el-tag v-else type="danger">禁用</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="最后执行时间" width="160">
          <template slot-scope="scope">
            {{ formatDate(scope.row.lastExecuteTime) }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="下次执行时间" width="160">
          <template slot-scope="scope">
            {{ formatDate(scope.row.nextExecuteTime) }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="操作" width="300">
          <template slot-scope="scope">
            <el-button 
              type="primary" 
              size="small" 
              @click="handleEdit(scope.row)"
              v-permission="['sys:job:update']"
            >编辑</el-button>
            <el-button 
              :type="scope.row.status === 1 ? 'warning' : 'success'" 
              size="small" 
              @click="handleStatusChange(scope.row)"
              v-permission="['sys:job:update']"
            >
              {{ scope.row.status === 1 ? '禁用' : '启用' }}
            </el-button>
            <el-button 
              type="info" 
              size="small" 
              @click="handleExecuteNow(scope.row)"
              :disabled="scope.row.status === 0"
              v-permission="['sys:job:execute']"
            >立即执行</el-button>
            <el-button 
              type="success" 
              size="small" 
              @click="handleViewLogs(scope.row)"
            >执行日志</el-button>
            <el-button 
              type="danger" 
              size="small" 
              @click="handleDelete(scope.row)"
              v-permission="['sys:job:delete']"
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
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="50%">
      <el-form ref="dataForm" :model="temp" :rules="rules" label-position="left" label-width="120px">
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="任务名称" prop="jobName">
              <el-input v-model="temp.jobName" placeholder="请输入任务名称（对应bean名称）" />
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="任务中文名" prop="jobNameCn">
              <el-input v-model="temp.jobNameCn" placeholder="请输入任务中文名称" />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="任务描述" prop="jobDesc">
          <el-input 
            v-model="temp.jobDesc" 
            type="textarea" 
            :rows="3"
            placeholder="请输入任务描述"
          />
        </el-form-item>
        
        <el-row :gutter="20">
          <el-col :span="12">
            <el-form-item label="Cron表达式" prop="cronExpression">
              <el-input v-model="temp.cronExpression" placeholder="如：0/30 * * * * ?" />
              <div class="form-tip">
                <small>常用表达式：<br/>
                每30秒：0/30 * * * * ?<br/>
                每小时：0 0 * * * ?<br/>
                每天凌晨2点：0 0 2 * * ?
                </small>
              </div>
            </el-form-item>
          </el-col>
          <el-col :span="12">
            <el-form-item label="超时时间(秒)" prop="jobTimeoutSec">
              <el-input-number 
                v-model="temp.jobTimeoutSec" 
                :min="1" 
                :max="7200"
                placeholder="任务超时时间"
                style="width: 100%"
              />
            </el-form-item>
          </el-col>
        </el-row>
        
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="temp.status">
            <el-radio :label="1">启用</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="dialogStatus === 'create' ? createData() : updateData()">确认</el-button>
      </div>
    </el-dialog>
    
    <!-- 执行日志对话框 -->
    <el-dialog title="执行日志" :visible.sync="logDialogVisible" width="80%">
      <job-log :job-id="currentJobId" v-if="logDialogVisible" />
    </el-dialog>
  </div>
</template>

<script>
import { getJobList, createJob, updateJob, deleteJob, changeJobStatus, executeJobNow } from '@/api/job'
import JobLog from './components/JobLog'

export default {
  name: 'JobManagement',
  components: {
    JobLog
  },
  data() {
    return {
      list: [],
      total: 0,
      listLoading: true,
      listQuery: {
        currentPage: 1,
        pageSize: 10,
        jobName: '',
        jobNameCn: '',
        status: null
      },
      dialogVisible: false,
      dialogStatus: '',
      dialogTitle: '',
      temp: {
        id: undefined,
        jobName: '',
        jobNameCn: '',
        jobDesc: '',
        cronExpression: '',
        jobTimeoutSec: 600,
        status: 1
      },
      rules: {
        jobName: [
          { required: true, message: '请输入任务名称', trigger: 'blur' },
          { min: 3, max: 255, message: '长度在 3 到 255 个字符', trigger: 'blur' }
        ],
        cronExpression: [
          { required: true, message: '请输入Cron表达式', trigger: 'blur' }
        ],
        jobTimeoutSec: [
          { required: true, message: '请输入超时时间', trigger: 'blur' }
        ],
        status: [
          { required: true, message: '请选择状态', trigger: 'change' }
        ]
      },
      logDialogVisible: false,
      currentJobId: null
    }
  },
  created() {
    this.getList()
  },
  methods: {
    // 获取任务列表
    getList() {
      this.listLoading = true
      
      const queryParams = {
        currentPage: this.listQuery.currentPage,
        pageSize: this.listQuery.pageSize,
        jobName: this.listQuery.jobName || undefined,
        jobNameCn: this.listQuery.jobNameCn || undefined,
        status: this.listQuery.status !== null ? this.listQuery.status : undefined
      }
      
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] === undefined || queryParams[key] === '') {
          delete queryParams[key]
        }
      })
      
      getJobList(queryParams).then(response => {
        const { data, page } = response
        this.list = data || []
        this.total = page ? page.totalRecords : 0
        this.listLoading = false
      }).catch(error => {
        console.error('获取定时任务列表失败:', error)
        this.listLoading = false
        this.$message({
          message: '获取定时任务数据失败',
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
        jobName: '',
        jobNameCn: '',
        status: null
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
      this.dialogTitle = '添加定时任务'
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    
    // 处理编辑
    handleEdit(row) {
      this.temp = Object.assign({}, row)
      this.dialogStatus = 'update'
      this.dialogTitle = '编辑定时任务'
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    
    // 处理状态变更
    handleStatusChange(row) {
      const newStatus = row.status === 1 ? 0 : 1
      const statusText = newStatus === 1 ? '启用' : '禁用'
      
      this.$confirm(`确认${statusText}该定时任务?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        changeJobStatus(row.id, newStatus).then(response => {
          this.$message({
            type: 'success',
            message: `${statusText}成功!`
          })
          this.getList()
        }).catch(error => {
          console.error('状态修改失败:', error)
          this.$message({
            message: '状态修改失败',
            type: 'error'
          })
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: `已取消${statusText}`
        })
      })
    },
    
    // 立即执行任务
    handleExecuteNow(row) {
      this.$confirm('确认立即执行该定时任务?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        executeJobNow(row.id).then(response => {
          this.$message({
            type: 'success',
            message: '任务已提交执行!'
          })
        }).catch(error => {
          console.error('立即执行失败:', error)
          this.$message({
            message: '立即执行失败',
            type: 'error'
          })
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消执行'
        })
      })
    },
    
    // 查看执行日志
    handleViewLogs(row) {
      this.currentJobId = row.id
      this.logDialogVisible = true
    },
    
    // 处理删除
    handleDelete(row) {
      this.$confirm('确认删除该定时任务?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteJob(row.id).then(response => {
          this.$message({
            type: 'success',
            message: '删除成功!'
          })
          this.getList()
        }).catch(error => {
          console.error('删除定时任务失败:', error)
          this.$message({
            message: '删除定时任务失败',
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
        jobName: '',
        jobNameCn: '',
        jobDesc: '',
        cronExpression: '',
        jobTimeoutSec: 600,
        status: 1
      }
    },
    
    // 创建数据
    createData() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          createJob(this.temp).then(response => {
            this.$message({
              type: 'success',
              message: '创建成功!'
            })
            this.dialogVisible = false
            this.getList()
          }).catch(error => {
            console.error('创建定时任务失败:', error)
            this.$message({
              message: error.message || '创建定时任务失败',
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
          updateJob(this.temp).then(response => {
            this.$message({
              type: 'success',
              message: '更新成功!'
            })
            this.dialogVisible = false
            this.getList()
          }).catch(error => {
            console.error('更新定时任务失败:', error)
            this.$message({
              message: error.message || '更新定时任务失败',
              type: 'error'
            })
          })
        }
      })
    },
    
    // 格式化日期
    formatDate(date) {
      if (!date) return '-'
      const d = new Date(date)
      return d.toLocaleString('zh-CN')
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

.form-tip small {
  line-height: 1.4;
}
</style> 