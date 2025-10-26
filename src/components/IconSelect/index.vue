<template>
  <div class="icon-select-container">
    <div class="icon-select">
      <el-input v-model="currentIcon" placeholder="请输入图标" class="icon-input" @input="handleInput">
        <i :class="currentIcon" slot="prefix" v-if="currentIcon"></i>
      </el-input>
      <el-button type="primary" icon="el-icon-picture-outline" @click="openIconDialog">选择图标</el-button>
    </div>

    <!-- 图标选择器弹窗 -->
    <el-dialog title="选择图标" :visible.sync="iconDialogVisible" width="70%" append-to-body>
      <div class="icon-search">
        <el-input 
          v-model="iconSearchText" 
          placeholder="搜索图标" 
          prefix-icon="el-icon-search"
          clearable
        ></el-input>
      </div>
      <div class="icon-container">
        <el-tabs v-model="activeIconTab">
          <el-tab-pane label="常用导航图标" name="navigation">
            <div class="icon-list">
              <div 
                v-for="icon in filteredNavigationIcons" 
                :key="icon" 
                class="icon-item"
                @click="selectIcon(icon)"
              >
                <i :class="icon"></i>
                <span class="icon-name">{{ icon }}</span>
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="常用功能图标" name="function">
            <div class="icon-list">
              <div 
                v-for="icon in filteredFunctionIcons" 
                :key="icon" 
                class="icon-item"
                @click="selectIcon(icon)"
              >
                <i :class="icon"></i>
                <span class="icon-name">{{ icon }}</span>
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="常用数据图标" name="data">
            <div class="icon-list">
              <div 
                v-for="icon in filteredDataIcons" 
                :key="icon" 
                class="icon-item"
                @click="selectIcon(icon)"
              >
                <i :class="icon"></i>
                <span class="icon-name">{{ icon }}</span>
              </div>
            </div>
          </el-tab-pane>
          <el-tab-pane label="全部图标" name="all">
            <div class="icon-list">
              <div 
                v-for="icon in filteredAllIcons" 
                :key="icon" 
                class="icon-item"
                @click="selectIcon(icon)"
              >
                <i :class="icon"></i>
                <span class="icon-name">{{ icon }}</span>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>
    </el-dialog>
  </div>
</template>

<script>
export default {
  name: 'IconSelect',
  props: {
    value: {
      type: String,
      default: ''
    }
  },
  data() {
    return {
      currentIcon: this.value,
      iconDialogVisible: false,
      iconSearchText: '',
      activeIconTab: 'navigation',
      
      // 常用导航图标
      navigationIcons: [
        'el-icon-s-home', 'el-icon-menu', 'el-icon-s-custom', 'el-icon-user',
        'el-icon-s-tools', 'el-icon-setting', 'el-icon-s-operation', 'el-icon-s-management',
        'el-icon-s-platform', 'el-icon-s-fold', 'el-icon-s-unfold', 'el-icon-s-promotion',
        'el-icon-s-marketing', 'el-icon-s-flag', 'el-icon-s-comment', 'el-icon-s-grid',
        'el-icon-document', 'el-icon-folder', 'el-icon-folder-opened', 'el-icon-back',
        'el-icon-right', 'el-icon-arrow-left', 'el-icon-arrow-right', 'el-icon-arrow-down',
        'el-icon-arrow-up', 'el-icon-d-arrow-left', 'el-icon-d-arrow-right'
      ],
      
      // 常用功能图标
      functionIcons: [
        'el-icon-plus', 'el-icon-minus', 'el-icon-check', 'el-icon-close',
        'el-icon-edit', 'el-icon-edit-outline', 'el-icon-delete', 'el-icon-search',
        'el-icon-refresh', 'el-icon-upload', 'el-icon-download', 'el-icon-view',
        'el-icon-finished', 'el-icon-success', 'el-icon-error', 'el-icon-warning',
        'el-icon-question', 'el-icon-info', 'el-icon-remove', 'el-icon-circle-plus',
        'el-icon-share', 'el-icon-star-on', 'el-icon-star-off', 'el-icon-link',
        'el-icon-message', 'el-icon-bell', 'el-icon-printer', 'el-icon-paperclip'
      ],
      
      // 常用数据图标
      dataIcons: [
        'el-icon-s-data', 'el-icon-s-order', 'el-icon-s-goods', 'el-icon-s-shop',
        'el-icon-s-finance', 'el-icon-s-claim', 'el-icon-s-cooperation', 'el-icon-s-ticket',
        'el-icon-s-release', 'el-icon-s-open', 'el-icon-s-check', 'el-icon-s-help',
        'el-icon-pie-chart', 'el-icon-data-analysis', 'el-icon-data-line', 'el-icon-data-board',
        'el-icon-reading', 'el-icon-collection', 'el-icon-files', 'el-icon-document-copy',
        'el-icon-notebook-1', 'el-icon-notebook-2', 'el-icon-tickets', 'el-icon-coin',
        'el-icon-wallet', 'el-icon-bank-card', 'el-icon-money', 'el-icon-discount'
      ],
      
      // 所有图标
      allIcons: [
        'el-icon-platform-eleme', 'el-icon-eleme', 'el-icon-delete-solid', 'el-icon-delete',
        'el-icon-s-tools', 'el-icon-setting', 'el-icon-user-solid', 'el-icon-user',
        'el-icon-phone', 'el-icon-phone-outline', 'el-icon-more', 'el-icon-more-outline',
        'el-icon-star-on', 'el-icon-star-off', 'el-icon-s-goods', 'el-icon-goods',
        'el-icon-warning', 'el-icon-warning-outline', 'el-icon-question', 'el-icon-info',
        'el-icon-remove', 'el-icon-circle-plus', 'el-icon-success', 'el-icon-error',
        'el-icon-zoom-in', 'el-icon-zoom-out', 'el-icon-remove-outline', 'el-icon-circle-plus-outline',
        'el-icon-circle-check', 'el-icon-circle-close', 'el-icon-s-help', 'el-icon-help',
        'el-icon-minus', 'el-icon-plus', 'el-icon-check', 'el-icon-close',
        'el-icon-picture', 'el-icon-picture-outline', 'el-icon-picture-outline-round', 'el-icon-upload',
        'el-icon-upload2', 'el-icon-download', 'el-icon-camera-solid', 'el-icon-camera',
        'el-icon-video-camera-solid', 'el-icon-video-camera', 'el-icon-message-solid', 'el-icon-bell',
        'el-icon-s-cooperation', 'el-icon-s-order', 'el-icon-s-platform', 'el-icon-s-fold',
        'el-icon-s-unfold', 'el-icon-s-operation', 'el-icon-s-promotion', 'el-icon-s-home',
        'el-icon-s-release', 'el-icon-s-ticket', 'el-icon-s-management', 'el-icon-s-open',
        'el-icon-s-shop', 'el-icon-s-marketing', 'el-icon-s-flag', 'el-icon-s-comment',
        'el-icon-s-finance', 'el-icon-s-claim', 'el-icon-s-custom', 'el-icon-s-opportunity',
        'el-icon-s-data', 'el-icon-s-check', 'el-icon-s-grid', 'el-icon-menu',
        'el-icon-share', 'el-icon-d-caret', 'el-icon-caret-left', 'el-icon-caret-right',
        'el-icon-caret-bottom', 'el-icon-caret-top', 'el-icon-bottom-left', 'el-icon-bottom-right',
        'el-icon-back', 'el-icon-right', 'el-icon-bottom', 'el-icon-top',
        'el-icon-top-left', 'el-icon-top-right', 'el-icon-arrow-left', 'el-icon-arrow-right',
        'el-icon-arrow-down', 'el-icon-arrow-up', 'el-icon-d-arrow-left', 'el-icon-d-arrow-right',
        'el-icon-video-pause', 'el-icon-video-play', 'el-icon-refresh', 'el-icon-refresh-right',
        'el-icon-refresh-left', 'el-icon-finished', 'el-icon-sort', 'el-icon-sort-up',
        'el-icon-sort-down', 'el-icon-rank', 'el-icon-loading', 'el-icon-view',
        'el-icon-c-scale-to-original', 'el-icon-date', 'el-icon-edit', 'el-icon-edit-outline',
        'el-icon-folder', 'el-icon-folder-opened', 'el-icon-folder-add', 'el-icon-folder-remove',
        'el-icon-folder-delete', 'el-icon-folder-checked', 'el-icon-tickets', 'el-icon-document-remove',
        'el-icon-document-delete', 'el-icon-document-copy', 'el-icon-document-checked', 'el-icon-document',
        'el-icon-document-add', 'el-icon-printer', 'el-icon-paperclip', 'el-icon-takeaway-box',
        'el-icon-search', 'el-icon-monitor', 'el-icon-attract', 'el-icon-mobile',
        'el-icon-scissors', 'el-icon-umbrella', 'el-icon-headset', 'el-icon-brush',
        'el-icon-mouse', 'el-icon-coordinate', 'el-icon-magic-stick', 'el-icon-reading',
        'el-icon-data-line', 'el-icon-data-board', 'el-icon-pie-chart', 'el-icon-data-analysis',
        'el-icon-collection-tag', 'el-icon-film', 'el-icon-suitcase', 'el-icon-suitcase-1',
        'el-icon-receiving', 'el-icon-collection', 'el-icon-files', 'el-icon-notebook-1',
        'el-icon-notebook-2', 'el-icon-toilet-paper', 'el-icon-office-building', 'el-icon-school',
        'el-icon-table-lamp', 'el-icon-house', 'el-icon-no-smoking', 'el-icon-smoking',
        'el-icon-shopping-cart-full', 'el-icon-shopping-cart-1', 'el-icon-shopping-cart-2', 'el-icon-shopping-bag-1',
        'el-icon-shopping-bag-2', 'el-icon-sold-out', 'el-icon-sell', 'el-icon-present',
        'el-icon-box', 'el-icon-bank-card', 'el-icon-money', 'el-icon-coin',
        'el-icon-wallet', 'el-icon-discount', 'el-icon-price-tag', 'el-icon-news',
        'el-icon-guide', 'el-icon-male', 'el-icon-female', 'el-icon-thumb',
        'el-icon-cpu', 'el-icon-link', 'el-icon-connection', 'el-icon-open',
        'el-icon-turn-off', 'el-icon-set-up', 'el-icon-chat-round', 'el-icon-chat-line-round',
        'el-icon-chat-square', 'el-icon-chat-dot-round', 'el-icon-chat-dot-square', 'el-icon-chat-line-square',
        'el-icon-message', 'el-icon-postcard', 'el-icon-position', 'el-icon-turn-off-microphone',
        'el-icon-microphone', 'el-icon-close-notification', 'el-icon-bangzhu', 'el-icon-time',
        'el-icon-odometer', 'el-icon-crop', 'el-icon-aim', 'el-icon-switch-button',
        'el-icon-full-screen', 'el-icon-copy-document', 'el-icon-mic', 'el-icon-stopwatch'
      ]
    }
  },
  computed: {
    // 过滤后的导航图标
    filteredNavigationIcons() {
      if (!this.iconSearchText) return this.navigationIcons
      return this.navigationIcons.filter(icon => 
        icon.toLowerCase().includes(this.iconSearchText.toLowerCase())
      )
    },
    
    // 过滤后的功能图标
    filteredFunctionIcons() {
      if (!this.iconSearchText) return this.functionIcons
      return this.functionIcons.filter(icon => 
        icon.toLowerCase().includes(this.iconSearchText.toLowerCase())
      )
    },
    
    // 过滤后的数据图标
    filteredDataIcons() {
      if (!this.iconSearchText) return this.dataIcons
      return this.dataIcons.filter(icon => 
        icon.toLowerCase().includes(this.iconSearchText.toLowerCase())
      )
    },
    
    // 过滤后的所有图标
    filteredAllIcons() {
      if (!this.iconSearchText) return this.allIcons
      return this.allIcons.filter(icon => 
        icon.toLowerCase().includes(this.iconSearchText.toLowerCase())
      )
    }
  },
  watch: {
    value(val) {
      this.currentIcon = val
    }
  },
  methods: {
    // 处理输入变化
    handleInput(val) {
      this.$emit('input', val)
    },
    
    // 打开图标选择对话框
    openIconDialog() {
      this.iconDialogVisible = true
      this.iconSearchText = ''
    },
    
    // 选择图标
    selectIcon(icon) {
      this.currentIcon = icon
      this.$emit('input', icon)
      this.iconDialogVisible = false
    }
  }
}
</script>

<style>
/* 图标选择器样式 */
.icon-select {
  display: flex;
  align-items: center;
}

.icon-input {
  margin-right: 10px;
  flex: 1;
}

.icon-search {
  margin-bottom: 20px;
}

.icon-container {
  height: 400px;
  overflow-y: auto;
}

.icon-list {
  display: flex;
  flex-wrap: wrap;
  gap: 10px;
}

.icon-item {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  width: 100px;
  height: 80px;
  border: 1px solid #ebeef5;
  border-radius: 4px;
  padding: 10px;
  cursor: pointer;
  transition: all 0.3s;
}

.icon-item:hover {
  background-color: #f5f7fa;
  border-color: #409EFF;
  color: #409EFF;
}

.icon-item i {
  font-size: 24px;
  margin-bottom: 8px;
}

.icon-item .icon-name {
  font-size: 12px;
  text-align: center;
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  width: 100%;
}
</style> 