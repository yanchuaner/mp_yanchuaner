import { useCallback, useEffect, useState } from 'react'
import { Button, Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useAuth } from '@/hooks/useAuth'
import { registrationsApi, type ApiError } from '@/lib/api'
import type {
  EventRegistrationStatus,
  RegistrationListItem,
} from '@/lib/api-contract'
import { formatDateTime } from '@/lib/display'
import './registrations.scss'

const STATUS_LABELS: Record<EventRegistrationStatus, string> = {
  PENDING: '审核中',
  APPROVED: '已通过',
  REJECTED: '未通过',
  CANCELLED: '已取消',
}

export default function RegistrationsPage() {
  const { checking, isLoggedIn } = useAuth()
  const [items, setItems] = useState<RegistrationListItem[]>([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)

  const loadRegistrations = useCallback(async () => {
    setLoading(true)
    setError(null)
    const response = await registrationsApi.list()
    setLoading(false)
    if (!response.ok) {
      setError(response.error)
      return
    }
    setItems(response.data.items)
  }, [])

  useEffect(() => {
    if (checking) return
    if (!isLoggedIn) {
      void Taro.redirectTo({ url: '/pages/login/login' })
      return
    }
    void loadRegistrations()
  }, [checking, isLoggedIn, loadRegistrations])

  const openEvent = (id: string) => {
    void Taro.navigateTo({
      url: `/pages/event-detail/event-detail?id=${encodeURIComponent(id)}`,
    })
  }

  if (checking || !isLoggedIn || loading) {
    return (
      <View className='registrations-page page-state'>
        <Text className='state-text'>正在加载报名记录...</Text>
      </View>
    )
  }

  if (error) {
    return (
      <View className='registrations-page page-state'>
        <Text className='state-title'>报名记录加载失败</Text>
        <Text className='state-text'>{error.message}</Text>
        <Button className='state-button' onTap={loadRegistrations}>重新加载</Button>
      </View>
    )
  }

  if (items.length === 0) {
    return (
      <View className='registrations-page page-state'>
        <Text className='state-title'>暂无报名记录</Text>
        <Button
          className='state-button'
          onTap={() => Taro.switchTab({ url: '/pages/events/events' })}
        >
          浏览活动
        </Button>
      </View>
    )
  }

  return (
    <View className='registrations-page'>
      {items.map(item => (
        <View
          key={item.id}
          className='registration-item'
          hoverClass='registration-item-hover'
          onTap={() => openEvent(item.event.id)}
        >
          <View className='registration-heading'>
            <Text className='registration-title'>{item.event.title}</Text>
            <Text className={`status-tag status-tag-${item.status.toLowerCase()}`}>
              {STATUS_LABELS[item.status]}
            </Text>
          </View>
          <Text className='registration-meta'>
            {formatDateTime(item.event.eventDate)}
          </Text>
          <Text className='registration-meta'>{item.event.location || '地点待定'}</Text>
          <Text className='registration-created'>
            报名时间 {formatDateTime(item.createdAt)}
          </Text>
        </View>
      ))}
    </View>
  )
}
