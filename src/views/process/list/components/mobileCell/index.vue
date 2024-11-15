<template>
  <div v-loading="loading" class="mobile-cell-container">
    <div v-for="(item, index) of ticketList" :key="index">
      <el-card class="box-card">
        <div class="mobile-cell-title">
          <div class="mobile-cell-title-left">
            <span>{{ item.id }}: <strong>{{ item.title }}</strong></span>
          </div>
          <div class="mobile-cell-title-right">
            <el-tag v-if="item.is_end === 0" size="mini" type="success">未结束</el-tag>
            <el-tag v-else size="mini" type="danger">已结束</el-tag>
          </div>
        </div>
        <div class="mobile-cell-body">
          <div class="mobile-cell-body-left">
            <div class="mobile-cell-body-left-item">
              <span>流水号：</span>
              <span>{{ item._id }}</span>
            </div>
            <div class="mobile-cell-body-left-item">
              <span>流程：</span>
              <span>{{ item.process_name }}</span>
            </div>
            <div class="mobile-cell-body-left-item">
              <span>当前状态：</span>
              <span>{{ item.state_name }}</span>
            </div>
            <div class="mobile-cell-body-left-item">
              <span>当前处理人：</span>
              <span v-if="item.is_end === 0">{{ item.principals }}</span>
            </div>
            <div class="mobile-cell-body-left-item">
              <span>优先级：</span>
              <span v-if="item.priority === 2">
                <el-tag size="mini" type="warning">紧急</el-tag>
              </span>
              <span v-else-if="item.priority === 3">
                <el-tag size="mini" type="danger">非常紧急</el-tag>
              </span>
              <span v-else>
                <el-tag size="mini" type="success">一般</el-tag>
              </span>
            </div>
            <div class="mobile-cell-body-left-item">
              <span>创建时间：</span>
              <span>{{ parseTime(item.create_time) }}</span>
            </div>
          </div>
          <div class="mobile-cell-body-right">
            <el-button
              v-if="operationBtn.view"
              v-permisaction="[`process:list:${listPermissionKey}:select`]"
              size="mini"
              type="text"
              icon="el-icon-edit"
              @click="handleView(item)"
            >
              查看
            </el-button>
            <el-button
              v-if="operationBtn.inversion && item.is_end === 0"
              v-permisaction="[`process:list:${listPermissionKey}:inversion`]"
              size="mini"
              type="text"
              icon="el-icon-position"
              @click="handleInversion(item)"
            >
              转交
            </el-button>
            <el-button
              v-if="operationBtn.unity && item.is_end === 0"
              v-permisaction="[`process:list:${listPermissionKey}:end`]"
              size="mini"
              type="text"
              icon="el-icon-switch-button"
              @click="handleUnity(item)"
            >
              终止
            </el-button>
            <el-button
              v-if="operationBtn.delete"
              v-permisaction="[`process:list:${listPermissionKey}:delete`]"
              size="mini"
              type="text"
              icon="el-icon-delete"
              @click="handleDelete(item)"
            >
              删除
            </el-button>
            <el-button
              v-if="operationBtn.reopen"
              v-permisaction="[`process:list:${listPermissionKey}:reopen`]"
              size="mini"
              type="text"
              icon="el-icon-refresh-right"
              @click="handleReopen(item.id)"
            >重开</el-button>
            <el-button
              v-if="operationBtn.urge && item.is_end===0"
              v-permisaction="[`process:list:${listPermissionKey}:urge`]"
              size="mini"
              type="text"
              icon="el-icon-alarm-clock"
              @click="handleUrge(item)"
            >催办</el-button>
          </div>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script>
export default {
  components: {},
  props: {
    listPermissionKey: {
      type: String,
      default: () => 'all'
    },
    ticketList: {
      type: Array,
      default: () => []
    },
    loading: {
      type: Boolean,
      default: false
    },
    operationBtn: {
      type: Object,
      default: () => {
        return {
          view: true,
          delete: true,
          unity: true,
          inversion: true,
          reopen: false,
          urge: false
        }
      }
    }
  },
  data() {
    return {}
  },
  created() {},
  methods: {
    handleView(row) {
      this.$emit('handleView', row)
    },
    handleDelete(row) {
      this.$emit('handleDelete', row)
    },
    handleUnity(row) {
      this.$emit('handleUnity', row)
    },
    handleInversion(row) {
      this.$emit('handleInversion', row)
    },
    handleReopen(id) {
      this.$emit('handleReopen', id)
    },
    handleUrge(row) {
      this.$emit('handleUrge', row)
    }
  }
}
</script>

<style scoped>
  .mobile-cell-container {
    display: flex;
    flex-direction: column;
    gap: 10px;
  }
  .mobile-cell-title {
    display: flex;
    justify-content: space-between;
    align-items: center;
    border-bottom: 1px solid #ebeef5;
    gap: 10px;
    padding-bottom: 8px;
    margin-bottom: 8px;
  }
  .mobile-cell-title-left {
    max-width: 100%;
    overflow: hidden;
    text-overflow: ellipsis;
    white-space: nowrap;
  }
  .mobile-cell-body-left-item {
    display: flex;
    gap: 5px;
    font-size: 14px;
    padding: 4px 0;
  }
</style>
