<template>
  <div class="app-container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span>菜单管理</span>
        <el-button 
          style="float: right; padding: 3px 0" 
          type="text" 
          @click="handleAddTopMenu"
          v-permission="['sys:menu:save']"
        >新增菜单</el-button>
      </div>
      
      <!-- 添加查询框 -->
      <div class="filter-container">
        <el-input
          v-model="searchQuery"
          placeholder="请输入菜单名称"
          style="width: 200px;"
          class="filter-item"
          @keyup.enter.native="handleFilter"
          clearable
        />
        <el-button class="filter-item" type="primary" icon="el-icon-search" @click="handleFilter">
          查询
        </el-button>
        <el-button class="filter-item" type="info" icon="el-icon-refresh" @click="resetFilter">
          重置
        </el-button>
      </div>
      
      <el-table
        v-loading="listLoading"
        :data="filteredTableData"
        element-loading-text="加载中..."
        row-key="id"
        border
        :default-expand-all="false"
        :tree-props="{children: 'children', hasChildren: 'hasChildren'}"
        :row-class-name="tableRowClassName"
      >
        <el-table-column align="center" label="菜单名称" width="180">
          <template slot-scope="scope">
            <i v-if="scope.row.icon" :class="scope.row.icon" style="font-size: 18px; margin-right: 5px;"></i>
            {{ scope.row.title || scope.row.name }}
          </template>
        </el-table-column>
  
        
        <el-table-column align="center" label="类型" width="100">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.type === 0" type="success">目录</el-tag>
            <el-tag v-else-if="scope.row.type === 1" type="primary">菜单</el-tag>
            <el-tag v-else-if="scope.row.type === 2" type="warning">按钮</el-tag>
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="路由路径" width="180">
          <template slot-scope="scope">
            {{ scope.row.url }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="权限标识" width="180">
          <template slot-scope="scope">
            {{ scope.row.perms }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="排序" width="80">
          <template slot-scope="scope">
            {{ scope.row.orderNum }}
          </template>
        </el-table-column>
        
        <el-table-column align="center" label="操作">
          <template slot-scope="scope">
            <el-button 
              v-if="scope.row.type !== 2" 
              type="primary" 
              size="small" 
              @click="handleAdd(scope.row)"
              v-permission="['sys:menu:save']"
            >添加子菜单</el-button>
            <el-button 
              type="success" 
              size="small" 
              @click="handleEdit(scope.row)"
              v-permission="['sys:menu:update']"
            >编辑</el-button>
            <el-button 
              type="danger" 
              size="small" 
              @click="handleDelete(scope.row)"
              v-permission="['sys:menu:delete']"
            >删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </el-card>
    
    <!-- 添加或编辑对话框 -->
    <el-dialog :title="dialogTitle" :visible.sync="dialogVisible" width="40%">
      <el-form ref="dataForm" :model="temp" label-position="left" label-width="100px">
        <el-form-item label="上级菜单" v-if="!isAddTopMenu">
          <el-input v-model="parentMenuName" disabled placeholder="自动确定上级菜单" />
        </el-form-item>
        
        <el-form-item label="菜单类型" prop="type">
          <el-tag v-if="temp.type === 0" type="success">目录</el-tag>
          <el-tag v-else-if="temp.type === 1" type="primary">菜单</el-tag>
          <el-tag v-else-if="temp.type === 2" type="warning">按钮</el-tag>
        </el-form-item>
        
        <el-form-item label="菜单名称title" prop="title">
          <el-input v-model="temp.title" placeholder="请输入菜单名称" />
        </el-form-item>
        
        <el-form-item label="path" prop="path" v-if="temp.type !== 2">
          <el-input v-model="temp.path" placeholder="组件路径，将自动生成name和url" />
        </el-form-item>
        
        <el-form-item label="name" prop="name" v-if="temp.type !== 2">
          <div class="name-input-group">
            <el-input v-model="temp.name" placeholder="路由名称，自动生成但可修改" />
            <el-button 
              type="primary" 
              icon="el-icon-document-copy" 
              @click="copyToClipboard(temp.name)"
              :disabled="!temp.name"
              title="复制到剪贴板"
            ></el-button>
          </div>
        </el-form-item>
        
        <el-form-item label="url" prop="url" v-if="temp.type !== 2">
          <el-input v-model="temp.url" placeholder="路由路径，自动生成但可修改" />
        </el-form-item>
        
        <el-form-item label="图标" prop="icon" v-if="temp.type !== 2">
          <icon-select v-model="temp.icon"></icon-select>
        </el-form-item>        
        <el-form-item label="权限标识" prop="perms" v-if="temp.type === 2">
          <el-input v-model="temp.perms" placeholder="请输入权限标识" />
        </el-form-item>
        
        <el-form-item label="路由配置" v-if="temp.type === 1">
          <el-checkbox v-model="temp.noCache">不缓存</el-checkbox>
          <el-checkbox v-model="temp.affix">固定标签</el-checkbox>
        </el-form-item>
        
        <el-form-item label="排序" prop="orderNum">
          <el-input-number v-model="temp.orderNum" :min="0" :max="999" />
        </el-form-item>
      </el-form>
      <div slot="footer" class="dialog-footer">
        <el-button @click="dialogVisible = false">取消</el-button>
        <el-button type="primary" @click="dialogStatus === 'create' ? createData() : updateData()">确认</el-button>
      </div>
    </el-dialog>
  </div>
</template>

<script>
import { getMenuTree, addMenu, updateMenu, deleteMenu } from '@/api/menu'
import IconSelect from '@/components/IconSelect'

export default {
  name: 'MenuManagement',
  components: {
    IconSelect
  },
  data() {
    return {
      tableData: [], // 菜单表格数据
      searchQuery: '', // 搜索关键词
      listLoading: true, // 加载状态
      dialogVisible: false, // 对话框可见性
      dialogStatus: '', // 对话框状态：create 或 update
      dialogTitle: '', // 对话框标题
      temp: { // 临时数据
        id: undefined,
        parentId: null,
        name: '',
        title: '',
        url: '',
        path: '',
        perms: '',
        type: 1,
        icon: '',
        orderNum: 999,
        noCache: false,
        affix: false
      },
      menuOptions: [], // 菜单选项（用于选择上级菜单）
      isAddTopMenu: false, // 是否在添加一级目录菜单
      isParentDirectory: false, // 父菜单是否为目录类型
      parentPath: '', // 父级URL路径
      parentName: '', // 父级路径名称
      parentMenuName: '' // 父级菜单显示名称
    }
  },
  computed: {
    // 表格数据
    filteredTableData() {
      return this.tableData
    }
  },
  watch: {
    'temp.type': function(newVal) {
      // 当菜单类型变化时，重置相关字段
      if (newVal === 2) { // 按钮类型
        this.temp.url = ''
        this.temp.path = ''
        this.temp.noCache = false
        this.temp.affix = false
      } else if (newVal === 0) { // 目录类型
        this.temp.perms = ''
        // 不重置path和URL，因为目录类型也需要这些字段
      } else if (newVal === 1) { // 菜单类型
        this.temp.perms = ''
      }
    },
    'temp.path': function(newVal) {
      // 当path变化时，自动生成name和url
      if (newVal && this.temp.type !== 2) {
        this.generateUrl();
      }
    }
  },
  created() {
    this.getList()
  },
  methods: {
    // 获取菜单列表
    getList() {
      this.listLoading = true
      
      // 构建查询参数
      const params = {}
      if (this.searchQuery) {
        params.title = this.searchQuery
      }
      
      getMenuTree(params).then(response => {
        const { data } = response
        this.tableData = data || []
        
        // 构建菜单选项
        this.buildMenuOptions()
        
        this.listLoading = false
      }).catch(error => {
        console.error('获取菜单树失败:', error)
        this.listLoading = false
        this.$message({
          message: '获取菜单数据失败',
          type: 'error'
        })
      })
    },
    
    // 构建菜单选项
    buildMenuOptions() {
      // 深拷贝，避免修改原数据
      this.menuOptions = JSON.parse(JSON.stringify(this.tableData))
      
      // 为每个菜单项添加displayName字段
      this.addDisplayName(this.menuOptions)
      
      // 过滤掉按钮类型的菜单
      this.filterButtonMenus(this.menuOptions)
      
      // 添加一个根节点选项
      this.menuOptions.unshift({
        id: 0,
        name: '根菜单',
        title: '根菜单',
        displayName: '根菜单'
      })
    },
    
    // 为每个菜单项添加displayName字段
    addDisplayName(menus) {
      if (!menus || !menus.length) return
      
      for (let i = 0; i < menus.length; i++) {
        const menu = menus[i]
        // 使用title字段，如果为空则使用name字段
        menu.displayName = menu.title || menu.name
        
        // 递归处理子菜单
        if (menu.children && menu.children.length) {
          this.addDisplayName(menu.children)
        }
      }
    },
    
    // 递归过滤按钮类型的菜单
    filterButtonMenus(menus) {
      if (!menus || !menus.length) return
      
      for (let i = 0; i < menus.length; i++) {
        const menu = menus[i]
        
        // 如果有子菜单，递归处理
        if (menu.children && menu.children.length) {
          // 过滤掉子菜单中的按钮类型
          menu.children = menu.children.filter(child => child.type !== 2)
          // 递归处理剩余子菜单
          this.filterButtonMenus(menu.children)
        }
      }
    },
    
    // 为表格行添加自定义类名
    tableRowClassName({ row }) {
      if (row.type === 0) {
        return 'directory-row'
      }
      return ''
    },
    
    // 处理添加
    handleAdd(row) {
      this.resetTemp()
      this.dialogStatus = 'create'
      
      // 检查是否为按钮类型，如果是则不允许添加子菜单
      if (row.type === 2) {
        this.$message({
          message: '按钮类型的菜单不能添加子菜单',
          type: 'warning'
        })
        return
      }
      
      this.temp.parentId = row.id
      this.dialogTitle = '添加子菜单'
      
      // 设置父菜单信息
      this.parentMenuName = row.title || row.name
      this.parentPath = row.url || ''
      this.parentName = row.name || ''
      
      // 根据父菜单类型确定子菜单类型
      if (row.type === 0) {
        // 目录下只能添加菜单
        this.temp.type = 1
        this.isParentDirectory = true
      } else {
        // 菜单下只能添加按钮
        this.temp.type = 2
        this.isParentDirectory = false
      }
      
      // 设置为非顶级菜单添加模式
      this.isAddTopMenu = false
      
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    
    // 处理添加一级目录菜单
    handleAddTopMenu() {
      this.resetTemp()
      this.dialogStatus = 'create'
      this.dialogTitle = '添加一级目录菜单'
      
      // 设置为目录类型，顶级菜单只能是目录
      this.temp.type = 0
      // 设置父ID为根菜单
      this.temp.parentId = 0
      
      // 清空父级相关信息
      this.parentPath = ''
      this.parentName = ''
      this.parentMenuName = ''
      
      this.isAddTopMenu = true
      this.isParentDirectory = false
      
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    
    // 处理编辑
    handleEdit(row) {
      this.temp = Object.assign({}, row) // 复制对象，避免直接修改
      
      // 如果title为空，使用name字段
      if (!this.temp.title) {
        this.temp.title = this.temp.name
      }
      
      this.dialogStatus = 'update'
      this.dialogTitle = '编辑菜单'
      
      // 获取父级菜单信息
      if (this.temp.parentId && this.temp.parentId !== 0) {
        const parentMenu = this.findMenuById(this.temp.parentId)
        if (parentMenu) {
          this.parentMenuName = parentMenu.title || parentMenu.name
          this.parentPath = parentMenu.url || ''
          this.parentName = parentMenu.name || ''
        } else {
          this.parentMenuName = '根菜单'
          this.parentPath = ''
          this.parentName = ''
        }
      } else {
        this.parentMenuName = '根菜单'
        this.parentPath = ''
        this.parentName = ''
      }
      
      // 编辑模式下不能修改菜单类型
      this.isAddTopMenu = false
      this.isParentDirectory = false
      
      this.dialogVisible = true
      this.$nextTick(() => {
        this.$refs['dataForm'].clearValidate()
      })
    },
    
    // 根据ID查找菜单
    findMenuById(id) {
      // 递归查找菜单
      const find = (menus) => {
        for (let i = 0; i < menus.length; i++) {
          const menu = menus[i]
          if (menu.id === id) {
            return menu
          }
          if (menu.children && menu.children.length) {
            const found = find(menu.children)
            if (found) return found
          }
        }
        return null
      }
      
      return find(this.tableData)
    },
    
    // 处理删除
    handleDelete(row) {
      this.$confirm('确认删除该菜单及其子菜单?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteMenu(row.id).then(response => {
          this.$message({
            type: 'success',
            message: '删除成功!'
          })
          this.getList()
        }).catch(error => {
          console.error('删除菜单失败:', error)
          this.$message({
            message: '删除菜单失败',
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
        parentId: null,
        name: '',
        title: '',
        url: '',
        path: '',
        perms: '',
        type: 1,
        icon: '',
        orderNum: 999,
        noCache: false,
        affix: false
      }
      
      // 重置父级相关信息
      this.parentPath = ''
      this.parentName = ''
      this.parentMenuName = ''
    },
    
    // 创建数据
    createData() {
      this.$refs['dataForm'].validate((valid) => {
        if (valid) {
          // 如果title为空，使用name字段
          if (!this.temp.title) {
            this.temp.title = this.temp.name
          }
          
          addMenu(this.temp).then(response => {
            this.$message({
              type: 'success',
              message: '创建成功!'
            })
            this.dialogVisible = false
            this.getList()
          }).catch(error => {
            console.error('添加菜单失败:', error)
            this.$message({
              message: '添加菜单失败',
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
          // 如果title为空，使用name字段
          if (!this.temp.title) {
            this.temp.title = this.temp.name
          }
          
          // 创建一个新对象，不包含children字段
          const updateData = { ...this.temp }
          delete updateData.children
          
          updateMenu(updateData).then(response => {
            this.$message({
              type: 'success',
              message: '更新成功!'
            })
            this.dialogVisible = false
            this.getList()
          }).catch(error => {
            console.error('更新菜单失败:', error)
            this.$message({
              message: '更新菜单失败',
              type: 'error'
            })
          })
        }
      })
    },
    
    // 生成URL
    generateUrl() {
      if (this.temp.path && this.temp.type !== 2) {
        // 从组件路径生成名称
        const pathParts = this.temp.path.split('/')
        let lastPart = pathParts[pathParts.length - 1]
        
        // 如果路径以index结尾，使用上一级路径名
        if (lastPart === 'index') {
          lastPart = pathParts.length > 1 ? pathParts[pathParts.length - 2] : 'index'
        }
        
        // 移除文件扩展名
        lastPart = lastPart.replace(/\.\w+$/, '')
        
        // 生成URL和name
        if (this.parentPath) {
          // 如果有父级，则拼接
          this.temp.url = this.parentPath + '/' + lastPart
          this.temp.name = this.parentName + ' ' + lastPart
        } else {
          // 没有父级，path=name，url=/path
          this.temp.url = '/' + lastPart
          this.temp.name = lastPart
        }
      }
    },
    
    // 复制文本到剪贴板
    copyToClipboard(text) {
      if (!text) return
      
      const textarea = document.createElement('textarea')
      textarea.value = text
      textarea.style.position = 'fixed' // 防止滚动到底部
      document.body.appendChild(textarea)
      textarea.select()
      
      try {
        const successful = document.execCommand('copy')
        if (successful) {
          this.$message({
            message: '复制成功',
            type: 'success',
            duration: 1500
          })
        } else {
          this.$message({
            message: '复制失败，请手动复制',
            type: 'warning'
          })
        }
      } catch (err) {
        this.$message({
          message: '复制失败，请手动复制',
          type: 'warning'
        })
      }
      
      document.body.removeChild(textarea)
    },
    
    // 处理查询
    handleFilter() {
      this.getList()
    },
    
    // 重置查询
    resetFilter() {
      this.searchQuery = ''
      this.getList()
    },
  }
}
</script>

<style>
/* 目录类型的行第一列左对齐 */
.el-table .directory-row .el-table_1_column_1 .cell {
  text-align: left !important;
}

/* name输入框组样式 */
.name-input-group {
  display: flex;
  align-items: center;
}

.name-input-group .el-input {
  margin-right: 5px;
  flex: 1;
}
</style>

<style scoped>
.pagination-container {
  margin-top: 20px;
}

.filter-container {
  padding-bottom: 10px;
  display: flex;
  align-items: center;
}

.filter-item {
  margin-right: 10px;
}
</style> 