// ============================================================
// 首页 - 品牌信息与核心服务入口
// ============================================================

import { View, Text } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { ActionCard } from '@/components/Card'
import { useAuth } from '@/hooks/useAuth'
import './index.scss'

export default function IndexPage() {
  const { checking, isLoggedIn } = useAuth()

  const openProtected = (url: string, tab = false) => {
    if (checking) return
    if (!isLoggedIn) {
      void Taro.navigateTo({ url: '/pages/login/login' })
      return
    }
    if (tab) {
      void Taro.switchTab({ url })
    } else {
      void Taro.navigateTo({ url })
    }
  }

  // 等待检查登录状态
  if (checking) {
    return (
      <View className='index-loading'>
        <View className='loading-spinner' />
        <Text className='loading-text'>正在进入燕中校友汇...</Text>
      </View>
    )
  }

  return (
    <View className='index-page'>
      <View className='index-header'>
        <View className='header-bg' />
        <Text className='header-kicker'>深圳市燕川中学</Text>
        <Text className='header-title'>燕中校友汇</Text>
        <Text className='header-subtitle'>连接同窗，服务校友</Text>
      </View>

      <View className='index-content'>
        <View className='index-quick-grid'>
          <View className='quick-item-shell'>
            <ActionCard
              className='quick-item'
              icon='讯'
              label='校友动态'
              tone='blue'
              onTap={() => openProtected('/pages/news/news')}
            />
          </View>
          <View className='quick-item-shell'>
            <ActionCard
              className='quick-item'
              icon='聚'
              label='活动报名'
              tone='cyan'
              onTap={() => openProtected('/pages/events/events', true)}
            />
          </View>
          <View className='quick-item-shell'>
            <ActionCard
              className='quick-item'
              icon='证'
              label='身份认证'
              tone='green'
              onTap={() => openProtected('/pages/verification/verification')}
            />
          </View>
          <View className='quick-item-shell'>
            <ActionCard
              className='quick-item'
              icon='我'
              label='个人中心'
              tone='slate'
              onTap={() => openProtected('/pages/mine/mine', true)}
            />
          </View>
        </View>
      </View>

      <View className='index-footer'>
        <Text className='footer-text'>
          燕中校友会 · 公益服务项目
        </Text>
      </View>
    </View>
  )
}
