<template>
  <div class="app-container">
    <el-card class="box-card">
      <div slot="header" class="clearfix">
        <span>公共信息</span>
      </div>
      <div class="text item">
        <el-form ref="ruleForm" :model="ruleForm" :rules="rules" label-width="100px">
          <el-form-item label="标题:" prop="title" style="margin-bottom: 13px">
            <el-input v-model="ruleForm.title" size="small" />
          </el-form-item>
          <el-form-item label="优先级:" prop="priority" style="margin-bottom: 0">
            <el-radio-group v-model="ruleForm.priority" size="small">
              <el-radio :label="1">一般</el-radio>
              <el-radio :label="2">紧急</el-radio>
              <el-radio :label="3">非常紧急</el-radio>
            </el-radio-group>
          </el-form-item>
        </el-form>
      </div>
    </el-card>

    <el-card class="box-card" style="margin-top: 10px">
      <div slot="header" class="clearfix">
        <span>表单信息</span>
      </div>
      <div class="text item">
        <template v-for="(tplItem, tplIndex) in processStructureValue.tpls">
          <fm-generate-form
            v-show="currentNode.hideTpls===undefined ||
              currentNode.hideTpls===null ||
              currentNode.hideTpls.indexOf(tplItem.id)===-1"
            :key="tplIndex"
            :ref="'generateForm-'+tplItem.id"
            :preview="currentNode.hideTpls===undefined ||
              currentNode.hideTpls===null ||
              currentNode.hideTpls.indexOf(tplItem.id)===-1?false:true"
            :remote="remoteFunc"
            :data="tplItem.form_structure"
            :disabled="currentNode.readonlyTpls===undefined ||
              currentNode.readonlyTpls===null ||
              currentNode.readonlyTpls.indexOf(tplItem.id)===-1?null:true"
          />
        </template>
      </div>
      <hr style="background-color: #d9d9d9; border:0; height:1px;">
      <div class="text item" style="text-align: center;margin-top:18px">
        <el-button
          v-for="(item, index) in processStructureValue.edges"
          v-show="item.source===processStructureValue.nodes[active].id"
          :key="index"
          type="primary"
          :disabled="submitDisabled"
          @click="submitAction(item)"
        >
          {{ item.label }}
        </el-button>
      </div>
    </el-card>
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
  createWorkOrder,
  workOrderList
} from '@/api/process/work-order'
import { listUser } from '@/api/system/sysuser'
import { getDeptList } from '@/api/system/dept'
import { formatProcessLabel } from '@/utils'
export default {
  name: 'Create',
  data() {
    return {
      submitDisabled: false,
      active: 0,
      processStructureValue: {},
      ruleForm: {
        title: '',
        priority: 1,
        process: '',
        classify: '',
        state: [],
        source: '',
        source_state: '',
        process_method: '',
        tpls: {
          'form_structure': [],
          'form_data': []
        },
        tasks: []
      },
      rules: {
        title: [
          { required: true, message: '请输入工单标题', trigger: 'blur' }
        ],
        priority: [
          { required: true, message: '请选择工单优先级', trigger: 'blur' }
        ]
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
        // 用于处理资金来源
        async func_money_src(dependencies, resolve, widget, oldData, controlDisabledFunc) {
          const options = widget.options
          try {
            const str = dependencies[0]
            if (str === options.dependenciesExpectValue) {
              controlDisabledFunc(true)
              resolve(options.expectValue)
              return
            }
            controlDisabledFunc(false)
            resolve(oldData)
          } catch (e) {
            resolve(oldData)
          }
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
  created() {
    this.getProcessNodeList()
  },
  methods: {
    getProcessNodeList() {
      processStructure({
        processId: this.$route.query.processId
      }).then(response => {
        this.processStructureValue = response.data
        this.currentNode = this.processStructureValue.nodes[0]
        this.ruleForm.title = `${this.processStructureValue.process.classify}_${this.processStructureValue.process.name}_${new Date().valueOf()}`
      })
    },
    submitAction(item) {
      this.$refs['ruleForm'].validate((valid) => {
        if (valid) {
          this.submitDisabled = true
          var stateMap = {}
          this.ruleForm.process = parseInt(this.$route.query.processId)
          this.ruleForm.classify = this.processStructureValue.process.classify
          stateMap['id'] = item.target
          this.ruleForm.source_state = this.processStructureValue.nodes[this.active].label
          for (var v of this.processStructureValue.nodes) {
            if (v.id === item.target) {
              if (v.assignType !== undefined) {
                stateMap['process_method'] = v.assignType
              }
              if (v.assignValue !== undefined) {
                stateMap['processor'] = Array.from(new Set(v.assignValue))
              }
              stateMap['label'] = v.label
              break
            }
          }
          this.ruleForm.state = [stateMap]

          this.ruleForm.tpls = {
            'form_structure': [],
            'form_data': []
          }
          // 绑定流程任务
          this.ruleForm.tasks = this.processStructureValue.process.task === undefined ? [] : this.processStructureValue.process.task
          // 追加节点任务
          if (this.processStructureValue.nodes[this.active].task !== undefined && this.processStructureValue.nodes[this.active].task.length > 0) {
            for (var task of this.processStructureValue.nodes[this.active].task) {
              if (this.ruleForm.tasks.indexOf(task) === -1) {
                this.ruleForm.tasks.push(task)
              }
            }
          }

          var promiseList = []
          for (var tpl of this.processStructureValue.tpls) {
            tpl.form_structure.id = tpl.id
            this.ruleForm.tpls.form_structure.push(tpl.form_structure)
            promiseList.push(this.$refs['generateForm-' + tpl.id][0].getData())
          }
          Promise.all(promiseList).then(values => {
            this.ruleForm.source = this.processStructureValue.nodes[this.active].id
            this.ruleForm.tpls.form_data = values
            this.ruleForm.is_exec_task = item.isExecuteTask
            createWorkOrder(this.ruleForm).then(response => {
              if (response.code === 200) {
                this.$router.push({ path: '/process/upcoming' })
              }
            }).catch(() => {
              this.submitDisabled = false
            })
          }).catch(() => {
            this.submitDisabled = false
          })
        }
      })
    }
  }
}
</script>
