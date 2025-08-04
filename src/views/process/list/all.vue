<template>
  <div class="app-container">
    <el-card class="box-card">
      <el-form ref="listQuery" :model="listQuery" :inline="true">
        <WorkOrderSearch :genre="'all'" @handleSearch="handleSearch" />
      </el-form>

      <MobileCell
        v-if="isMobile"
        list-permission-key="all"
        :ticket-list="ticketList"
        :loading="loading"
        @handleView="handleView"
        @handleDelete="handleDelete"
        @handleUnity="handleUnity"
        @handleInversion="handleInversion"
      />

      <el-table
        v-if="!isMobile"
        v-loading="loading"
        :border="true"
        :data="ticketList"
        @selection-change="handleSelectionChange"
      >
        <!-- <el-table-column type="selection" width="55" align="center" /> -->
        <el-table-column label="流水号" prop="_id" width="180" />
        <el-table-column label="标题" :show-overflow-tooltip="true">
          <template #default="scope">
            <div>{{ scope.row.title }}</div>
            <PayProcessInfo
              :process-name="scope.row.process_name"
              :work-order-id="scope.row.id"
              :process-id="scope.row.process"
            />
          </template>
        </el-table-column>
        <el-table-column label="流程" prop="process_name" :show-overflow-tooltip="true" />
        <el-table-column label="当前状态" :show-overflow-tooltip="true">
          <template slot-scope="scope">
            <span>
              {{ scope.row.state_name }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="当前处理人" :show-overflow-tooltip="true">
          <template slot-scope="scope">
            <span v-if="scope.row.is_end === 0">{{ scope.row.principals }}</span>
          </template>
        </el-table-column>
        <el-table-column label="优先级" :show-overflow-tooltip="true" width="120" :align="'left'">
          <template slot-scope="scope">
            <span v-if="scope.row.priority === 2">
              <el-tag type="warning">紧急</el-tag>
            </span>
            <span v-else-if="scope.row.priority === 3">
              <el-tag type="danger">非常紧急</el-tag>
            </span>
            <span v-else>
              <el-tag type="success">一般</el-tag>
            </span>
          </template>
        </el-table-column>
        <el-table-column label="是否结束" :show-overflow-tooltip="true" width="80" :align="'center'">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.is_end === 0" size="mini" type="success">否</el-tag>
            <el-tag v-else size="mini" type="danger">是</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" :align="'center'" prop="create_time" width="180">
          <template slot-scope="scope">
            <span>{{ parseTime(scope.row.create_time) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" :align="'center'" class-name="small-padding fixed-width" width="240">
          <template slot-scope="scope">
            <el-button
              v-permisaction="['process:list:all:select']"
              size="mini"
              type="text"
              icon="el-icon-edit"
              @click="handleView(scope.row)">查看</el-button>
            <el-button
              v-if="scope.row.is_end === 0"
              v-permisaction="['process:list:all:inversion']"
              size="mini"
              type="text"
              icon="el-icon-position"
              @click="handleInversion(scope.row)">转交</el-button>
            <el-button
              v-if="scope.row.is_end === 0"
              v-permisaction="['process:list:all:end']"
              size="mini"
              type="text"
              icon="el-icon-switch-button"
              @click="handleUnity(scope.row)">终止</el-button>
            <el-button
              v-permisaction="['process:list:all:delete']"
              size="mini"
              type="text"
              icon="el-icon-delete"
              @click="handleDelete(scope.row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>

      <el-dialog title="转交工单" :visible.sync="dialogVisible" :width="dialogWidth">
        <el-form ref="ruleForm" :model="ruleForm" :rules="rules" label-width="60px" class="demo-ruleForm">
          <el-form-item label="节点" prop="node_id">
            <el-select v-model="ruleForm.node_id" placeholder="选择节点" size="small" style="width: 100%">
              <el-option v-for="(item, index) in nodeList" :key="index" :label="item.label" :value="item.id" />
            </el-select>
          </el-form-item>
          <el-form-item label="用户" prop="user_id">
            <el-select v-model="ruleForm.user_id" filterable placeholder="选择用户" size="small" style="width: 100%">
              <el-option v-for="(item, index) in users" :key="index" :label="item.nickName" :value="item.userId" />
            </el-select>
          </el-form-item>
          <el-form-item label="备注">
            <el-input v-model="ruleForm.remarks" type="textarea" size="small" />
          </el-form-item>
          <el-form-item style="text-align: right">
            <el-button type="primary" @click="submitForm('ruleForm')">提交</el-button>
            <el-button @click="dialogVisible = false">关闭</el-button>
          </el-form-item>
        </el-form>
      </el-dialog>
      <el-row type="flex" justify="space-between" :align="'bottom'" style="flex-wrap: wrap">
        <el-col :span="3" class="pagination-container" style="padding-left: 0 !important" :xs="24">
          <el-popconfirm v-if="listQuery.process && total > 0" :placement="'top'" :title="'是否导出当前列表(' + total + '条记录)?'" @confirm="exportList">
            <el-button :loading="loading" slot="reference" type="primary" icon="el-icon-download" size="small">导出 CSV</el-button>
          </el-popconfirm>
        </el-col>
        <el-col :span="21" :xs="24">
          <pagination
            v-show="total > 0"
            :total="total"
            :page.sync="queryParams.pageIndex"
            :limit.sync="queryParams.pageSize"
            @pagination="getList"
          />
        </el-col>
      </el-row>
    </el-card>
  </div>
</template>

<script>
import { workOrderList, unityWorkOrder, inversionWorkOrder, deleteWorkOrder, processStructure } from '@/api/process/work-order'
import { listUser } from '@/api/system/sysuser'

// 搜索
import WorkOrderSearch from './components/search/index'
import MobileCell from './components/mobileCell/index.vue'
import PayProcessInfo from './components/processInfoBar/payProcessInfo.vue'
import { formatProcessLabel } from '@/utils'

export default {
  components: { WorkOrderSearch, MobileCell, PayProcessInfo },
  data() {
    return {
      users: [],
      nodeList: [],
      dialogVisible: false,
      queryParams: {},
      total: 0,
      loading: false,
      isMobile: false,
      dialogWidth: '30%',
      ticketList: [],
      listQuery: {
        page: 1,
        per_page: 10
      },
      ruleForm: {
        work_order_id: '',
        node_id: '',
        user_id: '',
        remarks: ''
      },
      rules: {
        node_id: [
          { required: true, message: '请选择节点', trigger: 'change' }
        ],
        user_id: [
          { required: true, message: '请选择用户', trigger: 'change' }
        ]
      }
    }
  },
  watch: {
    isMobile(val) {
      this.dialogWidth = val ? '95%' : '30%'
    }
  },
  created() {
    this.getList()
    this.isMobile = window.innerWidth < 512
  },
  // mounted() {
  //   this.getList()
  // },
  methods: {
    getList() {
      this.loading = true
      this.listQuery.page = this.queryParams.pageIndex
      this.listQuery.per_page = this.queryParams.pageSize
      this.listQuery.classify = 4
      workOrderList(this.listQuery).then(response => {
        this.ticketList = (response.data.data || []).map(item => ({ ...item, _id: formatProcessLabel(item) }))
        this.queryParams.pageIndex = response.data.page
        this.queryParams.pageSize = response.data.per_page
        this.total = response.data.total_count
        this.loading = false
      })
    },
    async exportList() {
      const flatStructure = (structure) => {
        return structure.reduce((acc, item) => {
          if (!item.columns) {
            acc.push(item)
          } else {
            item.columns.forEach(col => {
              if (col.list) {
                acc.push(...flatStructure(col.list))
              } else {
                acc.push(col)
              }
            })
          }
          return acc
        }, [])
      }

      const downloadFile = (data, fileName) => {
        const BOM = '\uFEFF'
        // UTF-8 BOM
        const csvData = BOM + data
        // 在数据前添加 BOM
        const blob = new Blob([csvData], {
          type: 'text/csv; charset=utf-8'
        })

        const a = document.createElement('a')
        document.body.appendChild(a)
        a.style = 'display: none'

        const url = window.URL.createObjectURL(blob)
        a.href = url
        a.download = fileName
        a.click()

        window.URL.revokeObjectURL(url)
      }

      const textFormat = (text) => {
        const result = text ? text.toString().trim().replace(/,/g, '，').replace(/\n/g, ' ') : ''
        if (/^\d{8,}$/.test(result)) {
          return `${result};`
        }
        return result
      }

      try {
        this.loading = true
        const orderList = await workOrderList({ ...this.listQuery, per_page: 1000 })
        const data = orderList.data.data || []
        const prefixStructure = [
          '是否结束',
          '最后状态',
          '发起人',
          'create_time',
          'update_time',
          '工单链接'
        ]
        let unitTplStructure = []
        const finalTplData = []

        for (const currentOrder of data) {
          const { create_time, update_time, is_end } = currentOrder
          const link = `https://iesi-oa.ikkem.com/#/process/handle-ticket?workOrderId=${currentOrder.id}&processId=${currentOrder.process}`

          const res = await processStructure({ workOrderId: currentOrder.id, processId: currentOrder.process })
          const { circulationHistory, workOrder, tpls } = res.data
          const latestStatus = workOrder.state[0].label
          const applier = circulationHistory.length > 0 && circulationHistory[circulationHistory.length - 1].processor

          const csvRow = [
            is_end ? '是' : '否',
            latestStatus,
            applier,
            create_time,
            update_time,
            link
          ]

          const formStructure = tpls[0].form_structure.list || []
          const formData = tpls[0].form_data || {}
          if (unitTplStructure.length === 0) {
            unitTplStructure = flatStructure(formStructure).filter(item => !['divider', 'text'].includes(item.type) && (item.name.trim() || item.type === 'file' || item.type === 'image'))
          }
          unitTplStructure.forEach(item => {
            const model = item.model
            const targetData = formData[model] || ''
            if (typeof targetData === 'string') {
              csvRow.push(targetData)
            } else if (Array.isArray(targetData)) {
              csvRow.push(typeof targetData[0] === 'string' ? targetData.join('; ') : targetData.map(i => i.url || i.name).join('; '))
            } else {
              csvRow.push(targetData)
            }
          })
          finalTplData.push(csvRow)
          // break
        }
        const header = [...prefixStructure, ...unitTplStructure.map(item => item.name)].map(textFormat).join(',')
        const csvContent = finalTplData.map(row => row.map(textFormat).join(','))
        const csvData = [header, ...csvContent].join('\n')
        downloadFile(csvData, `process-${this.listQuery.process}-${this.total}_${new Date().toISOString().slice(0, 10).replace(/[-]/g, '')}.csv`)
        // console.log('导出成功', unitTplStructure, finalTplData)
      } catch (error) {
        console.error('导出失败', error)
        this.$message.error('导出失败，请联系管理员.\n' + error.message)
      } finally {
        this.loading = false
      }
    },
    handleSearch(val) {
      for (var k in val) {
        this.listQuery[k] = val[k]
      }
      this.getList()
    },
    handleView(row) {
      this.$router.push({ name: 'ProcessListHandle', query: { workOrderId: row.id, processId: row.process }})
    },
    handleDelete(row) {
      this.$confirm('此操作将删除该数据, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        deleteWorkOrder(row.id).then(response => {
          this.$message({
            type: 'success',
            message: '删除成功!'
          })
          this.getList()
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消'
        })
      })
    },
    handleUnity(row) {
      this.$confirm('此操作将会结束该工单, 是否继续?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        unityWorkOrder({
          work_oroder_id: row.id
        }).then(response => {
          if (response.code === 200) {
            this.getList()
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消'
        })
      })
    },
    handleInversion(row) {
      this.dialogVisible = true
      this.ruleForm.work_order_id = row.id
      this.nodeList = row.state
      if (this.nodeList.length === 1) {
        this.ruleForm.node_id = this.nodeList[0].id
      }
      listUser({
        pageSize: 999999
      }).then(response => {
        this.users = response.data.list
      })
    },
    handleSelectionChange() { },
    submitForm(formName) {
      this.$refs[formName].validate((valid) => {
        if (valid) {
          inversionWorkOrder(this.ruleForm).then(response => {
            if (response.code === 200) {
              this.getList()
              this.dialogVisible = false
            }
          })
        }
      })
    }
  }
}
</script>

<style scoped></style>
