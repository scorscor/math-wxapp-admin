<template>
  <div class="app-container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span>管理员管理</span>
        <el-button 
          style="float: right; padding: 3px 0" 
          type="text" 
          @click="handleAdd"
          v-permission="['sys:admin:save']"
        >新增管理员</el-button>
      </div>
      
      <!-- 添加查询表单 -->
      <div class="filter-container">
        <el-form :model="listQuery" ref="queryForm" :inline="true" class="demo-form-inline">
          <el-form-item label="用户名">
            <el-input
              v-model="listQuery.username"
              placeholder="请输入用户名"
              style="width: 200px;"
              clearable
              @keyup.enter.native="handleFilter"
            />
          </el-form-item>
          <el-form-item label="真实姓名">
            <el-input
              v-model="listQuery.realName"
              placeholder="请输入真实姓名"
              style="width: 200px;"
              clearable
              @keyup.enter.native="handleFilter"
            />
          </el-form-item>
          <el-form-item label="手机号">
            <el-input
              v-model="listQuery.mobile"
              placeholder="请输入手机号"
              style="width: 200px;"
              clearable
              @keyup.enter.native="handleFilter"
            />
          </el-form-item>
          <el-form-item label="状态">
            <el-select v-model="listQuery.status" placeholder="请选择状态" clearable style="width: 120px;">
              <el-option label="正常" :value="1" />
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
        
        <el-table-column align="center" label="用户名" width="140">
          <template slot-scope="scope">
            {{ scope.row.username }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="真实姓名" width="140">
          <template slot-scope="scope">
            {{ scope.row.realName || '-' }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="头像" width="80">
          <template slot-scope="scope">
            <el-avatar 
              :src="scope.row.avatar || 'https://wpimg.wallstcn.com/f778738c-e4f8-4870-b634-56703b4acafe.gif'" 
              :size="40"
            />
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="邮箱" width="180">
          <template slot-scope="scope">
            {{ scope.row.email || '-' }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="手机号" width="140">
          <template slot-scope="scope">
            {{ scope.row.mobile || '-' }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="状态" width="100">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.status === 1" type="success">正常</el-tag>
            <el-tag v-else type="danger">禁用</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="创建时间" width="180">
          <template slot-scope="scope">
            {{ formatDate(scope.row.createTime) }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="操作">
          <template slot-scope="scope">
            <el-button 
              type="primary" 
              size="small" 
              @click="handleEdit(scope.row)"
              v-permission="['sys:admin:update']"
            >编辑</el-button>
            <el-button 
              type="success" 
              size="small" 
              @click="handleRoles(scope.row)"
              v-permission="['sys:admin:update']"
            >角色分配</el-button>
            <el-button 
              :type="scope.row.status === 1 ? 'warning' : 'info'" 
              size="small" 
              @click="handleStatusChange(scope.row)"
              v-permission="['sys:admin:update']"
            >
              {{ scope.row.status === 1 ? '禁用' : '启用' }}
            </el-button>
            <el-button 
              type="danger" 
              size="small" 
              @click="handleDelete(scope.row)"
              v-permission="['sys:admin:delete']"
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
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="40%">
      <el-form ref="dataForm" :model="temp" :rules="rules" label-position="left" label-width="100px">
        <el-form-item label="用户名" prop="username">
          <el-input v-model="temp.username" placeholder="请输入用户名" />
        </el-form-item>
        <el-form-item label="密码" prop="password" v-if="dialogStatus === 'create'">
          <el-input v-model="temp.password" type="password" placeholder="请输入密码" />
        </el-form-item>
        <el-form-item label="真实姓名" prop="realName">
          <el-input v-model="temp.realName" placeholder="请输入真实姓名" />
        </el-form-item>
        <el-form-item label="邮箱" prop="email">
          <el-input v-model="temp.email" placeholder="请输入邮箱" />
        </el-form-item>
        <el-form-item label="手机号" prop="mobile">
          <el-input v-model="temp.mobile" placeholder="请输入手机号" />
        </el-form-item>
        <el-form-item label="头像" prop="avatar">
          <el-input v-model="temp.avatar" placeholder="请输入头像URL" />
        </el-form-item>
        <el-form-item label="状态" prop="status">
          <el-radio-group v-model="temp.status">
            <el-radio :label="1">正常</el-radio>
            <el-radio :label="0">禁用</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="dialogStatus === 'create' ? createData() : updateData()">确认</el-button>
      </div>
    </el-dialog>
    
    <!-- 角色分配对话框 -->
    <el-dialog title="角色分配" :visible.sync="roleDialogVisible" width="40%">
      <el-checkbox-group v-model="selectedRoles">
        <el-checkbox 
          v-for="role in allRoles" 
          :key="role.id" 
          :label="role.id"
          style="display: block; margin-bottom: 10px;"
        >
          {{ role.roleName }} ({{ role.roleCode }})
        </el-checkbox>
      </el-checkbox-group>
      <div slot="footer" class="dialog-footer">
        <el-button @click="roleDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="saveRoles">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getAdminList, createAdmin, updateAdmin, deleteAdmin, getAdminRoles, assignAdminRoles, changeAdminStatus } from '@/api/admin'
import { getAllRoles } from '@/api/role'

export default {
  name: 'AdminManagement',
  data() {
    return {
      list: [], // 管理员列表
      total: 0, // 总条数
      listLoading: true, // 加载状态
      listQuery: {
        currentPage: 1, // 当前页码
        pageSize: 10, // 每页条数
        username: '', // 用户名查询条件
        realName: '', // 真实姓名查询条件
        mobile: '', // 手机号查询条件
        status: null // 状态查询条件
      },
      dialogVisible: false, // 对话框可见性
      dialogStatus: '', // 对话框状态：create 或 update
      dialogTitle: '', // 对话框标题
      temp: { // 临时数据
        id: undefined,
        username: '',
        password: '',
        realName: '',
        email: '',
        mobile: '',
        avatar: '',
        status: 1
      },
      rules: {
        username: [
          { required: true, message: '请输入用户名', trigger: 'blur' },
          { min: 3, max: 50, message: '长度在 3 到 50 个字符', trigger: 'blur' }
        ],
        password: [
          { required: true, message: '请输入密码', trigger: 'blur' },
          { min: 6, max: 20, message: '长度在 6 到 20 个字符', trigger: 'blur' }
        ],
        status: [
          { required: true, message: '请选择状态', trigger: 'change' }
        ]
      },
      roleDialogVisible: false, // 角色分配对话框可见性
      currentAdmin: null, // 当前选中的管理员
      allRoles: [], // 所有角色列表
      selectedRoles: [] // 选中的角色ID列表
    }
  },
  created() {
    this.getList()
    this.getRoleList()
  },
  methods: {
    // 获取管理员列表
    getList() {
      this.listLoading = true
      
      // 构建完整的查询参数
      const queryParams = {
        currentPage: this.listQuery.currentPage,
        pageSize: this.listQuery.pageSize,
        username: this.listQuery.username || undefined,
        realName: this.listQuery.realName || undefined,
        mobile: this.listQuery.mobile || undefined,
        status: this.listQuery.status !== null ? this.listQuery.status : undefined
      }
      
      // 清理undefined值
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] === undefined || queryParams[key] === '') {
          delete queryParams[key]
        }
      })
      
      getAdminList(queryParams).then(response => {
        const { data, page } = response
        this.list = data || []
        this.total = page ? page.totalRecords : 0
        this.listLoading = false
      }).catch(error => {
        console.error('获取管理员列表失败:', error)
        this.listLoading = false
        this.$message({
          message: '获取管理员数据失败',
          type: 'error'
        })
      })
    },
    
    // 获取角色列表
    getRoleList() {
      getAllRoles().then(response => {
        this.allRoles = response.data || []
      }).catch(error => {
        console.error('获取角色列表失败:', error)
        this.$message({
          message: '获取角色数据失败',
          type: 'error'
        })
      })
    },
    
    // 处理查询
    handleFilter() {
      this.listQuery.currentPage = 1 // 查询时重置到第一页
      this.getList()
    },
    
    // 重置查询
    resetFilter() {
      this.$refs.queryForm.resetFields()
      this.listQuery = {
        currentPage: 1,
        pageSize: this.listQuery.pageSize, // 保持当前每页条数设置
        username: '',
        realName: '',
        mobile: '',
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
      this.listQuery.currentPage = 1 // 改变每页条数时重置到第一页
      this.getList()
    },
    
    // 处理添加
    handleAdd() {
      this.resetTemp()
      this.dialogStatus = 'create'
      this.dialogTitle = '添加管理员'
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    
    // 处理编辑
    handleEdit(row) {
      this.temp = Object.assign({}, row) // 复制对象，避免直接修改
      this.dialogStatus = 'update'
      this.dialogTitle = '编辑管理员'
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    
    // 处理角色分配
    handleRoles(row) {
      this.currentAdmin = row
      this.roleDialogVisible = true
      
      // 获取该管理员已有的角色
      getAdminRoles(row.id).then(response => {
        const roles = response.data || []
        this.selectedRoles = roles.map(role => role.id)
      }).catch(error => {
        console.error('获取管理员角色失败:', error)
        this.$message({
          message: '获取管理员角色失败',
          type: 'error'
        })
      })
    },
    
    // 保存角色分配
    saveRoles() {
      assignAdminRoles(this.currentAdmin.id, this.selectedRoles).then(response => {
        this.$message({
          type: 'success',
          message: '角色分配成功!'
        })
        this.roleDialogVisible = false
        this.getList()
      }).catch(error => {
        console.error('角色分配失败:', error)
        this.$message({
          message: '角色分配失败',
          type: 'error'
        })
      })
    },
    
    // 处理状态变更
    handleStatusChange(row) {
      const newStatus = row.status === 1 ? 0 : 1
      const statusText = newStatus === 1 ? '启用' : '禁用'
      
      this.$confirm(`确认${statusText}该管理员?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        changeAdminStatus(row.id, newStatus).then(response => {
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
    
    // 处理删除
    handleDelete(row) {
      this.$confirm('确认删除该管理员?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteAdmin(row.id).then(response => {
          this.$message({
            type: 'success',
            message: '删除成功!'
          })
          this.getList()
        }).catch(error => {
          console.error('删除管理员失败:', error)
          this.$message({
            message: '删除管理员失败',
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
        username: '',
        password: '',
        realName: '',
        email: '',
        mobile: '',
        avatar: '',
        status: 1
      }
    },
    
    // 创建数据
    createData() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          createAdmin(this.temp).then(response => {
            this.$message({
              type: 'success',
              message: '创建成功!'
            })
            this.dialogVisible = false
            this.getList()
          }).catch(error => {
            console.error('创建管理员失败:', error)
            this.$message({
              message: error.message || '创建管理员失败',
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
          updateAdmin(this.temp).then(response => {
            this.$message({
              type: 'success',
              message: '更新成功!'
            })
            this.dialogVisible = false
            this.getList()
          }).catch(error => {
            console.error('更新管理员失败:', error)
            this.$message({
              message: error.message || '更新管理员失败',
              type: 'error'
            })
          })
        }
      })
    },
    
    // 格式化日期
    formatDate(date) {
      if (!date) return ''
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
</style> 