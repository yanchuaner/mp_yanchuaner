// ============================================================
// 微信登录页
// 点击按钮 → wx.login() → /api/mp/auth/wechat-login → 存储 token
// ============================================================

import { useEffect, useState } from 'react'
import {
  View,
  Text,
  Button,
  Checkbox,
  CheckboxGroup,
  Input,
  Label,
} from '@tarojs/components'
import Taro from '@tarojs/taro'
import Card from '@/components/Card'
import { useAuth } from '@/hooks/useAuth'
import './login.scss'

export default function LoginPage() {
  const { isLoggedIn, checking, error, login, devLogin } = useAuth()
  const [devUserId, setDevUserId] = useState('')
  const [privacyAccepted, setPrivacyAccepted] = useState(false)

  useEffect(() => {
    if (isLoggedIn) void Taro.switchTab({ url: '/pages/index/index' })
  }, [isLoggedIn])

  const handleLogin = async () => {
    if (!privacyAccepted) {
      Taro.showToast({ title: '请先阅读并同意隐私说明', icon: 'none' })
      return
    }
    const success = await login()
    if (!success) {
      Taro.showToast({ title: '登录失败，请查看页面提示', icon: 'none' })
    }
  }

  const handleDevLogin = async () => {
    if (!privacyAccepted) {
      Taro.showToast({ title: '请先阅读并同意隐私说明', icon: 'none' })
      return
    }
    const success = await devLogin(devUserId)
    if (!success) {
      Taro.showToast({ title: '模拟登录失败，请查看页面提示', icon: 'none' })
    }
  }

  if (isLoggedIn) return null

  return (
    <View className='login-page'>
      <View className='login-brand'>
        <View className='login-icon'>
          <Text className='login-icon-text'>燕</Text>
        </View>
        <Text className='login-title'>燕中校友汇</Text>
        <Text className='login-subtitle'>
          深圳市燕川中学校友服务平台
        </Text>
      </View>

      <View className='login-action'>
        <Card
          className='login-card'
          variant='glass'
          title='微信登录'
          description='登录后即可浏览动态、报名活动'
        >
          <View className='privacy-consent'>
            <CheckboxGroup
              onChange={event =>
                setPrivacyAccepted(event.detail.value.includes('accepted'))
              }
            >
              <Label className='privacy-checkbox-label'>
                <Checkbox
                  value='accepted'
                  checked={privacyAccepted}
                  color='#3656B0'
                />
                <Text className='privacy-consent-text'>我已阅读并同意</Text>
              </Label>
            </CheckboxGroup>
            <View
              className='privacy-link'
              onTap={() => Taro.navigateTo({ url: '/pages/privacy/privacy' })}
            >
              <Text className='privacy-link-text'>《隐私说明》</Text>
            </View>
          </View>
          <Button
            className='btn-primary login-btn'
            loading={checking}
            disabled={checking || !privacyAccepted}
            onTap={handleLogin}
          >
            <Text className='login-btn-text'>使用微信登录</Text>
          </Button>
          {MP_DEV_MOCK_LOGIN_ENABLED && (
            <View className='login-dev-tools'>
              <Input
                className='login-dev-input'
                value={devUserId}
                placeholder='开发测试用户 ID'
                disabled={checking}
                onInput={event => setDevUserId(event.detail.value)}
              />
              <Button
                className='login-dev-button'
                disabled={checking || !privacyAccepted || !devUserId.trim()}
                onTap={handleDevLogin}
              >
                开发模拟登录
              </Button>
            </View>
          )}
          {error && <Text className='login-error'>{error.message}</Text>}
        </Card>
      </View>

      <View className='login-footer'>
        <Text className='login-footer-text'>
          燕中校友会 · 公益服务项目
        </Text>
      </View>
    </View>
  )
}
