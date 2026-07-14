import { useCallback, useEffect, useState } from 'react'
import { Button, Image, Text, View } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useAuth } from '@/hooks/useAuth'
import { newsApi, type ApiError } from '@/lib/api'
import type { NewsDetail } from '@/lib/api-contract'
import { formatDate, resolveMediaUrl } from '@/lib/display'
import './news-detail.scss'

export default function NewsDetailPage() {
  const router = useRouter()
  const id = typeof router.params.id === 'string' ? router.params.id : ''
  const { checking, isLoggedIn } = useAuth()
  const [news, setNews] = useState<NewsDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState<ApiError | null>(null)

  const loadNews = useCallback(async () => {
    if (!id) {
      setLoading(false)
      setError({ code: 'CLIENT_INVALID_ROUTE', message: '动态链接无效' })
      return
    }

    setLoading(true)
    setError(null)
    const response = await newsApi.detail(id)
    setLoading(false)
    if (!response.ok) {
      setError(response.error)
      return
    }
    setNews(response.data.news)
  }, [id])

  useEffect(() => {
    if (checking) return
    if (!isLoggedIn) {
      void Taro.redirectTo({ url: '/pages/login/login' })
      return
    }
    void loadNews()
  }, [checking, isLoggedIn, loadNews])

  if (checking || !isLoggedIn || loading) {
    return (
      <View className='news-detail-page detail-state'>
        <Text className='state-text'>正在加载动态...</Text>
      </View>
    )
  }

  if (!news) {
    return (
      <View className='news-detail-page detail-state'>
        <Text className='state-title'>无法打开动态</Text>
        <Text className='state-text'>{error?.message || '该动态不存在'}</Text>
        <Button className='state-button' onTap={loadNews}>重新加载</Button>
      </View>
    )
  }

  const imageUrl = resolveMediaUrl(news.imageUrl)

  return (
    <View className='news-detail-page'>
      <Text className='detail-title'>{news.title}</Text>
      <Text className='detail-date'>
        {formatDate(news.publishedAt || news.createdAt)}
      </Text>
      {imageUrl && (
        <Image className='detail-image' src={imageUrl} mode='widthFix' />
      )}
      {news.summary && <Text className='detail-summary'>{news.summary}</Text>}
      <Text className='detail-content' userSelect>{news.content}</Text>
    </View>
  )
}
