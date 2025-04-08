<template>
  <div :class="{'has-logo':showLogo}">
    <logo v-if="showLogo" :collapse="isCollapse" />
    <el-scrollbar wrap-class="scrollbar-wrapper">
      <el-menu
        :default-active="activeMenu"
        :collapse="isCollapse"
        :background-color="variables.menuBg"
        :text-color="variables.menuText"
        :unique-opened="false"
        :active-text-color="variables.menuActiveText"
        :collapse-transition="false"
        mode="vertical"
      >
        <sidebar-item v-for="route in permission_routes" :key="route.path" :item="route" :base-path="route.path" />
      </el-menu>
    </el-scrollbar>
    <div class="version-bar"><a href="https://docs.qq.com/doc/DVHlJV0tBYm1pR21O" target="_blank">v{{ latestVersion || version }}</a></div>
  </div>
</template>

<script>
import { mapGetters } from 'vuex'
import Logo from './Logo'
import SidebarItem from './SidebarItem'
import variables from '@/styles/variables.scss'

export default {
  components: { SidebarItem, Logo },
  data() {
    return {
      latestVersion: ''
    }
  },
  computed: {
    ...mapGetters([
      'permission_routes',
      'sidebar'
    ]),
    activeMenu() {
      const route = this.$route
      const { meta, path } = route
      // if set path, the sidebar will highlight the path you set
      if (meta.activeMenu) {
        return meta.activeMenu
      }
      return path
    },
    showLogo() {
      return this.$store.state.settings.sidebarLogo
    },
    variables() {
      return variables
    },
    version() {
      return process.env.VUE_APP_VERSION
    },
    isCollapse() {
      return !this.sidebar.opened
    }
  },
  created() {
    fetch('https://iesi-version.deno.dev')
      .then(response => response.json())
      .then(data => {
        this.latestVersion = data.APP_VERSION
      })
      .catch(error => {
        console.error('Error fetching version:', error)
      })
  }
}
</script>

<style scoped>
  .version-bar {
    position: absolute;
    bottom: 0;
    left: 0;
    right: 0;
    text-align: center;
    line-height: 40px;
    height: 40px;
    background-color: #2b2f3a;
    color: #fff;
    font-size: 14px;
  }
</style>
