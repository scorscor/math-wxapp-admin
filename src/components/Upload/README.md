# FileUpload 文件上传组件

通用的文件上传组件，支持图片、视频、文档等多种文件类型的上传和预览。

## 功能特性

- 🖼️ **多种文件类型**：支持图片、视频、文档等多种文件格式
- 📱 **响应式设计**：自适应不同屏幕尺寸
- 👀 **文件预览**：内置图片和视频预览功能
- 📏 **灵活配置**：支持文件大小、数量、类型限制
- 🎨 **多种样式**：支持列表、图片卡片等多种显示样式
- 🔒 **权限控制**：集成Token认证
- ✂️ **文件管理**：支持文件删除、重新上传等操作

## 基本用法

### 单文件上传
```vue
<template>
  <FileUpload 
    v-model="fileUrl" 
    file-type="image"
    @change="handleFileChange"
  />
</template>

<script>
export default {
  data() {
    return {
      fileUrl: ''
    }
  },
  methods: {
    handleFileChange(url) {
      console.log('文件上传完成:', url)
    }
  }
}
</script>
```

### 多文件上传
```vue
<template>
  <FileUpload 
    v-model="fileUrls" 
    :multiple="true"
    :limit="5"
    file-type="all"
    @change="handleFilesChange"
  />
</template>

<script>
export default {
  data() {
    return {
      fileUrls: []
    }
  },
  methods: {
    handleFilesChange(urls) {
      console.log('文件列表:', urls)
    }
  }
}
</script>
```

## API

### Props

| 参数 | 说明 | 类型 | 可选值 | 默认值 |
|------|------|------|--------|--------|
| value / v-model | 绑定值，单文件为字符串，多文件为数组 | String / Array | — | '' |
| action | 上传的地址 | String | — | '/api/admin/file/upload' |
| fileType | 文件类型限制 | String | image/video/file/all | 'image' |
| maxSize | 文件大小限制（字节） | Number | — | 10485760 (10MB) |
| limit | 文件数量限制 | Number | — | 1 |
| multiple | 是否支持多选 | Boolean | — | false |
| autoUpload | 是否自动上传 | Boolean | — | true |
| listType | 列表类型 | String | text/picture/picture-card | 'picture-card' |
| buttonText | 按钮文字 | String | — | '选择文件' |
| showTip | 是否显示提示 | Boolean | — | true |
| tipText | 自定义提示文字 | String | — | '' |
| disabled | 是否禁用 | Boolean | — | false |

### Events

| 事件名 | 说明 | 回调参数 |
|--------|------|----------|
| change | 文件状态改变时的钩子 | (fileUrl/fileUrls) |

### Methods

| 方法名 | 说明 | 参数 |
|--------|------|------|
| clearFiles | 清空已上传的文件列表 | — |
| submit | 手动上传文件 | — |

## 文件类型说明

### image (图片)
- **支持格式**：JPG, JPEG, PNG, GIF, WebP, BMP
- **用途**：头像上传、商品图片、轮播图等

### video (视频)
- **支持格式**：MP4, AVI, MOV, WMV, FLV, WebM
- **用途**：宣传视频、教学视频、产品演示等

### file (文档)
- **支持格式**：PDF, Word, Excel, TXT
- **用途**：合同文档、说明书、报表等

### all (所有文件)
- **支持格式**：不限制文件类型
- **用途**：通用文件上传场景

## 使用示例

### 系统配置管理（多媒体类型）
```vue
<template>
  <el-form-item label="配置内容" prop="content">
    <div v-if="configType === 'MEDIA'" class="media-upload-container">
      <FileUpload
        v-model="formData.content"
        file-type="all"
        :max-size="50 * 1024 * 1024"
        :limit="1"
        :multiple="false"
        list-type="picture-card"
        tip-text="支持图片、视频等多媒体文件上传"
        @change="handleMediaChange"
      />
    </div>
  </el-form-item>
</template>
```

### 商品图片上传
```vue
<template>
  <FileUpload
    v-model="product.images"
    file-type="image"
    :max-size="5 * 1024 * 1024"
    :limit="9"
    :multiple="true"
    list-type="picture-card"
    tip-text="最多上传9张商品图片"
  />
</template>
```

### 用户头像上传
```vue
<template>
  <FileUpload
    v-model="user.avatar"
    file-type="image"
    :max-size="2 * 1024 * 1024"
    :limit="1"
    list-type="picture-card"
    tip-text="支持JPG、PNG格式，文件大小不超过2MB"
  />
</template>
```

## 样式自定义

组件提供了丰富的CSS类名，可以通过覆盖这些类名来自定义样式：

```scss
// 自定义上传区域样式
.upload-trigger {
  border: 2px dashed #409eff;
  border-radius: 8px;
  
  &:hover {
    border-color: #66b1ff;
    background-color: #f0f9ff;
  }
}

// 自定义提示文字样式
.upload-tip {
  color: #606266;
  font-size: 13px;
}

// 自定义预览容器样式
.preview-container {
  padding: 20px;
  background-color: #fafafa;
}
```

## 注意事项

1. **文件上传接口**：确保后端提供了 `/api/admin/file/upload` 接口，或通过 `action` 属性指定自定义上传地址
2. **权限认证**：组件会自动携带 Authorization Token，确保用户已登录
3. **文件大小**：建议根据实际需求设置合理的文件大小限制
4. **浏览器兼容性**：视频预览功能需要现代浏览器支持
5. **网络环境**：大文件上传时注意网络环境和超时设置
6. **嵌套模态框**：组件的预览对话框设置了 `:modal="false"`，避免在其他对话框内使用时出现多余蒙层

## 更新日志

### v1.0.0
- 初始版本发布
- 支持图片、视频、文档上传
- 内置预览功能
- 支持多种样式配置 