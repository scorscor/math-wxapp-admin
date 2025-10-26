<template>
  <div class="job-log-container">
    <!-- 查询表单 -->
    <div class="filter-container">
      <el-form :model="listQuery" ref="queryForm" :inline="true" class="demo-form-inline">
        <el-form-item label="执行状态">
          <el-select v-model="listQuery.status" placeholder="请选择状态" clearable style="width: 120px;">
            <el-option label="成功" :value="1" />
            <el-option label="失败" :value="0" />
          </el-select>
        </el-form-item>
        <el-form-item label="开始时间">
          <el-date-picker
            v-model="dateRange"
            type="datetimerange"
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            format="yyyy-MM-dd HH:mm:ss"
            value-format="yyyy-MM-dd HH:mm:ss"
            style="width: 350px;"
          />
        </el-form-item>
        <el-form-item>
          <el-button type="primary" icon="el-icon-search" @click="handleFilter">查询</el-button>
          <el-button type="info" icon="el-icon-refresh" @click="resetFilter">重置</el-button>
          <el-button type="danger" icon="el-icon-delete" @click="handleCleanLogs">清理过期日志</el-button>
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
      style="width: 100%"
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
      
      <el-table-column align="center" label="执行状态" width="100">
        <template slot-scope="scope">
          <el-tag v-if="scope.row.status === 1" type="success">成功</el-tag>
          <el-tag v-else type="danger">失败</el-tag>
        </template>
      </el-table-column>
      
      <el-table-column align="center" label="开始时间" width="160">
        <template slot-scope="scope">
          {{ formatDate(scope.row.startTime) }}
        </template>
      </el-table-column>
      
      <el-table-column align="center" label="结束时间" width="160">
        <template slot-scope="scope">
          {{ formatDate(scope.row.endTime) }}
        </template>
      </el-table-column>
      
      <el-table-column align="center" label="执行时长(ms)" width="120">
        <template slot-scope="scope">
          {{ scope.row.executeTime || '-' }}
        </template>
      </el-table-column>
      
      <el-table-column label="错误信息" min-width="200">
        <template slot-scope="scope">
          <el-tooltip v-if="scope.row.errorMessage" :content="scope.row.errorMessage" placement="top">
            <span class="error-message">{{ truncateText(scope.row.errorMessage, 50) }}</span>
          </el-tooltip>
          <span v-else>-</span>
        </template>
      </el-table-column>
      
      <el-table-column align="center" label="操作" width="120">
        <template slot-scope="scope">
          <el-button 
            v-if="scope.row.errorMessage"
            type="primary" 
            size="small" 
            @click="handleViewError(scope.row)"
          >查看详情</el-button>
          <el-button 
            type="danger" 
            size="small" 
            @click="handleDelete(scope.row)"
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
    
    <!-- 错误详情对话框 -->
    <el-dialog title="错误详情" :visible.sync="errorDialogVisible" width="60%">
      <div class="error-detail">
        <h4>任务信息</h4>
        <p><strong>任务ID：</strong>{{ currentLog.jobId }}</p>
        <p><strong>任务名称：</strong>{{ currentLog.jobName }}</p>
        <p><strong>任务中文名：</strong>{{ currentLog.jobNameCn }}</p>
        <p><strong>开始时间：</strong>{{ formatDate(currentLog.startTime) }}</p>
        <p><strong>结束时间：</strong>{{ formatDate(currentLog.endTime) }}</p>
        <p><strong>执行时长：</strong>{{ currentLog.executeTime }}ms</p>
        
        <h4 style="margin-top: 20px;">错误信息</h4>
        <el-input
          type="textarea"
          :rows="10"
          :value="currentLog.errorMessage"
          readonly
          style="font-family: monospace;"
        />
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="errorDialogVisible = false">关闭</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getJobLogList, deleteJobLog, cleanExpiredLogs } from '@/api/job'

export default {
  name: 'JobLog',
  props: {
    jobId: {
      type: Number,
      required: true
    }
  },
  data() {
    return {
      list: [],
      total: 0,
      listLoading: true,
      listQuery: {
        currentPage: 1,
        pageSize: 10,
        jobId: this.jobId,
        status: null,
        startTime: null,
        endTime: null
      },
      dateRange: [],
      errorDialogVisible: false,
      currentLog: {}
    }
  },
  watch: {
    dateRange(val) {
      if (val && val.length === 2) {
        this.listQuery.startTime = val[0]
        this.listQuery.endTime = val[1]
      } else {
        this.listQuery.startTime = null
        this.listQuery.endTime = null
      }
    }
  },
  created() {
    this.getList()
  },
  methods: {
    // 获取日志列表
    getList() {
      this.listLoading = true
      
      const queryParams = {
        currentPage: this.listQuery.currentPage,
        pageSize: this.listQuery.pageSize,
        jobId: this.listQuery.jobId,
        status: this.listQuery.status !== null ? this.listQuery.status : undefined,
        startTime: this.listQuery.startTime || undefined,
        endTime: this.listQuery.endTime || undefined
      }
      
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] === undefined || queryParams[key] === '') {
          delete queryParams[key]
        }
      })
      
      getJobLogList(queryParams).then(response => {
        const { data, page } = response
        this.list = data || []
        this.total = page ? page.totalRecords : 0
        this.listLoading = false
      }).catch(error => {
        console.error('获取执行日志列表失败:', error)
        this.listLoading = false
        this.$message({
          message: '获取执行日志数据失败',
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
      this.dateRange = []
      this.listQuery = {
        currentPage: 1,
        pageSize: this.listQuery.pageSize,
        jobId: this.jobId,
        status: null,
        startTime: null,
        endTime: null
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
    
    // 查看错误详情
    handleViewError(row) {
      this.currentLog = row
      this.errorDialogVisible = true
    },
    
    // 删除日志
    handleDelete(row) {
      this.$confirm('确认删除该执行日志?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteJobLog(row.id).then(response => {
          this.$message({
            type: 'success',
            message: '删除成功!'
          })
          this.getList()
        }).catch(error => {
          console.error('删除执行日志失败:', error)
          this.$message({
            message: '删除执行日志失败',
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
    
    // 清理过期日志
    handleCleanLogs() {
      this.$confirm('确认清理30天前的过期日志?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        cleanExpiredLogs(30).then(response => {
          this.$message({
            type: 'success',
            message: '清理过期日志成功!'
          })
          this.getList()
        }).catch(error => {
          console.error('清理过期日志失败:', error)
          this.$message({
            message: '清理过期日志失败',
            type: 'error'
          })
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消清理'
        })
      })
    },
    
    // 格式化日期
    formatDate(date) {
      if (!date) return '-'
      const d = new Date(date)
      return d.toLocaleString('zh-CN')
    },
    
    // 截断文本
    truncateText(text, length) {
      if (!text) return ''
      return text.length > length ? text.substring(0, length) + '...' : text
    }
  }
}
</script>

<style scoped>
.job-log-container {
  padding: 0;
}

.filter-container {
  padding-bottom: 10px;
}

.pagination-container {
  margin-top: 20px;
  text-align: center;
}

.error-message {
  color: #f56c6c;
  cursor: pointer;
}

.error-detail h4 {
  color: #409eff;
  margin-bottom: 10px;
}

.error-detail p {
  margin: 5px 0;
  line-height: 1.5;
}
</style> 