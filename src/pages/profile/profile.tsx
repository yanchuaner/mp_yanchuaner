import { useCallback, useEffect, useState } from 'react'
import { Button, Input, Switch, Text, View } from '@tarojs/components'
import Taro from '@tarojs/taro'
import Card from '@/components/Card'
import { useAuth } from '@/hooks/useAuth'
import { profileApi, type ApiError } from '@/lib/api'
import type {
  ContactVisibility,
  IdentityType,
  ProfilePatch,
  ProfileUser,
  VerificationStatus,
} from '@/lib/api-contract'
import './profile.scss'

const IDENTITY_LABELS: Record<IdentityType, string> = {
  ALUMNI: '毕业校友',
  STUDENT: '在校生',
  TEACHER: '教师',
}

const STATUS_LABELS: Record<VerificationStatus, string> = {
  NOT_SUBMITTED: '未提交认证',
  PENDING: '审核中',
  VERIFIED: '已认证',
  REJECTED: '认证未通过',
}

interface ProfileForm {
  contact: string
  city: string
  university: string
  major: string
  industry: string
  contactVisibility: ContactVisibility
}

const EMPTY_FORM: ProfileForm = {
  contact: '',
  city: '',
  university: '',
  major: '',
  industry: '',
  contactVisibility: 'PRIVATE',
}

function toForm(user: ProfileUser): ProfileForm {
  return {
    contact: user.contact || '',
    city: user.city || '',
    university: user.university || '',
    major: user.major || '',
    industry: user.industry || '',
    contactVisibility: user.contactVisibility,
  }
}

export default function ProfilePage() {
  const { checking, isLoggedIn } = useAuth()
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [user, setUser] = useState<ProfileUser | null>(null)
  const [form, setForm] = useState<ProfileForm>(EMPTY_FORM)
  const [error, setError] = useState<ApiError | null>(null)

  const loadProfile = useCallback(async () => {
    setLoading(true)
    setError(null)
    const response = await profileApi.get()
    setLoading(false)

    if (!response.ok) {
      setError(response.error)
      return
    }

    setUser(response.data.user)
    setForm(toForm(response.data.user))
  }, [])

  useEffect(() => {
    if (checking) return
    if (!isLoggedIn) {
      void Taro.redirectTo({ url: '/pages/login/login' })
      return
    }
    void loadProfile()
  }, [checking, isLoggedIn, loadProfile])

  const updateField = (field: keyof ProfileForm, value: string) => {
    setForm(current => ({ ...current, [field]: value }))
  }

  const handleSave = async () => {
    const patch: ProfilePatch = {
      contact: form.contact.trim() || null,
      city: form.city.trim() || null,
      university: form.university.trim() || null,
      major: form.major.trim() || null,
      industry: form.industry.trim() || null,
      contactVisibility: form.contactVisibility,
    }

    setSaving(true)
    setError(null)
    const response = await profileApi.update(patch)
    setSaving(false)

    if (!response.ok) {
      setError(response.error)
      Taro.showToast({ title: response.error.message, icon: 'none' })
      return
    }

    setUser(response.data.user)
    setForm(toForm(response.data.user))
    Taro.showToast({ title: '资料已保存', icon: 'success' })
  }

  if (checking || !isLoggedIn || loading) {
    return (
      <View className='profile-page profile-loading'>
        <Text className='loading-text'>正在加载个人资料...</Text>
      </View>
    )
  }

  if (!user) {
    return (
      <View className='profile-page profile-loading'>
        <Text className='profile-error'>{error?.message || '个人资料加载失败'}</Text>
        <Button className='retry-button' onTap={loadProfile}>重新加载</Button>
      </View>
    )
  }

  return (
    <View className='profile-page'>
      <Card className='profile-section'>
        <View className='section-heading'>
          <Text className='section-title'>认证身份</Text>
          <Text className={`status-tag status-tag-${user.verificationStatus.toLowerCase()}`}>
            {STATUS_LABELS[user.verificationStatus]}
          </Text>
        </View>

        <View className='readonly-list'>
          <View className='readonly-row'>
            <Text className='readonly-label'>身份</Text>
            <Text className='readonly-value'>
              {user.identityType ? IDENTITY_LABELS[user.identityType] : '未选择'}
            </Text>
          </View>
          <View className='readonly-row'>
            <Text className='readonly-label'>姓名</Text>
            <Text className='readonly-value'>{user.name || '未填写'}</Text>
          </View>
          {user.identityType === 'TEACHER' ? (
            <View className='readonly-row'>
              <Text className='readonly-label'>职位</Text>
              <Text className='readonly-value'>{user.teacherPosition || '未填写'}</Text>
            </View>
          ) : (
            <>
              <View className='readonly-row'>
                <Text className='readonly-label'>毕业年份</Text>
                <Text className='readonly-value'>{user.graduationClass || '未填写'}</Text>
              </View>
              <View className='readonly-row'>
                <Text className='readonly-label'>班级</Text>
                <Text className='readonly-value'>
                  {user.className ? `${user.className} 班` : '未填写'}
                </Text>
              </View>
            </>
          )}
        </View>
      </Card>

      <Card className='profile-section'>
        <Text className='section-title'>公开资料</Text>

        <Text className='field-label'>所在城市</Text>
        <Input
          className='form-input'
          value={form.city}
          maxlength={100}
          disabled={saving}
          placeholder='选填'
          onInput={event => updateField('city', event.detail.value)}
        />

        <Text className='field-label'>高校</Text>
        <Input
          className='form-input'
          value={form.university}
          maxlength={150}
          disabled={saving}
          placeholder='选填'
          onInput={event => updateField('university', event.detail.value)}
        />

        <Text className='field-label'>专业</Text>
        <Input
          className='form-input'
          value={form.major}
          maxlength={100}
          disabled={saving}
          placeholder='选填'
          onInput={event => updateField('major', event.detail.value)}
        />

        <Text className='field-label'>行业</Text>
        <Input
          className='form-input'
          value={form.industry}
          maxlength={100}
          disabled={saving}
          placeholder='选填'
          onInput={event => updateField('industry', event.detail.value)}
        />
      </Card>

      <Card className='profile-section'>
        <Text className='section-title'>联系方式</Text>
        <Text className='field-label'>联系方式</Text>
        <Input
          className='form-input'
          value={form.contact}
          maxlength={128}
          disabled={saving}
          placeholder='微信号、手机号或邮箱，选填'
          onInput={event => updateField('contact', event.detail.value)}
        />

        <View className='visibility-setting'>
          <View className='visibility-copy'>
            <Text className='visibility-title'>认证用户可见</Text>
            <Text className='visibility-description'>关闭后仅自己可见</Text>
          </View>
          <Switch
            checked={form.contactVisibility === 'VERIFIED_USERS'}
            disabled={saving}
            color='#3656B0'
            onChange={event =>
              setForm(current => ({
                ...current,
                contactVisibility: event.detail.value
                  ? 'VERIFIED_USERS'
                  : 'PRIVATE',
              }))
            }
          />
        </View>
      </Card>

      {error && <Text className='profile-error'>{error.message}</Text>}
      <Button
        className='btn-primary save-button'
        loading={saving}
        disabled={saving}
        onTap={handleSave}
      >
        保存资料
      </Button>
    </View>
  )
}
