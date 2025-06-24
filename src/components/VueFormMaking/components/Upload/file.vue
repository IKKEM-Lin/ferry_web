<template>
  <div>
    <el-upload
      :action="element.options.action"
      :on-success="handleSuccess"
      :on-preview="handlePreview"
      :on-remove="handleRemove"
      :before-remove="beforeRemove"
      multiple
      :limit="element.options.length"
      :headers="element.options.headers"
      :on-exceed="handleExceed"
      :file-list="dataModel"
      :disabled="element.options.disabled"
      :style="{'width': element.options.width}"
    >
      <div v-if="!preview">
        <el-button size="small" type="primary">点击上传</el-button>
        <div slot="tip" class="el-upload__tip">{{ element.options.tip }}</div>
      </div>
    </el-upload>
  </div>
</template>

<script>
export default {
  name: 'FileUpload',
  // eslint-disable-next-line vue/require-prop-types
  props: ['element', 'preview', 'dataModel'],
  data() {
    return {
      // fileListTmp: []
    }
  },
  methods: {
    handleRemove(file, fileList) {
      // console.log('Remove file:', file, fileList)
      const newFileList = fileList.map(item => {
        return item && item.status === 'success' ? {
          uid: item.uid,
          name: item.name,
          url: item.response ? item.response.data : item.url || ''
        } : item
      })
      this.$emit('fileList', newFileList)
    },
    handlePreview(file) {
      window.open(file.url, '_blank')
    },
    handleExceed(files, fileList) {
      this.$message.warning(`最多允许上传 ${this.element.options.length} 个文件。`)
    },
    beforeRemove(file, fileList) {
      return this.$confirm(`确定要移除 ${file.name}？`)
    },
    handleSuccess(response, file, fileList) {
      // console.log('Upload success:', response, file, fileList, fileList.map(item => item && item.status))
      if (fileList.find(item => item.status === 'uploading')) {
        return
      }
      const newFileList = fileList.map(item => {
        return {
          uid: item.uid,
          name: item.name,
          url: item.response ? item.response.data : item.url || ''
        }
      })
      this.$emit('fileList', newFileList)
    }
  }
}
</script>

<style scoped>

</style>
