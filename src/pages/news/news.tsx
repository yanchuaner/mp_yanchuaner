import { useCallback, useEffect, useState } from 'react'
import { Button, Image, Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import { useAuth } from '@/hooks/useAuth'
import { newsApi, type ApiError } from '@/lib/api'
import type { NewsListItem, Pagination } from '@/lib/api-contract'
import { formatDate, resolveMediaUrl } from '@/lib/display'
import './news.scss'

const PAGE_SIZE = 10

export default function NewsPage() {
  const { checking, isLoggedIn } = useAuth()
  const [items, setItems] = useState<NewsListItem[]>([])
  const [pagination, setPagination] = useState<Pagination | null>(null)
  const [loading, setLoading] = useState(true)
  const [loadingMore, setLoadingMore] = useState(false)
  const [error, setError] = useState<ApiError | null>(null)

  const loadNews = useCallback(async (page: number, append: boolean) => {
    if (append) setLoadingMore(true)
    else setLoading(true)
    setError(null)

    const response = await newsApi.list(page, PAGE_SIZE)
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
    void loadNews(1, false)
  }, [checking, isLoggedIn, loadNews])

  const openDetail = (id: string) => {
    void Taro.navigateTo({
      url: `/pages/news-detail/news-detail?id=${encodeURIComponent(id)}`,
    })
  }

  if (checking || !isLoggedIn || loading) {
    return (
      <View className='news-page page-state'>
        <Text className='state-text'>正在加载校友动态...</Text>
      </View>
    )
  }

  if (error && items.length === 0) {
    return (
      <View className='news-page page-state'>
        <Text className='state-title'>动态加载失败</Text>
        <Text className='state-text'>{error.message}</Text>
        <Button className='state-button' onTap={() => loadNews(1, false)}>重新加载</Button>
      </View>
    )
  }

  if (items.length === 0) {
    return (
      <View className='news-page page-state'>
        <Text className='state-title'>暂无校友动态</Text>
      </View>
    )
  }

  const hasMore = pagination ? items.length < pagination.total : false

  return (
    <View className='news-page'>
      <View className='news-list'>
        {items.map(item => {
          const imageUrl = resolveMediaUrl(item.imageUrl)
          return (
            <View
              key={item.id}
              className='news-item'
              hoverClass='news-item-hover'
              onTap={() => openDetail(item.id)}
            >
              {imageUrl ? (
                <Image
                  className='news-image'
                  src={imageUrl}
                  mode='aspectFill'
                  lazyLoad
                />
              ) : (
                <View className='news-image news-image-placeholder'>
                  <Text className='placeholder-day'>
                    {formatDate(item.publishedAt || item.createdAt).slice(-2)}
                  </Text>
                  <Text className='placeholder-month'>
                    {formatDate(item.publishedAt || item.createdAt).slice(0, 7)}
                  </Text>
                </View>
              )}
              <View className='news-copy'>
                <Text className='news-title'>{item.title}</Text>
                {item.summary && <Text className='news-summary'>{item.summary}</Text>}
                <Text className='news-date'>
                  {formatDate(item.publishedAt || item.createdAt)}
                </Text>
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
          onTap={() => loadNews((pagination?.page || 1) + 1, true)}
        >
          加载更多
        </Button>
      )}
      {!hasMore && <Text className='list-end'>已显示全部动态</Text>}
    </View>
  )
}
