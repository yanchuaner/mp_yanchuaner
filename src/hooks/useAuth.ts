import { useCallback, useEffect, useState } from 'react'
import Taro from '@tarojs/taro'
import {
  authApi,
  clearAccessToken,
  getAccessToken,
  setAccessToken,
  setUnauthorizedHandler,
  type ApiError,
} from '@/lib/api'
import {
  CLIENT_ERROR_CODES,
  isAuthMeData,
  isAuthSessionData,
  type AuthUser,
} from '@/lib/api-contract'

export type SessionPhase =
  | 'VISITOR'
  | 'LOGGED_IN'
  | 'PENDING'
  | 'VERIFIED'
  | 'REJECTED'

export interface AuthState {
  phase: SessionPhase
  checking: boolean
  user: AuthUser | null
  error: ApiError | null
  isLoggedIn: boolean
  isVerified: boolean
  isAdmin: boolean
}

type Listener = (state: AuthState) => void

const listeners = new Set<Listener>()

let state: AuthState = createState('VISITOR', true, null, null)
let initialized = false
let initializationPromise: Promise<void> | null = null

function toSessionPhase(user: AuthUser): SessionPhase {
  if (user.accountState === 'VERIFIED') return 'VERIFIED'
  if (user.accountState === 'PENDING') return 'PENDING'
  if (user.accountState === 'REJECTED') return 'REJECTED'
  return 'LOGGED_IN'
}

function createState(
  phase: SessionPhase,
  checking: boolean,
  user: AuthUser | null,
  error: ApiError | null,
): AuthState {
  return {
    phase,
    checking,
    user,
    error,
    isLoggedIn: phase !== 'VISITOR',
    isVerified: phase === 'VERIFIED',
    isAdmin: user?.accessRole === 'ADMIN',
  }
}

function publish(nextState: AuthState): void {
  state = nextState
  listeners.forEach(listener => listener(state))
}

function setUser(user: AuthUser): void {
  publish(createState(toSessionPhase(user), false, user, null))
}

function setVisitor(error: ApiError | null = null): void {
  publish(createState('VISITOR', false, null, error))
}

function subscribe(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

function acceptSession(session: unknown): boolean {
  if (!isAuthSessionData(session)) {
    setVisitor({
      code: CLIENT_ERROR_CODES.INVALID_RESPONSE,
      message: '登录服务暂时不可用，请稍后重试',
    })
    return false
  }

  if (!setAccessToken(session.accessToken)) {
    setVisitor({
      code: CLIENT_ERROR_CODES.STORAGE_ERROR,
      message: '无法保存登录状态，请检查小程序存储权限',
    })
    return false
  }

  setUser(session.user)
  return true
}

setUnauthorizedHandler(() => {
  initialized = true
  setVisitor()
})

export async function initializeAuth(force = false): Promise<void> {
  if (!force && initialized) return
  if (!force && initializationPromise) return initializationPromise

  initializationPromise = (async () => {
    const token = getAccessToken()
    if (!token) {
      initialized = true
      setVisitor()
      return
    }

    publish({ ...state, checking: true, error: null })
    const response = await authApi.me()
    initialized = true

    if (response.ok && isAuthMeData(response.data)) {
      setUser(response.data.user)
      return
    }

    if (response.ok) {
      clearAccessToken()
      setVisitor({
        code: CLIENT_ERROR_CODES.INVALID_RESPONSE,
        message: '登录状态校验失败，请重新登录',
      })
    } else {
      setVisitor(response.error)
    }
  })().finally(() => {
    initializationPromise = null
  })

  return initializationPromise
}

async function loginWithWechat(): Promise<boolean> {
  publish({ ...state, checking: true, error: null })

  try {
    const wxLoginResult = await Taro.login()
    if (!wxLoginResult.code) {
      setVisitor({
        code: CLIENT_ERROR_CODES.WECHAT_LOGIN_FAILED,
        message: '微信登录未返回有效凭证',
      })
      return false
    }

    const response = await authApi.wechatLogin(wxLoginResult.code)
    if (!response.ok) {
      setVisitor(response.error)
      return false
    }

    initialized = true
    return acceptSession(response.data)
  } catch (error: unknown) {
    console.error('[Auth] wx.login failed:', error)
    setVisitor({
      code: CLIENT_ERROR_CODES.WECHAT_LOGIN_FAILED,
      message: '微信登录失败，请稍后重试',
    })
    return false
  }
}

async function loginForDevelopment(userId: string): Promise<boolean> {
  if (!MP_DEV_MOCK_LOGIN_ENABLED) {
    publish({
      ...state,
      checking: false,
      error: {
        code: CLIENT_ERROR_CODES.DEV_LOGIN_DISABLED,
        message: '开发模拟登录未启用',
      },
    })
    return false
  }

  const normalizedUserId = userId.trim()
  if (!normalizedUserId) return false

  publish({ ...state, checking: true, error: null })
  const response = await authApi.devLogin(normalizedUserId)
  if (!response.ok) {
    setVisitor(response.error)
    return false
  }

  initialized = true
  return acceptSession(response.data)
}

function logoutLocally(): void {
  clearAccessToken()
  initialized = true
  setVisitor()
}

export function useAuth(): AuthState & {
  login: () => Promise<boolean>
  devLogin: (userId: string) => Promise<boolean>
  refresh: () => Promise<void>
  logout: () => void
} {
  const [snapshot, setSnapshot] = useState<AuthState>(state)

  useEffect(() => {
    const unsubscribe = subscribe(setSnapshot)
    void initializeAuth()
    return unsubscribe
  }, [])

  const login = useCallback(() => loginWithWechat(), [])
  const devLogin = useCallback((userId: string) => loginForDevelopment(userId), [])
  const refresh = useCallback(() => initializeAuth(true), [])
  const logout = useCallback(() => logoutLocally(), [])

  return { ...snapshot, login, devLogin, refresh, logout }
}

export function getStoredToken(): string {
  return getAccessToken()
}
