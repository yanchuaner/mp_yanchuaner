import { useCallback, useEffect, useState } from 'react'
import { Button, Image, Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useAuth } from '@/hooks/useAuth'
import { eventsApi, type ApiError } from '@/lib/api'
import type { EventListItem, Pagination } from '@/lib/api-contract'
import { formatDateTime, resolveMediaUrl } from '@/lib/display'
import './events.scss'

const PAGE_SIZE = 10

export default function EventsPage() {
  const { checking, isLoggedIn } = useAuth()
  const [items, setItems] = useState<EventListItem[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)

  const loadEvents = useCallback(async (page: number, append: boolean) => {
    if (append) setLoadingMore(true)
    else setLoading(true)
    setError(null)

    const response = await eventsApi.list(page, PAGE_SIZE)
    if (append) setLoadingMore(false)
    else setLoading(false)

    if (!response.ok) {
      setError(response.error)
      return
    }

    setItems(current => append ? [...current, ...response.data.items] : response.data.items)
    setPagination(response.data.pagination)
  }, [])

  useEffect(() => {
    if (checking) return
    if (!isLoggedIn) {
      void Taro.navigateTo({ url: '/pages/login/login' })
      return
    }
    void loadEvents(1, false)
  }, [checking, isLoggedIn, loadEvents])

  const openDetail = (id: string) => {
    void Taro.navigateTo({
      url: `/pages/event-detail/event-detail?id=${encodeURIComponent(id)}`,
    })
  }

  if (checking || !isLoggedIn || loading) {
    return (
      <View className='events-page page-state'>
        <Text className='state-text'>正在加载活动...</Text>
      </View>
    )
  }

  if (error && items.length === 0) {
    return (
      <View className='events-page page-state'>
        <Text className='state-title'>活动加载失败</Text>
        <Text className='state-text'>{error.message}</Text>
        <Button className='state-button' onTap={() => loadEvents(1, false)}>重新加载</Button>
      </View>
    )
  }

  if (items.length === 0) {
    return (
      <View className='events-page page-state'>
        <Text className='state-title'>暂无活动</Text>
      </View>
    )
  }

  const hasMore = pagination ? items.length < pagination.total : false

  return (
    <View className='events-page'>
      <View className='event-list'>
        {items.map(event => {
          const coverImage = resolveMediaUrl(event.coverImage)
          return (
            <View
              key={event.id}
              className='event-item'
              hoverClass='event-item-hover'
              onTap={() => openDetail(event.id)}
            >
              {coverImage ? (
                <Image
                  className='event-cover'
                  src={coverImage}
                  mode='aspectFill'
                  lazyLoad
                />
              ) : (
                <View className='event-cover event-cover-placeholder'>
                  <Text className='event-cover-mark'>活动</Text>
                </View>
              )}
              <View className='event-copy'>
                <Text className='event-title'>{event.title}</Text>
                <Text className='event-meta'>{formatDateTime(event.eventDate)}</Text>
                <Text className='event-meta'>{event.location || '地点待定'}</Text>
                <View className='event-capacity'>
                  <Text className='capacity-text'>已报名 {event.registrationCount} 人</Text>
                  <Text className={`capacity-text ${event.remainingSlots === 0 ? 'capacity-full' : ''}`}>
                    {event.remainingSlots === null
                      ? '不限名额'
                      : event.remainingSlots === 0
                        ? '名额已满'
                        : `剩余 ${event.remainingSlots} 个名额`}
                  </Text>
                </View>
              </View>
            </View>
          )
        })}
      </View>

      {error && <Text className='list-error'>{error.message}</Text>}
      {hasMore && (
        <Button
          className='load-more-button'
          loading={loadingMore}
          disabled={loadingMore}
          onTap={() => loadEvents((pagination?.page || 1) + 1, true)}
        >
          加载更多
        </Button>
      )}
      {!hasMore && <Text className='list-end'>已显示全部活动</Text>}
    </View>
  )
}
