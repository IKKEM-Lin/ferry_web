<template>
  <div class="app-container">
    <el-card class="box-card">
      <el-form ref="listQuery" :model="listQuery" :inline="true">
        <el-form ref="listQuery" :model="listQuery" :inline="true">
          <WorkOrderSearch :genre="'related'" @handleSearch="handleSearch" />
        </el-form>
      </el-form>

      <MobileCell
        v-if="isMobile"
        list-permission-key="related"
        :ticket-list="ticketList"
        :loading="loading"
        :operation-btn="{ view: true, inversion: false, delete: false, unity: false }"
        @handleView="handleView"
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
        <el-table-column label="操作" align="center" class-name="small-padding fixed-width" width="180">
          <template slot-scope="scope">
            <el-button
              v-permisaction="['process:list:related:select']"
              size="mini"
              type="text"
              icon="el-icon-edit"
              @click="handleView(scope.row)"
            >查看</el-button>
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
import { workOrderList } from '@/api/process/work-order'

// 搜索
import WorkOrderSearch from './components/search/index'
import MobileCell from './components/mobileCell/index'
import PayProcessInfo from './components/processInfoBar/payProcessInfo.vue'
import { formatProcessLabel } from '@/utils'

export default {
  components: { WorkOrderSearch, MobileCell, PayProcessInfo },
  data() {
    return {
      queryParams: {},
      total: 0,
      loading: false,
      isMobile: false,
      ticketList: [],
      listQuery: {
        page: 1,
        per_page: 10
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
  methods: {
    getList() {
      this.loading = true
      this.listQuery.page = this.queryParams.pageIndex
      this.listQuery.per_page = this.queryParams.pageSize
      this.listQuery.classify = 3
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
    handleSelectionChange() {}
  }
}
</script>

<style scoped>

</style>
