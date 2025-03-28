<template>
  <div class="app-container">
    <el-card class="box-card">
      <el-form ref="listQuery" :model="listQuery" :inline="true">
        <el-form ref="listQuery" :model="listQuery" :inline="true">
          <WorkOrderSearch :genre="'my-create'" @handleSearch="handleSearch" />
        </el-form>
      </el-form>

      <MobileCell
        v-if="isMobile"
        list-permission-key="myCreate"
        :ticket-list="ticketList"
        :loading="loading"
        :operation-btn="{ view: true, inversion: false, delete: false, unity: false, reopen: true, urge: true }"
        @handleView="handleView"
        @handleReopen="handleReopen"
        @handleUrge="handleUrge"
      />

      <el-table v-if="!isMobile" v-loading="loading" border :data="ticketList" @selection-change="handleSelectionChange">
        <!-- <el-table-column type="selection" width="55" align="center" /> -->
        <el-table-column label="流水号" prop="_id" width="180" />
        <el-table-column label="标题" :show-overflow-tooltip="true">
          <template #default="scope">
            <div>{{ scope.row.title }}</div>
            <PayProcessInfo :process-name="scope.row.process_name" :work-order-id="scope.row.id" :process-id="scope.row.process" />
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
            <span v-if="scope.row.is_end===0">{{ scope.row.principals }}</span>
          </template>
        </el-table-column>
        <el-table-column label="优先级" :show-overflow-tooltip="true" width="120" align="left">
          <template slot-scope="scope">
            <span v-if="scope.row.priority===2">
              <el-tag type="warning">紧急</el-tag>
            </span>
            <span v-else-if="scope.row.priority===3">
              <el-tag type="danger">非常紧急</el-tag>
            </span>
            <span v-else>
              <el-tag type="success">一般</el-tag>
            </span>
          </template>
        </el-table-column>
        <el-table-column label="是否结束" :show-overflow-tooltip="true" width="80" align="center">
          <template slot-scope="scope">
            <el-tag v-if="scope.row.is_end===0" size="mini" type="success">否</el-tag>
            <el-tag v-else size="mini" type="danger">是</el-tag>
          </template>
        </el-table-column>
        <el-table-column label="创建时间" align="center" prop="create_time" width="180">
          <template slot-scope="scope">
            <span>{{ parseTime(scope.row.create_time) }}</span>
          </template>
        </el-table-column>
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="240">
          <template slot-scope="scope">
            <el-button
              v-permisaction="['process:list:myCreate:select']"
              size="mini"
              type="text"
              icon="el-icon-edit"
              @click="handleView(scope.row)"
            >查看</el-button>
            <el-button
              v-permisaction="['process:list:myCreate:reopen']"
              size="mini"
              type="text"
              icon="el-icon-refresh-right"
              @click="handleReopen(scope.row.id)"
            >重开</el-button>
            <el-popover
              placement="top"
              width="160"
              trigger="click"
            >
              <div style="text-align: center; margin: 0">
                <el-button size="mini" type="text" @click="handleUnity(scope.row)">撤回</el-button>
                <el-button type="text" size="mini" @click="handleUnity(scope.row, true)">撤回并新建</el-button>
              </div>
              <el-button
                v-if="scope.row.is_end===0"
                slot="reference"
                v-permisaction="['process:list:myCreate:reopen']"
                size="mini"
                type="text"
                icon="el-icon-switch-button"
              >撤回</el-button>
            </el-popover>
            <el-button
              v-if="scope.row.is_end===0"
              v-permisaction="['process:list:upcoming:urge']"
              size="mini"
              type="text"
              icon="el-icon-alarm-clock"
              @click="handleUrge(scope.row)"
            >催办</el-button>
          </template>
        </el-table-column>
      </el-table>

      <pagination
        v-show="total>0"
        :total="total"
        :page.sync="queryParams.pageIndex"
        :limit.sync="queryParams.pageSize"
        @pagination="getList"
      />
    </el-card>
  </div>
</template>

<script>
import { workOrderList, unityWorkOrder, urgeWorkOrder, reopenWorkOrder } from '@/api/process/work-order'

// 搜索
import WorkOrderSearch from './components/search/index'
import MobileCell from './components/mobileCell/index'
import PayProcessInfo from './components/processInfoBar/payProcessInfo.vue'
import { formatProcessLabel } from '@/utils'
export default {
  components: { WorkOrderSearch, MobileCell, PayProcessInfo },
  data() {
    return {
      users: [],
      nodeList: [],
      queryParams: {},
      total: 0,
      loading: false,
      isMobile: false,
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
  created() {
    this.getList()
    this.isMobile = window.innerWidth < 512
  },
  methods: {
    getList() {
      this.loading = true
      this.listQuery.page = this.queryParams.pageIndex
      this.listQuery.per_page = this.queryParams.pageSize
      this.listQuery.classify = 2
      workOrderList(this.listQuery).then(response => {
        this.ticketList = (response.data.data || []).map(item => ({ ...item, _id: formatProcessLabel(item) }))
        this.queryParams.pageIndex = response.data.page
        this.queryParams.pageSize = response.data.per_page
        this.total = response.data.total_count
        this.loading = false
      })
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
    handleReopen(id) {
      this.$confirm('根据此工单新建一个新的工单?', '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }).then(() => {
        reopenWorkOrder(id).then(res => {
          this.getList()
          this.$message({
            type: 'success',
            message: '成功!'
          })
        })
      })
    },
    handleUnity(row, createdNew = false) {
      this.$confirm(`此操作将会结束该工单${createdNew ? '并重新创建' : ''}, 是否继续?`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        unityWorkOrder({
          work_oroder_id: row.id
        }).then(response => {
          if (response.code === 200) {
            if (!createdNew) {
              this.getList()
              this.$message({
                type: 'success',
                message: '成功!'
              })
              return
            }
            reopenWorkOrder(row.id).then(res => {
              this.getList()
              this.$message({
                type: 'success',
                message: '成功!'
              })
            })
          }
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消'
        })
      })
    },
    handleSelectionChange() {},
    handleUrge(row) {
      this.$confirm('<span style="font-size:15px ">对此工单处理人进行催办通知提醒, 是否继续?</span><br><span style="color: #c33; font-size: 10px">注意：十分钟内只能催办一次。</span>', '催办', {
        dangerouslyUseHTMLString: true,
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning'
      }).then(() => {
        urgeWorkOrder({
          workOrderId: row.id
        }).then(response => {
          this.$message({
            type: 'success',
            message: '已进行催办通知!'
          })
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消'
        })
      })
    }
  }
}
</script>

<style scoped>

</style>
