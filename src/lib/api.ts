import Taro from '@tarojs/taro'
import {
  CLIENT_ERROR_CODES,
  type AccountDeletionData,
  type AccountDeletionRequest,
  type ApiError,
  type ApiFailure,
  type ApiResponse,
  type AuthMeData,
  type AuthSessionData,
  type DevLoginRequest,
  type EventDetailData,
  type EventListData,
  type EventRegistrationMutationData,
  type EventRegistrationSubmission,
  type NewsDetailData,
  type NewsListData,
  type ProfileData,
  type ProfilePatch,
  type RegistrationListData,
  type VerificationData,
  type VerificationSubmission,
  type WechatLoginRequest,
} from '@/lib/api-contract'

const ACCESS_TOKEN_STORAGE_KEY = 'yc_access_token'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

interface RequestOptions<TBody = Record<string, unknown>> {
  url: string
  method?: HttpMethod
  data?: TBody
  header?: Record<string, string>
  noAuth?: boolean
}

let unauthorizedHandler: (() => void) | undefined

function failure(code: string, message: string, requestId?: string): ApiFailure {
  return {
    ok: false,
    error: {
      code,
      message,
      ...(requestId ? { requestId } : {}),
    },
  }
}

function parseFailure(value: unknown): ApiFailure | null {
  if (!value || typeof value !== 'object') return null

  const candidate = value as {
    ok?: unknown
    error?: { code?: unknown; message?: unknown; requestId?: unknown }
  }
  if (
    candidate.ok !== false ||
    !candidate.error ||
    typeof candidate.error.code !== 'string' ||
    typeof candidate.error.message !== 'string'
  ) {
    return null
  }

  return failure(
    candidate.error.code,
    candidate.error.message,
    typeof candidate.error.requestId === 'string'
      ? candidate.error.requestId
      : undefined,
  )
}

function parseSuccess<T>(value: unknown): ApiResponse<T> | null {
  if (!value || typeof value !== 'object') return null

  const candidate = value as { ok?: unknown; data?: T }
  if (candidate.ok !== true || !('data' in candidate)) return null

  return { ok: true, data: candidate.data as T }
}

function invalidResponseMessage(statusCode: number): string {
  if (statusCode === 403) return '当前服务暂不可用，请稍后再试'
  if (statusCode >= 500) return '服务暂时不可用，请稍后再试'
  return '请求未能完成，请稍后重试'
}

function errorDetail(error: unknown): string {
  if (error instanceof Error) return error.message
  if (typeof error === 'string') return error
  if (error && typeof error === 'object' && 'errMsg' in error) {
    const errMsg = (error as { errMsg?: unknown }).errMsg
    if (typeof errMsg === 'string') return errMsg
  }
  return 'unknown error'
}

export function getAccessToken(): string {
  try {
    const value = Taro.getStorageSync<string>(ACCESS_TOKEN_STORAGE_KEY)
    return typeof value === 'string' ? value : ''
  } catch {
    return ''
  }
}

export function setAccessToken(token: string): boolean {
  try {
    Taro.setStorageSync(ACCESS_TOKEN_STORAGE_KEY, token)
    return true
  } catch {
    return false
  }
}

export function clearAccessToken(): void {
  try {
    Taro.removeStorageSync(ACCESS_TOKEN_STORAGE_KEY)
  } catch {
    // Storage may be unavailable during application teardown.
  }
}

export function setUnauthorizedHandler(handler: (() => void) | undefined): void {
  unauthorizedHandler = handler
}

export async function request<TResponse, TBody = Record<string, unknown>>(
  options: RequestOptions<TBody>,
): Promise<ApiResponse<TResponse>> {
  const { url, method = 'GET', data, header = {}, noAuth = false } = options
  const baseUrl = API_BASE_URL.replace(/\/$/, '')
  const path = url.startsWith('/') ? url : `/${url}`
  const fullUrl = `${baseUrl}${path}`
  const headers: Record<string, string> = {
    'Content-Type': 'application/json',
    ...header,
  }

  if (!noAuth) {
    const token = getAccessToken()
    if (token) headers.Authorization = `Bearer ${token}`
  }

  try {
    const response = await Taro.request({
      url: fullUrl,
      method,
      data,
      header: headers,
      timeout: 15000,
    })

    if (response.statusCode === 401) {
      clearAccessToken()
      unauthorizedHandler?.()
    }

    const apiFailure = parseFailure(response.data)
    if (apiFailure) return apiFailure

    if (response.statusCode >= 200 && response.statusCode < 300) {
      const apiSuccess = parseSuccess<TResponse>(response.data)
      if (apiSuccess) return apiSuccess
    }

    return failure(
      CLIENT_ERROR_CODES.INVALID_RESPONSE,
      invalidResponseMessage(response.statusCode),
    )
  } catch (error: unknown) {
    console.error(`[API] request failed: ${method} ${url} ${errorDetail(error)}`)
    return failure(CLIENT_ERROR_CODES.NETWORK_ERROR, '网络连接失败，请稍后重试')
  }
}

export function get<TResponse>(url: string, noAuth = false) {
  return request<TResponse>({ url, method: 'GET', noAuth })
}

export function post<TResponse, TBody>(
  url: string,
  data: TBody,
  noAuth = false,
) {
  return request<TResponse, TBody>({ url, method: 'POST', data, noAuth })
}

export function put<TResponse, TBody>(
  url: string,
  data: TBody,
) {
  return request<TResponse, TBody>({ url, method: 'PUT', data })
}

export function patch<TResponse, TBody>(
  url: string,
  data: TBody,
) {
  return request<TResponse, TBody>({ url, method: 'PATCH', data })
}

export function del<TResponse>(url: string) {
  return request<TResponse>({ url, method: 'DELETE' })
}

export const authApi = {
  wechatLogin: (code: string) =>
    post<AuthSessionData, WechatLoginRequest>(
      '/api/mp/auth/wechat-login',
      { code },
      true,
    ),

  me: () => get<AuthMeData>('/api/mp/auth/me'),

  devLogin: (userId: string): Promise<ApiResponse<AuthSessionData>> => {
    if (!MP_DEV_MOCK_LOGIN_ENABLED) {
      return Promise.resolve(
        failure(
          CLIENT_ERROR_CODES.DEV_LOGIN_DISABLED,
          '开发模拟登录未启用',
        ),
      )
    }

    return post<AuthSessionData, DevLoginRequest>(
      '/api/mp/auth/dev-login',
      { userId },
      true,
    )
  },
}

export const verificationApi = {
  get: () => get<VerificationData>('/api/mp/verification'),
  submit: (data: VerificationSubmission) =>
    post<VerificationData, VerificationSubmission>('/api/mp/verification', data),
}

export const profileApi = {
  get: () => get<ProfileData>('/api/mp/profile'),
  update: (data: ProfilePatch) =>
    patch<ProfileData, ProfilePatch>('/api/mp/profile', data),
}

export const newsApi = {
  list: (page = 1, pageSize = 10) =>
    get<NewsListData>(`/api/mp/news?page=${page}&pageSize=${pageSize}`),
  detail: (id: string) =>
    get<NewsDetailData>(`/api/mp/news/${encodeURIComponent(id)}`),
}

export const eventsApi = {
  list: (page = 1, pageSize = 10) =>
    get<EventListData>(`/api/mp/events?page=${page}&pageSize=${pageSize}`),
  detail: (id: string) =>
    get<EventDetailData>(`/api/mp/events/${encodeURIComponent(id)}`),
  register: (id: string, data: EventRegistrationSubmission) =>
    post<EventRegistrationMutationData, EventRegistrationSubmission>(
      `/api/mp/events/${encodeURIComponent(id)}/registration`,
      data,
    ),
  cancelRegistration: (id: string) =>
    del<EventRegistrationMutationData>(
      `/api/mp/events/${encodeURIComponent(id)}/registration`,
    ),
}

export const registrationsApi = {
  list: () => get<RegistrationListData>('/api/mp/registrations'),
}

export const accountApi = {
  delete: () =>
    post<AccountDeletionData, AccountDeletionRequest>(
      '/api/mp/account/deletion',
      { confirm: true },
    ),
}

export type { ApiError, ApiResponse }
