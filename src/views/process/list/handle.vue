<template>
  <div class="app-container">
    <div v-if="isLoadingStatus" />
    <div v-else>
      <el-card data-testid="el-steps" class="box-card">
        <div class="text item">
          <el-steps v-if="currentNode.clazz !== undefined && currentNode.clazz !== null && currentNode.clazz !== ''" :active="activeIndex" finish-status="success">
            <template v-for="(item, index) in nodeStepList">
              <el-step
                v-if="item.isHideNode === false ||
                  item.isHideNode === undefined ||
                  item.isHideNode == null ||
                  item.id === processStructureValue.workOrder.current_state"
                :key="index"
                :title="item.label"
              />
            </template>
          </el-steps>
          <div v-else>
            <el-alert
              show-icon
              title="未找到当前工单流程信息，请确认当前工单绑定的流程是否存在。"
              type="warning"
            />
          </div>
        </div>
        <!-- <div>
          <WfdViewer
            ref="wfd"
            :data="structure"
            :height="240"
          />
        </div> -->
      </el-card>

      <el-alert
        v-if="activeIndex !== nodeStepList.length && processStructureValue.workOrder.is_end===1"
        style="margin-top: 15px"
        :title="alertMessage"
        type="error"
        :closable="false"
      />

      <el-card class="box-card" style="margin-top: 15px">
        <div slot="header" class="clearfix">
          <div class="form-info">
            <span>公共信息</span>
            <el-button
              data-testid="print-btn"
              type="primary"
              size="mini"
              icon="el-icon-printer"
              @click="printTicket(item)"
            >打印</el-button>
          </div>
        </div>
        <div class="text item">
          <el-form label-width="100px">
            <el-row>
              <el-col :span="12" :xs="24">
                <el-form-item label="标题:" style="margin-bottom: 5px">
                  <span>{{ processStructureValue.workOrder.title }}</span>
                </el-form-item>
              </el-col>
              <el-col :span="12" :xs="24">
                <el-form-item label="优先级:" style="margin-bottom: 0">
                  <span v-if="processStructureValue.workOrder.priority===2">
                    <el-tag type="warning">紧急</el-tag>
                  </span>
                  <span v-else-if="processStructureValue.workOrder.priority===3">
                    <el-tag type="danger">非常紧急</el-tag>
                  </span>
                  <span v-else>
                    <el-tag type="success">一般</el-tag>
                  </span>
                </el-form-item>
              </el-col>
            </el-row>
            <el-row>
              <el-col :span="12" :xs="24">
                <el-form-item label="流水号:" style="margin-bottom: 5px">
                  <span>{{ processStructureValue.workOrder._id }}</span>
                </el-form-item>
              </el-col>
            </el-row>
          </el-form>
        </div>
      </el-card>

      <el-card class="box-card" style="margin-top: 15px;">
        <div slot="header" class="clearfix">
          <span>表单信息</span>
        </div>
        <div class="text item">
          <template v-for="(tplItem, tplIndex) in processStructureValue.tpls">
            <fm-generate-form
              v-show="currentNode.hideTpls===undefined ||
                currentNode.hideTpls===null ||
                currentNode.hideTpls.indexOf(tplItem.form_structure.id)===-1"
              :key="tplIndex"
              :ref="'generateForm-'+tplItem.id"
              :preview="!!((currentNode.hideTpls!==undefined &&
                currentNode.hideTpls!==null &&
                currentNode.hideTpls.indexOf(tplItem.form_structure.id)!==-1) ||
                (currentNode.writeTpls===undefined ||
                currentNode.writeTpls===null ||
                currentNode.writeTpls.indexOf(tplItem.form_structure.id)===-1)||
                (isActiveProcessing && currentNode.activeOrder))"
              :remote="remoteFunc"
              :value="tplItem.form_data"
              :data="tplItem.form_structure"
            />
          </template>
        </div>
        <div v-if="processStructureValue.userAuthority">
          <hr style="background-color: #d9d9d9; border:0; height:1px; margin-bottom: 15px">
          <div>
            <el-input
              v-model="remarks"
              type="textarea"
              placeholder="请输入备注信息"
              maxlength="200"
              :autosize="{ minRows: 3, maxRows: 99}"
              show-word-limit
            />
          </div>
          <div class="text item" style="text-align: center;margin-top:18px">
            <div
              v-if="isActiveProcessing && currentNode.activeOrder"
            >
              <el-button
                v-permisaction="['process:list:handle:active']"
                type="primary"
                @click="activeOrderActive"
              >
                主动接单
              </el-button>
            </div>
            <div v-else>
              <template v-for="(item, index) in processStructureValue.edges">
                <el-button
                  v-if="processStructureValue.workOrder.is_end===0 && item.source===currentNode.id"
                  :key="index"
                  type="primary"
                  @click="submitAction(item, isDirectLeader ? '同意发起' : '')"
                >
                  {{ item.label }}
                </el-button>
              </template>
              <el-button
                v-if="isDirectLeader && currentNode.clazz==='start'"
                @click="submitAction({ label: '退回', target: currentNode.id, flowProperties: '0' }, '退回创建人')"
              >退回</el-button>
            </div>
          </div>
        </div>
      </el-card>

      <el-card class="box-card" style="margin-top: 15px">
        <div slot="header" class="clearfix">
          <span>工单流转历史</span>
        </div>
        <div class="text item">
          <el-table
            :data="circulationHistoryList"
            border
            style="width: 100%"
          >
            <el-table-column
              prop="state"
              label="节点"
            />
            <el-table-column
              prop="circulation"
              label="流转"
            />
            <el-table-column
              prop="processor"
              label="处理人"
            />
            <el-table-column
              prop="create_time"
              label="处理时间"
            />
            <el-table-column
              prop="remarks"
              label="备注"
            />
          </el-table>
        </div>
      </el-card>
    </div>
  </div>
</template>

<script>
import Vue from 'vue'
import {
  GenerateForm
} from '@/components/VueFormMaking'
import 'form-making/dist/FormMaking.css'
Vue.component(GenerateForm.name, GenerateForm)

import {
  processStructure,
  handleWorkOrder,
  activeOrder,
  workOrderList
} from '@/api/process/work-order'

import { listUser } from '@/api/system/sysuser'

import { mapGetters } from 'vuex'
import { getDeptList } from '@/api/system/dept'
import { formatProcessLabel } from '@/utils'
export default {
  components: {
    WfdViewer: () => import('@/components/wfd/components/WfdViewer')
  },
  data() {
    return {
      isLoadingStatus: true,
      currentNode: {
        hideTpls: null,
        writeTpls: null
      },
      isActiveProcessing: false,
      isDirectLeader: false,
      tpls: [],
      remarks: '', // 备注信息
      alertMessage: '',
      nodeStepList: [],
      structure: { nodes: [], edges: [], circulationHistory: [], currentNode: [] },
      circulationHistoryList: [],
      activeIndex: 0,
      processStructureValue: {
        workOrder: { title: '' }
      },
      ruleForm: {
        title: '',
        process: '',
        classify: '',
        state_id: '',
        state: '',
        source_state: '',
        processor: '',
        process_method: '',
        tpls: [],
        tasks: []
      },
      remoteFunc: {
        // 获取用户列表
        async userList(resolve) {
          const res = await listUser({
            pageSize: 999999
          })
          const options = res.data.list
          resolve(options)
        },
        async deptTreeList(resolve) {
          const res = await getDeptList()
          resolve(res.data)
        },
        async getPurchaseOrder(resolve) {
          const res = await workOrderList({ classify: 2, page: 1, per_page: 50, isEnd: 1, process: process.env.VUE_PURCHASE_PROCESS_ID })
          const list = res.data.data.map(item => {
            const nameFormat = formatProcessLabel(item)
            return {
              label: nameFormat,
              value: nameFormat
            }
          })
          resolve(list)
        },
        async func_VAT(dependencies, resolve) {
          try {
            const num = dependencies[0]
            if (!num || isNaN(num) || num > 9.999 * Math.pow(10, 15)) {
              resolve('')
              return
            }
            resolve((parseFloat(num) / 1.01 * 0.01).toFixed(2))
          } catch (e) {
            resolve('')
          }
        },
        async func_VAT_addition(dependencies, resolve) {
          try {
            const num = dependencies[0]
            if (!num || isNaN(num) || num > 9.999 * Math.pow(10, 15)) {
              resolve('')
              return
            }
            resolve((parseFloat(num) / 1.01 * 0.01 * 0.12 / 2).toFixed(2))
          } catch (e) {
            resolve('')
          }
        },
        async func_money_tip(dependencies, resolve) {
          try {
            let num = dependencies[0]
            if (!num || isNaN(num)) {
              resolve('')
              return true
            }
            num = parseFloat(num).toString() // 保留两位小数
            const [intPart, decPart] = num.split('.')
            let newIntStr = ''
            if (intPart.length > 8) {
              newIntStr = `${intPart.slice(0, -8)} 亿 ${intPart.slice(-8, -4)} 万 ${intPart.slice(-4)}`
            } else if (intPart.length > 4) {
              newIntStr = `${intPart.slice(0, -4)} 万 ${intPart.slice(-4)}`
            } else {
              newIntStr = intPart
            }
            resolve(`${newIntStr}${decPart ? '.' + decPart : ''} 元`)
          } catch (e) {
            resolve('')
          }
        },
        async func_chinese_money(dependencies, resolve) {
          try {
            let num = dependencies[0]
            if (!num || isNaN(num) || num > 9.999 * Math.pow(10, 15)) {
              resolve('')
              return
            }

            const cnNums = ['零', '壹', '贰', '叁', '肆', '伍', '陆', '柒', '捌', '玖']
            const cnIntRadice = ['', '拾', '佰', '仟']
            const cnIntUnits = ['', '万', '亿', '兆']
            const cnDecUnits = ['角', '分', '毫', '厘']
            const cnInteger = '整'
            const cnIntLast = '元'
            let chineseStr = ''
            num = parseFloat(num).toFixed(4) // 保留四位小数，防止超出范围
            const [intPart, decPart] = num.split('.')

            // 处理整数部分
            if (parseInt(intPart, 10) > 0) {
              const intLen = intPart.length
              let zeroCount = 0
              for (let i = 0; i < intLen; i++) {
                const n = intPart.charAt(i)
                const p = intLen - i - 1
                const q = Math.floor(p / 4)
                const m = p % 4
                if (n === '0') {
                  zeroCount++
                } else {
                  if (zeroCount > 0) {
                    chineseStr += cnNums[0]
                  }
                  zeroCount = 0
                  chineseStr += cnNums[n] + cnIntRadice[m]
                }
                if (m === 0 && zeroCount < 4) {
                  chineseStr += cnIntUnits[q]
                }
              }
              chineseStr += cnIntLast
            }

            // 处理小数部分
            if (decPart && parseInt(decPart, 10) > 0) {
              for (let i = 0; i < decPart.length; i++) {
                const n = decPart.charAt(i)
                if (n !== '0') {
                  chineseStr += cnNums[n] + cnDecUnits[i]
                }
              }
            } else {
              chineseStr += cnInteger
            }

            resolve(chineseStr.replace(/元整$/, '元整'))
          } catch (e) {
            resolve('')
          }
        }
      }
    }
  },
  computed: {
    ...mapGetters([
      'userId'
    ])
  },
  created() {
    this.getProcessNodeList()
  },
  methods: {
    getProcessNodeList() {
      processStructure({
        processId: this.$route.query.processId,
        workOrderId: this.$route.query.workOrderId
      }).then(response => {
        this.isActiveProcessing = false
        this.processStructureValue = response.data
        if (this.processStructureValue.workOrder) {
          this.processStructureValue.workOrder._id = formatProcessLabel(this.processStructureValue.workOrder)
        }
        this.circulationHistoryList = this.processStructureValue.circulationHistory
        // 获取当前展示节点列表
        this.nodeStepList = []
        if (this.processStructureValue.nodes) {
          this.structure.nodes = this.processStructureValue.nodes
          this.structure.edges = this.processStructureValue.edges
          this.structure.circulationHistory = this.processStructureValue.circulationHistory
          this.structure.currentNode = this.processStructureValue.workOrder.state
          for (var i = 0; i < this.processStructureValue.nodes.length; i++) {
            if (this.processStructureValue.nodes[i].id === this.processStructureValue.workOrder.current_state) {
              // 当前节点
              this.nodeStepList.push(this.processStructureValue.nodes[i])
              this.activeIndex = this.nodeStepList.length - 1
              if (i + 1 === this.processStructureValue.nodes.length) {
                this.activeIndex = this.nodeStepList.length
              }
              this.currentNode = this.processStructureValue.nodes[i]
            } else if (!this.processStructureValue.nodes[i].isHideNode) {
              // 非隐藏节点
              this.nodeStepList.push(this.processStructureValue.nodes[i])
            }
          }
        }
        // console.log('当前节点', this.processStructureValue)
        const creator = this.processStructureValue.workOrder.creator
        const workOrderState = this.processStructureValue.workOrder.state || []
        // 如果回退到初始节点则可编辑。
        if (this.activeIndex === 0 && this.currentNode.clazz === 'start') {
          // 判断当前用户是否为创建者
          if (workOrderState[0] && workOrderState[0].processor && creator !== workOrderState[0].processor[0] && workOrderState[0].process_method === 'person') {
            console.log('非创建者不可编辑')
            this.isDirectLeader = true
          } else {
            this.currentNode.writeTpls = []
            for (var tplTmp of this.processStructureValue.tpls) {
              this.currentNode.writeTpls.push(tplTmp.form_structure.id)
            }
          }
        }

        // 判断是否需要主动处理
        for (var stateValue of this.processStructureValue.workOrder.state) {
          if (this.processStructureValue.workOrder.current_state === stateValue.id && stateValue.processor.length > 1) {
            this.isActiveProcessing = true
            break
          }
        }
        this.isLoadingStatus = false
        this.getAlertMessage()
      })
    },
    submitAction(item, defaultRemarks = '') {
      this.$confirm(`确定执行 "${item.label}" 操作？`, '提示', {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'info'
      }).then(() => {
        var promiseList = []
        this.tpls = []
        for (var tpl of this.processStructureValue.tpls) {
          this.tpls.push({
            tplDataId: tpl.id,
            tplId: tpl.form_structure.id
          })
          promiseList.push(this.$refs['generateForm-' + tpl.id][0].getData())
        }
        Promise.all(promiseList).then(values => {
          for (var tplDataIndex in this.tpls) {
            this.tpls[tplDataIndex].tplValue = values[tplDataIndex]
          }
          handleWorkOrder({
            tasks: this.processStructureValue.process.task,
            source_state: this.processStructureValue.workOrder.current_state,
            target_state: item.target,
            circulation: item.label,
            flow_properties: item.flowProperties === undefined ? 2 : parseInt(item.flowProperties),
            work_order_id: parseInt(this.$route.query.workOrderId),
            remarks: this.remarks || defaultRemarks,
            is_exec_task: item.isExecuteTask,
            tpls: this.tpls
          }).then(response => {
            if (response.code === 200) {
            // this.$router.push({ name: 'upcoming' })
            // window.location.reload()
              this.getProcessNodeList()
            }
          })
        })
      }).catch(() => {
        this.$message({
          type: 'info',
          message: '已取消'
        })
      })
    },
    // 获取提示消息
    getAlertMessage() {
      if (this.processStructureValue.workOrder.is_end === 1) {
        this.alertMessage = '当前工单已结束。'
      }
    },
    activeOrderActive() {
      var jsonData = [{
        id: this.nodeStepList[this.activeIndex].id,
        label: this.nodeStepList[this.activeIndex].label,
        process_method: 'person',
        processor: [this.userId]
      }]
      activeOrder(jsonData, this.$route.query.workOrderId).then(() => {
        this.getProcessNodeList()
      })
    },
    printTicket() {
      const printContent = document.querySelector('body')
      const mainContainer = document.querySelector('#app .main-container')
      if (!window.html2canvas || !printContent) {
        this.$message.error('打印功能暂不可用')
      } else {
        printContent.style.width = '1080px'
        mainContainer.style.marginLeft = '0'
        window.watermark.reload()
        setTimeout(() => {
          window.html2canvas(document.querySelector('body'), {
            width: 1080,
            ignoreElements: element => {
              if (element.dataset && ['app-header', 'app-sidebar', 'el-steps', 'print-btn'].includes(element.dataset.testid)) {
                return true
              }
              // if (element.id === 'wm_div_id') {
              //   return true
              // }
            }
          }).then(canvas => {
            const contentWidth = canvas.width
            const contentHeight = canvas.height

            const PDF_WIDTH = 592.28
            const PDF_HEIGHT = 841.89
            // A4纸张标准宽高进行转换
            const pageHeight = contentWidth / PDF_WIDTH * PDF_HEIGHT
            let leftHeight = contentHeight
            let position = 0
            const imgWidth = PDF_WIDTH
            const imgHeight = PDF_WIDTH / contentWidth * contentHeight
            const pageData = canvas.toDataURL('image/jpeg', 1.0)
            const JsPDF = window.jspdf.jsPDF
            const PDF = new JsPDF('', 'pt', 'a4')
            if (leftHeight < pageHeight) {
              PDF.addImage(pageData, 'JPEG', 0, 0, imgWidth, imgHeight)
            } else {
              leftHeight -= 100 // 减去底部水印的100px
              while (leftHeight > 0) {
                PDF.addImage(pageData, 'JPEG', 0, position, imgWidth, imgHeight)
                leftHeight -= pageHeight
                position -= PDF_HEIGHT
                if (leftHeight > 0) {
                  PDF.addPage()
                }
              }
            }
            // 文件导出生成
            PDF.save(this.processStructureValue.workOrder._id + '.pdf')
            // const el = document.createElement('a')
            // // 设置 href 为图片经过 base64 编码后的字符串，默认为 png 格式
            // el.href = canvas.toDataURL()
            // if (isIOS()) {
            //   window.open(el.href)
            //   return
            // }
            // el.download = this.processStructureValue.workOrder._id
            // // el.click()
            // el.style.display = 'none'
            // document.body.appendChild(el)
            // el.click()
            // document.body.removeChild(el)
          }).finally(() => {
            printContent.style.width = '100%'
            window.watermark.reload()
            mainContainer.style.marginLeft = ''
          })
        }, 500)
      }
    }
  }
}
</script>

<style scoped>
  .form-info {
    display: flex;
    justify-content: space-between;
    align-items: center;
  }
</style>
