import { useCallback, useEffect, useState } from 'react'
import { Button, Image, Input, Text, Textarea, View } from '@tarojs/components'
import Taro, { useRouter } from '@tarojs/taro'
import { useAuth } from '@/hooks/useAuth'
import { eventsApi, type ApiError } from '@/lib/api'
import type {
  EventDetail,
  EventRegistrationStatus,
} from '@/lib/api-contract'
import { formatDateTime, resolveMediaUrl } from '@/lib/display'
import './event-detail.scss'

const STATUS_LABELS: Record<EventRegistrationStatus, string> = {
  PENDING: '报名审核中',
  APPROVED: '报名成功',
  REJECTED: '报名未通过',
  CANCELLED: '报名已取消',
}

export default function EventDetailPage() {
  const router = useRouter()
  const id = typeof router.params.id === 'string' ? router.params.id : ''
  const { phase, checking, isLoggedIn, isVerified } = useAuth()
  const [event, setEvent] = useState<EventDetail | null>(null)
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [contact, setContact] = useState('')
  const [message, setMessage] = useState('')
  const [error, setError] = useState<ApiError | null>(null)

  const loadEvent = useCallback(async () => {
    if (!id) {
      setLoading(false)
      setError({ code: 'CLIENT_INVALID_ROUTE', message: '活动参数无效' })
      return
    }

    setLoading(true)
    setError(null)
    const response = await eventsApi.detail(id)
    setLoading(false)
    if (!response.ok) {
      setError(response.error)
      return
    }
    setEvent(response.data.event)
  }, [id])

  useEffect(() => {
    if (checking) return
    if (!isLoggedIn) {
      void Taro.redirectTo({ url: '/pages/login/login' })
      return
    }
    void loadEvent()
  }, [checking, isLoggedIn, loadEvent])

  const handleRegister = async () => {
    if (!isVerified || !event) return
    if (event.remainingSlots === 0) {
      Taro.showToast({ title: '活动名额已满', icon: 'none' })
      return
    }

    setSubmitting(true)
    setError(null)
    const response = await eventsApi.register(event.id, {
      contact: contact.trim() || null,
      message: message.trim() || null,
    })
    setSubmitting(false)

    if (!response.ok) {
      setError(response.error)
      Taro.showToast({ title: response.error.message, icon: 'none' })
      return
    }

    await loadEvent()
    Taro.showToast({ title: '报名已提交', icon: 'success' })
  }

  const handleCancel = async () => {
    if (!event) return
    const confirmation = await Taro.showModal({
      title: '取消报名',
      content: '确定取消本次活动报名吗？',
      confirmColor: '#B91C1C',
    })
    if (!confirmation.confirm) return

    setSubmitting(true)
    setError(null)
    const response = await eventsApi.cancelRegistration(event.id)
    setSubmitting(false)

    if (!response.ok) {
      setError(response.error)
      Taro.showToast({ title: response.error.message, icon: 'none' })
      return
    }

    await loadEvent()
    Taro.showToast({ title: '报名已取消', icon: 'success' })
  }

  if (checking || !isLoggedIn || loading) {
    return (
      <View className='event-detail-page detail-state'>
        <Text className='state-text'>正在加载活动...</Text>
      </View>
    )
  }

  if (!event) {
    return (
      <View className='event-detail-page detail-state'>
        <Text className='state-title'>无法打开活动</Text>
        <Text className='state-text'>{error?.message || '活动不存在'}</Text>
        <Button className='state-button' onTap={loadEvent}>重新加载</Button>
      </View>
    )
  }

  const activeRegistration =
    event.registrationStatus === 'PENDING' ||
    event.registrationStatus === 'APPROVED'
  const eventStart = new Date(event.eventDate).getTime()
  const registrationClosed =
    Number.isFinite(eventStart) && eventStart <= Date.now()
  const canRegister =
    isVerified &&
    !registrationClosed &&
    (event.registrationStatus === null ||
      event.registrationStatus === 'CANCELLED')
  const coverImage = resolveMediaUrl(event.coverImage)

  return (
    <View className='event-detail-page'>
      {coverImage && (
        <Image className='event-cover' src={coverImage} mode='aspectFill' />
      )}

      <View className='event-main'>
        <Text className='event-title'>{event.title}</Text>
        {event.summary && <Text className='event-summary'>{event.summary}</Text>}

        <View className='event-facts'>
          <View className='fact-row'>
            <Text className='fact-label'>开始时间</Text>
            <Text className='fact-value'>{formatDateTime(event.eventDate)}</Text>
          </View>
          {event.endDate && (
            <View className='fact-row'>
              <Text className='fact-label'>结束时间</Text>
              <Text className='fact-value'>{formatDateTime(event.endDate)}</Text>
            </View>
          )}
          <View className='fact-row'>
            <Text className='fact-label'>活动地点</Text>
            <Text className='fact-value'>{event.location || '地点待定'}</Text>
          </View>
          <View className='fact-row'>
            <Text className='fact-label'>报名情况</Text>
            <Text className='fact-value'>
              已报名 {event.registrationCount} 人
              {event.remainingSlots === null
                ? '，不限名额'
                : `，剩余 ${event.remainingSlots} 个名额`}
            </Text>
          </View>
        </View>

        <View className='event-content-section'>
          <Text className='section-title'>活动详情</Text>
          <Text className='event-content' userSelect>{event.content}</Text>
        </View>
      </View>

      <View className='registration-panel'>
        <Text className='section-title'>活动报名</Text>

        {registrationClosed && (
          <View className='registration-closed'>
            <Text className='registration-closed-text'>报名已截止</Text>
          </View>
        )}

        {!registrationClosed && !isVerified && (
          <View className='registration-notice'>
            <Text className='notice-title'>完成身份认证后可报名</Text>
            <Text className='notice-text'>
              {phase === 'PENDING'
                ? '你的认证申请正在审核。'
                : phase === 'REJECTED'
                  ? '请修改认证资料后重新提交。'
                  : '当前账号尚未完成身份认证。'}
            </Text>
            <Button
              className='verify-button'
              onTap={() => Taro.navigateTo({ url: '/pages/verification/verification' })}
            >
              查看身份认证
            </Button>
          </View>
        )}

        {isVerified && event.registrationStatus && (
          <View className={`registration-status registration-status-${event.registrationStatus.toLowerCase()}`}>
            <Text className='registration-status-text'>
              {STATUS_LABELS[event.registrationStatus]}
            </Text>
          </View>
        )}

        {!registrationClosed && activeRegistration && (
          <Button
            className='cancel-button'
            loading={submitting}
            disabled={submitting}
            onTap={handleCancel}
          >
            取消报名
          </Button>
        )}

        {canRegister && (
          <View className='registration-form'>
            <Text className='field-label'>联系方式（选填）</Text>
            <Input
              className='form-input'
              value={contact}
              maxlength={128}
              disabled={submitting}
              placeholder='微信号、手机号或邮箱'
              onInput={inputEvent => setContact(inputEvent.detail.value)}
            />

            <Text className='field-label'>留言（选填）</Text>
            <Textarea
              className='form-textarea'
              value={message}
              maxlength={500}
              disabled={submitting}
              placeholder='给活动组织者的留言'
              onInput={inputEvent => setMessage(inputEvent.detail.value)}
            />

            <Button
              className='btn-primary register-button'
              loading={submitting}
              disabled={submitting || event.remainingSlots === 0}
              onTap={handleRegister}
            >
              {event.remainingSlots === 0 ? '名额已满' : '确认报名'}
            </Button>
          </View>
        )}

        {error && <Text className='action-error'>{error.message}</Text>}
      </View>
    </View>
  )
}
