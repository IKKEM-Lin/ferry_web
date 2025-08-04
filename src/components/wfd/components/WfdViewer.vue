<template>
  <div class="root">
    <div style="display: flex">
      <div ref="canvas" class="canvasPanel" :style="{'height':height+'px','width':'100%','border-bottom':0}" />
    </div>
  </div>
</template>
<script>
import G6 from '@antv/g6/src'
import { getShapeName } from '../util/clazz'
import i18n from '../locales'
import { exportXML } from '../util/bpmn'
import registerShape from '../shape'
import registerBehavior from '../behavior'
registerShape(G6)
registerBehavior(G6)
export default {
  name: 'WfdVueViewer',
  components: {},
  provide() {
    return {
      i18n: i18n[this.lang]
    }
  },
  props: {
    height: {
      type: Number,
      default: 800
    },
    lang: {
      type: String,
      default: 'zh'
    },
    data: {
      type: Object,
      default: () => ({ nodes: [], edges: [] })
    }
  },
  data() {
    return {
      resizeFunc: () => {},
      selectedModel: {},
      previous: '',
      processModel: {
        id: '',
        name: '',
        clazz: 'process',
        dataObjs: [],
        signalDefs: [],
        messageDefs: []
      },
      graph: null
      // cmdPlugin: null
    }
  },
  watch: {
    data(oldData, newData) {
      if (oldData !== newData) {
        if (this.graph) {
          this.graph.changeData(this.initShape(newData))
          // this.graph.setMode(this.mode)
          this.graph.emit('canvas:click')
          // if (this.cmdPlugin) {
          //   this.cmdPlugin.initPlugin(this.graph)
          // }
          this.graph.fitView('both')
        }
      }
    }
  },
  destroyed() {
    window.removeEventListener('resize', this.resizeFunc)
    this.graph.getNodes().forEach(node => {
      node.getKeyShape().stopAnimate()
    })
  },
  mounted() {
    const width = this.$refs['canvas'].offsetWidth
    this.graph = new G6.Graph({
      plugins: [],
      container: this.$refs['canvas'],
      height: this.height,
      width: width,
      modes: {
        view: ['drag-canvas', 'zoom-canvas']
      },
      defaultEdge: {
        shape: 'flow-polyline-round'
      }
    })
    this.graph.saveXML = (createFile = true) => exportXML(this.graph.save(), this.processModel, createFile)
    this.graph.setMode('view')
    this.graph.data(this.initShape(this.data))
    this.graph.render()
    if (this.data && this.data.nodes) {
      this.graph.fitView(5)
    }
    this.initEvents()
    // console.warn('data', this.data)
  },
  methods: {
    initShape(data) {
      if (!data) {
        return data
      }
      const { nodes, edges, circulationHistory, currentNode } = data
      if (nodes) {
        let processNodes = []
        // const allSorts = nodes.map(node => parseInt(node.sort)).filter(item => !isNaN(item))
        const availableIndex = circulationHistory.findIndex(item => item.target === '' && item.source === '' && item.circulation === '结束')
        let availableHistory = availableIndex > -1 ? circulationHistory.slice(availableIndex) : circulationHistory
        let pastSorts = availableHistory.map(item => nodes.find(node => node.id === item.target)).map(node => node && parseInt(node.sort))
        availableHistory = availableHistory.filter((_, ind) => !isNaN(pastSorts[ind]))
        pastSorts = pastSorts.filter(item => !isNaN(item))
        // his.unshift(0)
        let lastSort = pastSorts[0]
        // console.warn('pastSorts', pastSorts, lastSort, availableHistory)
        while (lastSort > 0) {
          const workingSort = --lastSort
          const index = pastSorts.lastIndexOf(workingSort)
          // console.log('workingSort', workingSort, index, availableHistory[index])
          if (index > -1) {
            processNodes.push(availableHistory[index].target)
          } else {
            const node = nodes.filter(node => node.sort === `${workingSort}` && (node.clazz.includes('Gateway') || node.clazz.includes('start')))
            if (node.length > 0) {
              processNodes.push(node[0].id)
            }
          }
        }

        // 依次判断相邻节点是否有连线，如无则移出
        processNodes = processNodes.filter((item, ind) => {
          if (!processNodes[ind + 1]) {
            return true
          }
          const isLined = edges.some(edge => edge.source === processNodes[ind + 1] && edge.target === item)
          return isLined
        })

        // console.warn('edges', pastSorts, processNodes)
        return {
          nodes: nodes.map(node => {
            const isCurrent = currentNode[0] && currentNode[0].id === node.id
            // console.warn(node, node.id, processNodes.includes(node.id))
            return {
              ...node,
              shape: getShapeName(node.clazz, !isCurrent && !processNodes.includes(node.id)),
              style: isCurrent ? {} : processNodes.includes(node.id) ? {
                stroke: '#13ce66',
                fill: '#d0f5e0'
              } : {
                stroke: '#999',
                fill: '#eee'
              }
            }
          }),
          edges: edges.map(edge => {
            const { source, target } = edge
            const sourceIndex = processNodes.indexOf(source)
            const targetIndex = processNodes.indexOf(target)
            const edgeProcessed = sourceIndex > -1 && targetIndex > -1 && sourceIndex - targetIndex === 1
            const latestEdge = sourceIndex === 0 && targetIndex === -1 && currentNode[0] && currentNode[0].id === target
            if (edgeProcessed || latestEdge) {
              // console.warn('edge', edge, sourceIndex, targetIndex)
              return {
                ...edge,
                style: {
                  stroke: '#13ce66',
                  lineWidth: 2
                }
              }
            }
            return edge
          })
        }
      }
      return data
    },
    initEvents() {
      const page = this.$refs['canvas']
      const graph = this.graph
      const height = this.height - 1
      this.resizeFunc = () => {
        graph.changeSize(page.offsetWidth, height)
      }
      window.addEventListener('resize', this.resizeFunc)
    }
  }
}
</script>
<style lang="scss" scoped>
    .root{
        width: 100%;
        height: 100%;
        background-color: #fff;
        display: block;
    }
    .canvasPanel {
        flex: 0 0 auto;
        float: left;
        width:70%;
        background-color: #fff;
        border-bottom: 1px solid #E9E9E9;
    }
</style>

<style>
  .panelRow > div:nth-child(1) {
    line-height:18px
  }
</style>
