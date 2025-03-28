<template>
  <div v-if="processName === '付款审批'" v-loading="loading" style="color:#aaa;font-size:12px;">
    {{ result }}
  </div>
</template>

<script>
import {
  processStructure
} from '@/api/process/work-order'
export default {
  components: {},
  props: {
    processName: {
      type: String,
      default: () => ''
    },
    processId: {
      type: Number,
      default: () => NaN
    },
    workOrderId: {
      type: Number,
      default: () => NaN
    }
  },
  data() {
    return {
      loading: false,
      result: ''
    }
  },
  watch: {
    processId() {
      this.updateData()
    },
    workOrderId() {
      this.updateData()
    },
    processName() {
      this.updateData()
    }
  },
  created() {
    this.updateData()
  },
  methods: {
    updateData() {
      if (!this.processId || !this.workOrderId || this.processName !== '付款审批') {
        this.data.result = ''
        return
      }
      this.getProcessNodeList()
    },
    formStructureProcess(list) {
      return list.flatMap(item => {
        if (item.columns) {
          return this.formStructureProcess(item.columns.flatMap(subItem => subItem.list))
        } else {
          return item
        }
      })
    },
    getProcessNodeList() {
      this.loading = true
      processStructure({
        processId: this.processId,
        workOrderId: this.workOrderId
      }).then(response => {
        if (response.code === 200) {
          try {
            const formStructures = this.formStructureProcess(response.data.tpls[0].form_structure.list)
            const formData = response.data.tpls[0].form_data
            let payRadioModel = formStructures.find(item => item.name.includes('付款比例'))
            payRadioModel = payRadioModel && payRadioModel.model
            let projectNameModel = formStructures.find(item => item.name.includes('项目名称'))
            projectNameModel = projectNameModel && projectNameModel.model
            let moneyModel = formStructures.find(item => item.name.includes('小写'))
            moneyModel = moneyModel && moneyModel.model
            this.result = `${projectNameModel && formData[projectNameModel] || '-'}_${moneyModel && formData[moneyModel] || '-'}_${payRadioModel && formData[payRadioModel] || '-'}%`
          } catch (error) {
            console.error(error)
          }
        } else {
          console.error(response.msg)
        }
      }).catch(error => {
        console.error(error)
      }).finally(() => {
        this.loading = false
      })
    }
  }
}
</script>

<style scoped>

</style>
