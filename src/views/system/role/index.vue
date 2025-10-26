<template>
  <div class="app-container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span>角色管理</span>
        <el-button 
          style="float: right; padding: 3px 0" 
          type="text" 
          @click="handleAdd"
          v-permission="['sys:role:save']"
        >新增角色</el-button>
      </div>
      
      <!-- 添加查询表单 -->
      <div class="filter-container">
        <el-form :model="listQuery" ref="queryForm" :inline="true" class="demo-form-inline">
          <el-form-item label="角色名称">
            <el-input
              v-model="listQuery.roleName"
              placeholder="请输入角色名称"
              style="width: 200px;"
              clearable
              @keyup.enter.native="handleFilter"
            />
          </el-form-item>
          <el-form-item label="角色编码">
            <el-input
              v-model="listQuery.roleCode"
              placeholder="请输入角色编码"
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
        
        <el-table-column align="center" label="角色编码" width="180">
          <template slot-scope="scope">
            {{ scope.row.roleCode }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="角色名称" width="180">
          <template slot-scope="scope">
            {{ scope.row.roleName }}
            <el-tag v-if="scope.row.roleCode === 'admin'" type="danger" size="mini" style="margin-left: 5px;">
              超级管理员
            </el-tag>
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="描述" width="300">
          <template slot-scope="scope">
            {{ scope.row.description }}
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
              :disabled="scope.row.roleCode === 'admin'"
              v-permission="['sys:role:update']"
            >编辑</el-button>
            <el-button 
              type="success" 
              size="small" 
              @click="handlePermission(scope.row)"
              :disabled="scope.row.roleCode === 'admin'"
              v-permission="['sys:role:update']"
            >权限设置</el-button>
            <el-button 
              type="danger" 
              size="small" 
              @click="handleDelete(scope.row)"
              :disabled="scope.row.roleCode === 'admin'"
              v-permission="['sys:role:delete']"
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
        <el-form-item label="角色编码" prop="roleCode">
          <el-input v-model="temp.roleCode" placeholder="请输入角色编码" />
        </el-form-item>
        <el-form-item label="角色名称" prop="roleName">
          <el-input v-model="temp.roleName" placeholder="请输入角色名称" />
        </el-form-item>
        <el-form-item label="描述" prop="description">
          <el-input v-model="temp.description" type="textarea" :rows="3" placeholder="请输入描述" />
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
    
    <!-- 权限设置对话框 -->
    <el-dialog title="权限设置" :visible.sync="permissionDialogVisible" width="50%">
      <div class="permission-container">
        <div v-for="parentMenu in permissionData" :key="parentMenu.id" class="permission-group">
          <div class="parent-permission">
            <el-checkbox 
              :indeterminate="getIndeterminateState(parentMenu)"
              :value="getParentCheckState(parentMenu)"
              @change="handleParentChange(parentMenu, $event)"
            >
              {{ parentMenu.title }}
            </el-checkbox>
          </div>
          <div v-if="parentMenu.children && parentMenu.children.length > 0" class="children-permissions">
            <div v-for="childMenu in parentMenu.children" :key="childMenu.id" class="child-permission">
              <el-checkbox 
                :indeterminate="getChildIndeterminateState(childMenu)"
                :value="getChildCheckState(childMenu)"
                @change="handleChildChange(childMenu, $event)"
              >
                {{ childMenu.title }}
              </el-checkbox>
              <!-- 三级菜单 -->
              <div v-if="childMenu.children && childMenu.children.length > 0" class="grandchildren-permissions">
                <el-checkbox-group 
                  :value="getGrandchildrenCheckedIds(childMenu)"
                  @input="handleGrandchildrenChange(childMenu, $event)"
                >
                  <el-checkbox 
                    v-for="grandchildMenu in childMenu.children" 
                    :key="grandchildMenu.id"
                    :label="grandchildMenu.id"
                    class="grandchild-permission"
                  >
                    {{ grandchildMenu.title }}
                  </el-checkbox>
                </el-checkbox-group>
              </div>
            </div>
          </div>
        </div>
      </div>
      <div slot="footer" class="dialog-footer">
        <el-button @click="permissionDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="savePermission">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getRoleList, createRole, updateRole, deleteRole, getRoleMenus, assignRoleMenus } from '@/api/role'
import { getMenuTree } from '@/api/menu'

export default {
  name: 'RoleManagement',
  data() {
    return {
      list: [], // 角色列表
      total: 0, // 总条数
      listLoading: true, // 加载状态
      listQuery: {
        currentPage: 1, // 当前页码（与RequestPageBase一致）
        pageSize: 10, // 每页条数（与RequestPageBase一致）
        roleName: '', // 角色名称查询条件
        roleCode: '', // 角色编码查询条件
        status: null // 状态查询条件
      },
      dialogVisible: false, // 对话框可见性
      dialogStatus: '', // 对话框状态：create 或 update
      dialogTitle: '', // 对话框标题
      temp: { // 临时数据
        id: undefined,
        roleCode: '',
        roleName: '',
        description: '',
        status: 1
      },
      rules: {
        roleCode: [
          { required: true, message: '请输入角色编码', trigger: 'blur' },
          { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
        ],
        roleName: [
          { required: true, message: '请输入角色名称', trigger: 'blur' },
          { min: 2, max: 50, message: '长度在 2 到 50 个字符', trigger: 'blur' }
        ],
        status: [
          { required: true, message: '请选择状态', trigger: 'change' }
        ]
      },
      permissionDialogVisible: false, // 权限对话框可见性
      currentRole: null, // 当前选中的角色
      permissionData: [], // 权限树数据
      checkedMenuIds: [], // 选中的权限ID列表
      defaultProps: {
        children: 'children',
        label: 'title'
      }
    }
  },
  created() {
    this.getList()
    this.getPermissionTree()
  },
  methods: {
    // 获取角色列表
    getList() {
      this.listLoading = true
      
      // 构建完整的查询参数，确保包含分页信息
      const queryParams = {
        currentPage: this.listQuery.currentPage,
        pageSize: this.listQuery.pageSize,
        roleName: this.listQuery.roleName || undefined,
        roleCode: this.listQuery.roleCode || undefined,
        status: this.listQuery.status !== null ? this.listQuery.status : undefined
      }
      
      // 清理undefined值，避免发送空参数
      Object.keys(queryParams).forEach(key => {
        if (queryParams[key] === undefined || queryParams[key] === '') {
          delete queryParams[key]
        }
      })
      
      getRoleList(queryParams).then(response => {
        const { data, page } = response
        this.list = data || []
        this.total = page ? page.totalRecords : 0
        this.listLoading = false
      }).catch(error => {
        console.error('获取角色列表失败:', error)
        this.listLoading = false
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
        roleName: '',
        roleCode: '',
        status: null
      }
      this.getList()
    },
    
    // 获取权限树
    getPermissionTree() {
      getMenuTree().then(response => {
        this.permissionData = response.data || []
      }).catch(error => {
        console.error('获取权限树失败:', error)
        this.$message({
          message: '获取权限树数据失败',
          type: 'error'
        })
      })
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
      this.dialogTitle = '添加角色'
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    
    // 处理编辑
    handleEdit(row) {
      // 检查是否为超级管理员角色，禁止编辑
      if (row.roleCode === 'admin') {
        this.$message({
          message: '超级管理员角色不允许编辑',
          type: 'warning'
        })
        return
      }
      
      this.temp = Object.assign({}, row) // 复制对象，避免直接修改
      this.dialogStatus = 'update'
      this.dialogTitle = '编辑角色'
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    
    // 处理权限设置
    handlePermission(row) {
      // 检查是否为超级管理员角色，禁止修改权限
      if (row.roleCode === 'admin') {
        this.$message({
          message: '超级管理员角色不允许修改权限',
          type: 'warning'
        })
        return
      }
      
      this.currentRole = row
      this.permissionDialogVisible = true
      
      // 获取该角色已有的权限
      getRoleMenus(row.id).then(response => {
        const menus = response.data || []
        this.checkedMenuIds = menus.map(menu => menu.id)
        
        // 确保所有选中权限的父级都被选中
        this.ensureAllParentsSelected()
      }).catch(error => {
        console.error('获取角色权限失败:', error)
        this.$message({
          message: '获取角色权限失败',
          type: 'error'
        })
      })
    },
    
    // 确保所有选中权限的父级都被选中
    ensureAllParentsSelected() {
      const originalCheckedIds = [...this.checkedMenuIds]
      originalCheckedIds.forEach(menuId => {
        this.ensureParentsSelected(menuId)
      })
    },
    
    // 保存权限设置
    savePermission() {
      assignRoleMenus(this.currentRole.id, this.checkedMenuIds).then(response => {
      this.$message({
        type: 'success',
        message: '权限设置成功!'
      })
      this.permissionDialogVisible = false
      }).catch(error => {
        console.error('权限设置失败:', error)
        this.$message({
          message: '权限设置失败',
          type: 'error'
        })
      })
    },
    
    // 获取所有子级和孙级菜单ID
    getAllChildrenIds(menu) {
      let ids = []
      if (menu.children && menu.children.length > 0) {
        menu.children.forEach(child => {
          ids.push(child.id)
          if (child.children && child.children.length > 0) {
            child.children.forEach(grandchild => {
              ids.push(grandchild.id)
            })
          }
        })
      }
      return ids
    },
    
    // 获取父级权限选中状态
    getParentCheckState(menu) {
      // 父级菜单本身是否被选中
      const isParentSelected = this.checkedMenuIds.includes(menu.id)
      
      // 获取所有子级菜单ID
      const allChildrenIds = this.getAllChildrenIds(menu)
      if (allChildrenIds.length === 0) {
        // 如果没有子级，只看父级本身是否选中
        return isParentSelected
      }
      
      const checkedChildrenCount = allChildrenIds.filter(id => this.checkedMenuIds.includes(id)).length
      
      // 如果所有子级都选中，则父级选中
      return checkedChildrenCount === allChildrenIds.length
    },
    
    // 获取父级权限不确定状态
    getIndeterminateState(menu) {
      // 获取所有子级菜单ID
      const allChildrenIds = this.getAllChildrenIds(menu)
      if (allChildrenIds.length === 0) {
        // 如果没有子级，不会有不确定状态
        return false
      }
      
      const checkedChildrenCount = allChildrenIds.filter(id => this.checkedMenuIds.includes(id)).length
      
      // 如果有部分子级选中，但不是全部选中，则为不确定状态
      return checkedChildrenCount > 0 && checkedChildrenCount < allChildrenIds.length
    },
    
    // 获取孙级权限选中的ID列表
    getGrandchildrenCheckedIds(menu) {
      if (!menu.children) return []
      let ids = []
      menu.children.forEach(child => {
        if (this.checkedMenuIds.includes(child.id)) {
          ids.push(child.id)
        }
      })
      return ids
    },
    
    // 处理父级权限变化
    handleParentChange(menu, checked) {
      const allChildrenIds = this.getAllChildrenIds(menu)
      
      if (checked) {
        // 选中父级时，选中所有子级和孙级
        allChildrenIds.forEach(id => {
          if (!this.checkedMenuIds.includes(id)) {
            this.checkedMenuIds.push(id)
          }
        })
        // 也要选中父级自己
        if (!this.checkedMenuIds.includes(menu.id)) {
          this.checkedMenuIds.push(menu.id)
        }
        // 确保选中父级时，其所有父级都被选中（如果还有更上级的父级）
        this.ensureParentsSelected(menu.id)
      } else {
        // 取消选中父级时，取消选中所有子级和孙级，以及父级自己
        this.checkedMenuIds = this.checkedMenuIds.filter(id => 
          !allChildrenIds.includes(id) && id !== menu.id
        )
        // 检查是否还有其他原因需要保持上级父级选中
        this.checkAndUpdateAncestors(menu.id)
      }
    },
    
    // 检查并更新祖先级菜单状态（取消选中时）
    checkAndUpdateAncestors(menuId) {
      const ancestors = this.findAllParents(menuId)
      
      // 从最近的父级开始检查
      ancestors.forEach(ancestorId => {
        // 检查该祖先级是否还有其他被选中的子级
        const hasOtherSelectedChildren = this.hasSelectedChildren(ancestorId)
        
        if (!hasOtherSelectedChildren) {
          // 如果没有其他选中的子级，取消选中该祖先级
          this.checkedMenuIds = this.checkedMenuIds.filter(id => id !== ancestorId)
        }
      })
    },
    
    // 检查菜单是否还有被选中的子级
    hasSelectedChildren(menuId) {
      for (const parent of this.permissionData) {
        if (parent.id === menuId) {
          // 检查一级菜单的子级
          const childrenIds = this.getAllChildrenIds(parent)
          return childrenIds.some(id => this.checkedMenuIds.includes(id))
        }
        
        // 检查二级菜单的子级
        if (parent.children) {
          for (const child of parent.children) {
            if (child.id === menuId && child.children) {
              return child.children.some(grandchild => this.checkedMenuIds.includes(grandchild.id))
            }
          }
        }
      }
      return false
    },
    
    // 获取子级权限不确定状态
    getChildIndeterminateState(childMenu) {
      // 如果子级没有孙级菜单，不会有不确定状态
      if (!childMenu.children || childMenu.children.length === 0) {
        return false
      }
      
      const allGrandchildrenIds = childMenu.children.map(gc => gc.id)
      const checkedGrandchildrenCount = allGrandchildrenIds.filter(id => this.checkedMenuIds.includes(id)).length
      
      // 如果有部分孙级选中，但不是全部选中，则为不确定状态
      return checkedGrandchildrenCount > 0 && checkedGrandchildrenCount < allGrandchildrenIds.length
    },
    
    // 获取子级权限选中状态
    getChildCheckState(childMenu) {
      // 如果子级没有孙级菜单，直接看子级本身是否选中
      if (!childMenu.children || childMenu.children.length === 0) {
        return this.checkedMenuIds.includes(childMenu.id)
      }
      
      const allGrandchildrenIds = childMenu.children.map(gc => gc.id)
      const checkedGrandchildrenCount = allGrandchildrenIds.filter(id => this.checkedMenuIds.includes(id)).length
      
      // 如果所有孙级都选中，则子级选中
      return checkedGrandchildrenCount === allGrandchildrenIds.length
    },
    
    // 处理子级权限变化
    handleChildChange(childMenu, checked) {
      if (!childMenu.children || childMenu.children.length === 0) {
        // 如果子级没有孙级，直接处理子级本身
        if (checked) {
          if (!this.checkedMenuIds.includes(childMenu.id)) {
            this.checkedMenuIds.push(childMenu.id)
          }
          // 确保选中子级时，其所有父级都被选中
          this.ensureParentsSelected(childMenu.id)
        } else {
          this.checkedMenuIds = this.checkedMenuIds.filter(id => id !== childMenu.id)
          // 检查并更新父级菜单状态
          this.updateParentCheckState(childMenu)
        }
        return
      }
      
      // 如果子级有孙级菜单
      const allGrandchildrenIds = childMenu.children.map(gc => gc.id)
      
      if (checked) {
        // 选中子级时，选中所有孙级
        allGrandchildrenIds.forEach(id => {
          if (!this.checkedMenuIds.includes(id)) {
            this.checkedMenuIds.push(id)
          }
        })
        // 也要选中子级自己
        if (!this.checkedMenuIds.includes(childMenu.id)) {
          this.checkedMenuIds.push(childMenu.id)
        }
        // 确保选中子级时，其所有父级都被选中
        this.ensureParentsSelected(childMenu.id)
      } else {
        // 取消选中子级时，取消选中所有孙级
        this.checkedMenuIds = this.checkedMenuIds.filter(id => 
          !allGrandchildrenIds.includes(id) && id !== childMenu.id
        )
        // 检查并更新父级菜单状态
        this.updateParentCheckState(childMenu)
      }
    },
    
    // 处理孙级权限变化
    handleGrandchildrenChange(childMenu, checkedIds) {
      if (!childMenu.children) return
      
      // 先移除当前子菜单所有孙级的选中状态
      const grandchildrenIds = childMenu.children.map(gc => gc.id)
      this.checkedMenuIds = this.checkedMenuIds.filter(id => !grandchildrenIds.includes(id))
      
      // 添加新选中的孙级
      checkedIds.forEach(id => {
        if (!this.checkedMenuIds.includes(id)) {
          this.checkedMenuIds.push(id)
        }
        // 确保选中孙级时，其所有父级都被选中
        this.ensureParentsSelected(id)
      })
      
      // 检查并更新父级菜单状态
      this.updateParentCheckState(childMenu)
    },
    
    // 确保选中项的所有父级都被选中
    ensureParentsSelected(menuId) {
      // 找到该菜单的所有父级
      const parents = this.findAllParents(menuId)
      
      // 确保所有父级都被选中
      parents.forEach(parentId => {
        if (!this.checkedMenuIds.includes(parentId)) {
          this.checkedMenuIds.push(parentId)
        }
      })
    },
    
    // 查找菜单的所有父级（从直接父级到顶级父级）
    findAllParents(menuId) {
      const parents = []
      
      // 遍历所有一级菜单
      for (const parent of this.permissionData) {
        // 检查是否是一级菜单的直接子级
        if (parent.children) {
          for (const child of parent.children) {
            if (child.id === menuId) {
              // 找到直接父级，添加到父级列表
              parents.push(parent.id)
              return parents
            }
            
            // 检查是否是二级菜单的子级（三级菜单）
            if (child.children) {
              for (const grandchild of child.children) {
                if (grandchild.id === menuId) {
                  // 找到三级菜单，添加其二级父级和一级父级
                  parents.push(child.id) // 二级父级
                  parents.push(parent.id) // 一级父级
                  return parents
                }
              }
            }
          }
        }
      }
      
      return parents
    },
    
    // 更新父级菜单选中状态
    updateParentCheckState(childMenu) {
      // 找到父级菜单
      const parentMenu = this.findParentMenu(childMenu.id)
      if (!parentMenu) return
      
      // 获取该父级下所有子级菜单ID
      const allChildrenIds = this.getAllChildrenIds(parentMenu)
      const checkedChildrenCount = allChildrenIds.filter(id => this.checkedMenuIds.includes(id)).length
      
      if (checkedChildrenCount > 0) {
        // 如果有子级被选中，确保父级也被选中
        if (!this.checkedMenuIds.includes(parentMenu.id)) {
          this.checkedMenuIds.push(parentMenu.id)
        }
      } else {
        // 如果没有子级被选中，父级应该取消选中
        this.checkedMenuIds = this.checkedMenuIds.filter(id => id !== parentMenu.id)
      }
    },
    
    // 查找直接父级菜单
    findDirectParentMenu(childId) {
      for (const parent of this.permissionData) {
        if (parent.children) {
          for (const child of parent.children) {
            if (child.id === childId) {
              return parent
            }
            // 检查孙级，返回子级菜单作为孙级的直接父级
            if (child.children) {
              for (const grandchild of child.children) {
                if (grandchild.id === childId) {
                  return child
                }
              }
            }
          }
        }
      }
      return null
    },
    
    // 查找父级菜单（只返回一级菜单）
    findParentMenu(childId) {
      for (const parent of this.permissionData) {
        if (parent.children) {
          for (const child of parent.children) {
            if (child.id === childId) {
              return parent
            }
            // 检查孙级，对于孙级也返回一级父级菜单
            if (child.children) {
              for (const grandchild of child.children) {
                if (grandchild.id === childId) {
                  return parent
                }
              }
            }
          }
        }
      }
      return null
    },
    
    // 处理删除
    handleDelete(row) {
      // 检查是否为超级管理员角色，禁止删除
      if (row.roleCode === 'admin') {
        this.$message({
          message: '超级管理员角色不允许删除',
          type: 'warning'
        })
        return
      }
      
      this.$confirm('确认删除该角色?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteRole(row.id).then(response => {
        this.$message({
          type: 'success',
          message: '删除成功!'
        })
        this.getList()
        }).catch(error => {
          console.error('删除角色失败:', error)
          this.$message({
            message: '删除角色失败',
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
        roleCode: '',
        roleName: '',
        description: '',
        status: 1
      }
    },
    
    // 创建数据
    createData() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          createRole(this.temp).then(response => {
          this.$message({
            type: 'success',
            message: '创建成功!'
          })
          this.dialogVisible = false
          this.getList()
          }).catch(error => {
            console.error('创建角色失败:', error)
            this.$message({
              message: error.message || '创建角色失败',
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
          updateRole(this.temp).then(response => {
          this.$message({
            type: 'success',
            message: '更新成功!'
          })
          this.dialogVisible = false
          this.getList()
          }).catch(error => {
            console.error('更新角色失败:', error)
            this.$message({
              message: error.message || '更新角色失败',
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

.permission-container {
  max-height: 400px;
  overflow-y: auto;
}

.permission-group {
  margin-bottom: 20px;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  padding: 15px;
}

.parent-permission {
  font-weight: bold;
  margin-bottom: 10px;
  padding-bottom: 8px;
  border-bottom: 1px solid #f0f0f0;
}

.children-permissions {
  margin-left: 20px;
}

.child-permission {
  margin-bottom: 8px;
  display: flex;
  flex-direction: column;
}

.grandchildren-permissions {
  margin-left: 20px;
  margin-top: 8px;
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.grandchild-permission {
  min-width: 120px;
}
</style> 