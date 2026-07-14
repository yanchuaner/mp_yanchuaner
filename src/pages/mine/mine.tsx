// ============================================================
// 我的页 - 账号状态与常用服务
// ============================================================

import { View, Text, Button } from '@tarojs/components'
import Taro, { useDidShow } from '@tarojs/taro'
import { useEffect, useState } from 'react'
import Card from '@/components/Card'
import { useAuth } from '@/hooks/useAuth'
import { accountApi } from '@/lib/api'
import './mine.scss'

export default function MinePage() {
  const { phase, isLoggedIn, checking, user, refresh, logout } = useAuth()
  const [ready, setReady] = useState(false)
  const [deleting, setDeleting] = useState(false)

  useDidShow(() => {
    setReady(true)
    void refresh()
  })

  useEffect(() => {
    if (ready && !checking && !isLoggedIn) {
      void Taro.redirectTo({ url: '/pages/login/login' })
    }
  }, [checking, isLoggedIn, ready])

  if (!ready || checking) {
    return null
  }

  if (!isLoggedIn) {
    return null
  }

  const handleLogout = () => {
    Taro.showModal({
      title: '退出登录',
      content: '确定要退出吗？退出后需重新微信授权登录',
      confirmColor: '#3656B0',
      success: (res) => {
        if (res.confirm) {
          logout()
          Taro.redirectTo({ url: '/pages/login/login' })
        }
      },
    })
  }

  const handleAccountDeletion = async () => {
    if (deleting) return
    const confirmation = await Taro.showModal({
      title: '注销账号',
      content: '注销后账号和业务资料将删除或去标识化，且无法恢复。确认继续吗？',
      confirmText: '确认注销',
      confirmColor: '#B91C1C',
    })
    if (!confirmation.confirm) return

    setDeleting(true)
    const response = await accountApi.delete()
    setDeleting(false)
    if (!response.ok) {
      await Taro.showModal({
        title: '注销失败',
        content: response.error.message,
        showCancel: false,
      })
      return
    }

    logout()
    await Taro.switchTab({ url: '/pages/index/index' })
    Taro.showToast({ title: '账号已注销', icon: 'success' })
  }

  return (
    <View className='mine-page'>
      <View className='mine-header'>
        <View className='header-bg' />
        <View className='mine-avatar'>
          <Text className='avatar-text'>燕</Text>
        </View>
        <Text className='mine-name'>{user?.name || '校友'}，你好</Text>
        <Text className='mine-subtitle'>
          {phase === 'VERIFIED'
            ? '身份已认证'
            : phase === 'PENDING'
              ? '认证资料审核中'
              : phase === 'REJECTED'
                ? '认证未通过，请重新提交'
                : '完成认证后可使用更多服务'}
        </Text>
      </View>

      <View className='mine-content'>
        <Card className='mine-section' padding='none'>
          <View
            className='mine-item'
            hoverClass='mine-item-hover'
            onTap={() => Taro.navigateTo({ url: '/pages/verification/verification' })}
          >
            <Text className='mine-item-icon mine-item-icon-green'>证</Text>
            <Text className='mine-item-label'>身份认证</Text>
            <Text className={`mine-item-meta mine-item-meta-${phase.toLowerCase()}`}>
              {phase === 'VERIFIED'
                ? '已认证'
                : phase === 'PENDING'
                  ? '审核中'
                  : phase === 'REJECTED'
                    ? '未通过'
                    : '待提交'}
            </Text>
            <Text className='mine-item-arrow'>›</Text>
          </View>
          <View
            className='mine-item'
            hoverClass='mine-item-hover'
            onTap={() => Taro.navigateTo({ url: '/pages/profile/profile' })}
          >
            <Text className='mine-item-icon mine-item-icon-blue'>档</Text>
            <Text className='mine-item-label'>个人资料</Text>
            <Text className='mine-item-arrow'>›</Text>
          </View>
          <View
            className='mine-item'
            hoverClass='mine-item-hover'
            onTap={() => Taro.navigateTo({ url: '/pages/registrations/registrations' })}
          >
            <Text className='mine-item-icon mine-item-icon-cyan'>单</Text>
            <Text className='mine-item-label'>报名记录</Text>
            <Text className='mine-item-arrow'>›</Text>
          </View>
          <View
            className='mine-item'
            hoverClass='mine-item-hover'
            onTap={() => Taro.navigateTo({ url: '/pages/privacy/privacy' })}
          >
            <Text className='mine-item-icon mine-item-icon-slate'>隐</Text>
            <Text className='mine-item-label'>隐私说明</Text>
            <Text className='mine-item-arrow'>›</Text>
          </View>
          <View
            className='mine-item mine-item-danger'
            hoverClass='mine-item-hover'
            onTap={handleAccountDeletion}
          >
            <Text className='mine-item-icon mine-item-icon-danger'>销</Text>
            <Text className='mine-item-label'>注销账号</Text>
            {deleting && <Text className='mine-item-meta'>处理中</Text>}
            <Text className='mine-item-arrow'>›</Text>
          </View>
        </Card>

        <View className='mine-logout'>
          <Button className='btn-secondary logout-btn' onTap={handleLogout}>
            <Text className='logout-btn-text'>退出登录</Text>
          </Button>
        </View>
      </View>

      <View className='mine-footer'>
        <Text className='footer-text'>
          燕中校友会 · 公益服务项目
        </Text>
      </View>
    </View>
  )
}
