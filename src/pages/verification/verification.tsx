import { useCallback, useEffect, useState } from 'react'
import { Button, Input, Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import Card from '@/components/Card'
import { useAuth } from '@/hooks/useAuth'
import { verificationApi, type ApiError } from '@/lib/api'
import type {
  IdentityType,
  VerificationData,
  VerificationRequest,
  VerificationSubmission,
} from '@/lib/api-contract'
import './verification.scss'

const IDENTITY_OPTIONS: Array<{ value: IdentityType; label: string }> = [
  { value: 'ALUMNI', label: '毕业校友' },
  { value: 'STUDENT', label: '在校生' },
  { value: 'TEACHER', label: '教师' },
]

const IDENTITY_LABELS: Record<IdentityType, string> = {
  ALUMNI: '毕业校友',
  STUDENT: '在校生',
  TEACHER: '教师',
}

function RequestSummary({ request }: { request: VerificationRequest }) {
  return (
    <View className='verification-summary'>
      <View className='summary-row'>
        <Text className='summary-label'>申请身份</Text>
        <Text className='summary-value'>{IDENTITY_LABELS[request.identityType]}</Text>
      </View>
      <View className='summary-row'>
        <Text className='summary-label'>姓名</Text>
        <Text className='summary-value'>{request.name}</Text>
      </View>
      {request.graduationClass && (
        <View className='summary-row'>
          <Text className='summary-label'>毕业年份</Text>
          <Text className='summary-value'>{request.graduationClass}</Text>
        </View>
      )}
      {request.className && (
        <View className='summary-row'>
          <Text className='summary-label'>班级</Text>
          <Text className='summary-value'>{request.className} 班</Text>
        </View>
      )}
      {request.teacherPosition && (
        <View className='summary-row'>
          <Text className='summary-label'>职位</Text>
          <Text className='summary-value'>{request.teacherPosition}</Text>
        </View>
      )}
    </View>
  )
}

export default function VerificationPage() {
  const { checking, isLoggedIn, user, refresh } = useAuth()
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [data, setData] = useState<VerificationData | null>(null)
  const [error, setError] = useState<ApiError | null>(null)
  const [identityType, setIdentityType] = useState<IdentityType>(
    user?.identityType || 'ALUMNI',
  )
  const [name, setName] = useState(user?.name || '')
  const [graduationClass, setGraduationClass] = useState('')
  const [className, setClassName] = useState('')
  const [teacherPosition, setTeacherPosition] = useState('')

  const loadVerification = useCallback(async () => {
    setLoading(true)
    setError(null)
    const response = await verificationApi.get()
    setLoading(false)

    if (!response.ok) {
      setError(response.error)
      return
    }

    setData(response.data)
    const request = response.data.request
    if (request) {
      setIdentityType(request.identityType)
      setName(request.name)
      setGraduationClass(request.graduationClass || '')
      setClassName(request.className || '')
      setTeacherPosition(request.teacherPosition || '')
    }
  }, [])

  useEffect(() => {
    if (checking) return
    if (!isLoggedIn) {
      void Taro.redirectTo({ url: '/pages/login/login' })
      return
    }
    void loadVerification()
  }, [checking, isLoggedIn, loadVerification])

  const selectIdentity = (value: IdentityType) => {
    if (submitting) return
    setIdentityType(value)
    if (value === 'TEACHER') {
      setGraduationClass('')
      setClassName('')
    } else {
      setTeacherPosition('')
    }
  }

  const handleSubmit = async () => {
    const normalizedName = name.trim()
    if (!normalizedName) {
      Taro.showToast({ title: '请填写姓名', icon: 'none' })
      return
    }

    let submission: VerificationSubmission
    if (identityType === 'TEACHER') {
      const normalizedPosition = teacherPosition.trim()
      if (!normalizedPosition) {
        Taro.showToast({ title: '请填写教师职位', icon: 'none' })
        return
      }
      submission = {
        identityType,
        name: normalizedName,
        graduationClass: null,
        className: null,
        teacherPosition: normalizedPosition,
      }
    } else {
      const normalizedYear = graduationClass.trim()
      const normalizedClass = className.trim()
      if (!/^20\d{2}$/.test(normalizedYear) || Number(normalizedYear) < 2025) {
        Taro.showToast({ title: '请填写有效的毕业年份', icon: 'none' })
        return
      }
      if (normalizedClass && !/^[1-9]\d?$/.test(normalizedClass)) {
        Taro.showToast({ title: '班级需为 1-99 的数字', icon: 'none' })
        return
      }
      submission = {
        identityType,
        name: normalizedName,
        graduationClass: normalizedYear,
        className: normalizedClass || null,
        teacherPosition: null,
      }
    }

    setSubmitting(true)
    setError(null)
    const response = await verificationApi.submit(submission)
    setSubmitting(false)

    if (!response.ok) {
      setError(response.error)
      Taro.showToast({ title: response.error.message, icon: 'none' })
      return
    }

    setData(response.data)
    await refresh()
    Taro.showToast({ title: '申请已提交', icon: 'success' })
  }

  if (checking || !isLoggedIn || loading) {
    return (
      <View className='verification-page verification-loading'>
        <Text className='loading-text'>正在加载认证状态...</Text>
      </View>
    )
  }

  const verificationStatus = data?.verificationStatus || 'NOT_SUBMITTED'
  const request = data?.request || null
  const canSubmit =
    verificationStatus === 'NOT_SUBMITTED' || verificationStatus === 'REJECTED'

  return (
    <View className='verification-page'>
      <View className={`status-panel status-panel-${verificationStatus.toLowerCase()}`}>
        <Text className='status-kicker'>认证状态</Text>
        <Text className='status-title'>
          {verificationStatus === 'VERIFIED'
            ? '身份认证已通过'
            : verificationStatus === 'PENDING'
              ? '申请正在审核'
              : verificationStatus === 'REJECTED'
                ? '申请未通过'
                : '尚未提交认证'}
        </Text>
        <Text className='status-description'>
          {verificationStatus === 'VERIFIED'
            ? '你的认证身份已生效。'
            : verificationStatus === 'PENDING'
              ? '申请由管理员人工审核，审核完成后状态会更新。'
              : verificationStatus === 'REJECTED'
                ? '请核对信息后重新提交，申请仍由管理员人工审核。'
                : '所有身份申请均由管理员人工审核。'}
        </Text>
      </View>

      {request && !canSubmit && (
        <Card className='verification-section'>
          <Text className='section-title'>已提交信息</Text>
          <RequestSummary request={request} />
        </Card>
      )}

      {verificationStatus === 'REJECTED' && request?.adminNote && (
        <View className='review-note'>
          <Text className='review-note-label'>审核备注</Text>
          <Text className='review-note-content'>{request.adminNote}</Text>
        </View>
      )}

      {canSubmit && (
        <Card className='verification-section'>
          <Text className='section-title'>认证资料</Text>

          <Text className='field-label'>身份</Text>
          <View className='identity-selector'>
            {IDENTITY_OPTIONS.map(option => (
              <View
                key={option.value}
                className={`identity-option ${
                  identityType === option.value ? 'identity-option-active' : ''
                }`}
                hoverClass='identity-option-hover'
                onTap={() => selectIdentity(option.value)}
              >
                <Text className='identity-option-text'>{option.label}</Text>
              </View>
            ))}
          </View>

          <Text className='field-label'>姓名</Text>
          <Input
            className='form-input'
            value={name}
            maxlength={64}
            disabled={submitting}
            placeholder='请输入真实姓名'
            onInput={event => setName(event.detail.value)}
          />

          {identityType === 'TEACHER' ? (
            <>
              <Text className='field-label'>职位</Text>
              <Input
                className='form-input'
                value={teacherPosition}
                maxlength={50}
                disabled={submitting}
                placeholder='例如：数学教师'
                onInput={event => setTeacherPosition(event.detail.value)}
              />
            </>
          ) : (
            <>
              <Text className='field-label'>毕业或预计毕业年份</Text>
              <Input
                className='form-input'
                value={graduationClass}
                type='number'
                maxlength={4}
                disabled={submitting}
                placeholder='例如：2025'
                onInput={event => setGraduationClass(event.detail.value)}
              />

              <Text className='field-label'>班级（选填）</Text>
              <Input
                className='form-input'
                value={className}
                type='number'
                maxlength={2}
                disabled={submitting}
                placeholder='例如：1'
                onInput={event => setClassName(event.detail.value)}
              />
            </>
          )}

          {error && <Text className='form-error'>{error.message}</Text>}
          <Button
            className='btn-primary submit-button'
            loading={submitting}
            disabled={submitting}
            onTap={handleSubmit}
          >
            提交审核
          </Button>
        </Card>
      )}

      {!canSubmit && error && <Text className='page-error'>{error.message}</Text>}
    </View>
  )
}
