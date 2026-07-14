export const ACCOUNT_STATES = [
  'LOGGED_IN',
  'PENDING',
  'VERIFIED',
  'REJECTED',
] as const

export type AccountState = (typeof ACCOUNT_STATES)[number]

export const ACCESS_ROLES = ['USER', 'ADMIN'] as const

export type AccessRole = (typeof ACCESS_ROLES)[number]

export const IDENTITY_TYPES = ['ALUMNI', 'STUDENT', 'TEACHER'] as const

export type IdentityType = (typeof IDENTITY_TYPES)[number]

export const VERIFICATION_STATUSES = [
  'NOT_SUBMITTED',
  'PENDING',
  'VERIFIED',
  'REJECTED',
] as const

export type VerificationStatus = (typeof VERIFICATION_STATUSES)[number]

export const VERIFICATION_REQUEST_STATUSES = [
  'PENDING',
  'VERIFIED',
  'REJECTED',
] as const

export type VerificationRequestStatus =
  (typeof VERIFICATION_REQUEST_STATUSES)[number]

export const CONTACT_VISIBILITIES = ['PRIVATE', 'VERIFIED_USERS'] as const

export type ContactVisibility = (typeof CONTACT_VISIBILITIES)[number]

export interface AuthUser {
  id: string
  name: string | null
  accountState: AccountState
  accessRole: AccessRole
  identityType: IdentityType | null
}

export interface AuthSessionData {
  accessToken: string
  tokenType: 'Bearer'
  expiresIn: number
  expiresAt: string
  user: AuthUser
}

export interface AuthMeData {
  user: AuthUser
}

export interface WechatLoginRequest {
  code: string
}

export interface DevLoginRequest {
  userId: string
}

export interface VerificationRequest {
  id: string
  identityType: IdentityType
  name: string
  graduationClass: string | null
  className: string | null
  teacherPosition: string | null
  status: VerificationRequestStatus
  adminNote: string | null
  createdAt: string
  updatedAt: string
  reviewedAt: string | null
}

export interface VerificationData {
  verificationStatus: VerificationStatus
  request: VerificationRequest | null
}

export interface VerificationSubmission {
  identityType: IdentityType
  name: string
  graduationClass: string | null
  className: string | null
  teacherPosition: string | null
}

export interface ProfileUser {
  id: string
  name: string | null
  identityType: IdentityType | null
  verificationStatus: VerificationStatus
  graduationClass: string | null
  className: string | null
  teacherPosition: string | null
  contact: string | null
  city: string | null
  university: string | null
  major: string | null
  industry: string | null
  contactVisibility: ContactVisibility
}

export interface ProfileData {
  user: ProfileUser
}

export interface ProfilePatch {
  contact: string | null
  city: string | null
  university: string | null
  major: string | null
  industry: string | null
  contactVisibility: ContactVisibility
}

export interface Pagination {
  page: number
  pageSize: number
  total: number
  totalPages: number
}

export interface NewsListItem {
  id: string
  title: string
  summary: string | null
  imageUrl: string | null
  publishedAt: string | null
  createdAt: string
}

export interface NewsDetail extends NewsListItem {
  content: string
  updatedAt: string
}

export interface NewsListData {
  items: NewsListItem[]
  pagination: Pagination
}

export interface NewsDetailData {
  news: NewsDetail
}

export const EVENT_REGISTRATION_STATUSES = [
  'PENDING',
  'APPROVED',
  'REJECTED',
  'CANCELLED',
] as const

export type EventRegistrationStatus =
  (typeof EVENT_REGISTRATION_STATUSES)[number]

export interface EventListItem {
  id: string
  title: string
  summary: string | null
  location: string | null
  eventDate: string
  endDate: string | null
  coverImage: string | null
  maxAttendees: number | null
  registrationStatus: EventRegistrationStatus | null
  registrationCount: number
  remainingSlots: number | null
}

export interface EventDetail extends EventListItem {
  content: string
}

export interface EventListData {
  items: EventListItem[]
  pagination: Pagination
}

export interface EventDetailData {
  event: EventDetail
}

export interface EventRegistrationSubmission {
  contact: string | null
  message: string | null
}

export interface EventRegistration {
  id: string
  eventId: string
  name: string
  contact: string | null
  message: string | null
  status: EventRegistrationStatus
  cancelledAt: string | null
  createdAt: string
  updatedAt: string
}

export interface EventRegistrationMutationData {
  registration: EventRegistration
}

export interface RegistrationEventSummary {
  id: string
  title: string
  summary: string | null
  eventDate: string
  endDate: string | null
  location: string | null
  coverImage: string | null
}

export interface RegistrationListItem {
  id: string
  name: string
  status: EventRegistrationStatus
  contact: string | null
  message: string | null
  cancelledAt: string | null
  createdAt: string
  updatedAt: string
  event: RegistrationEventSummary
}

export interface RegistrationListData {
  items: RegistrationListItem[]
}

export interface AccountDeletionRequest {
  confirm: true
}

export interface AccountDeletionData {
  deleted: true
}

export interface ApiError {
  code: string
  message: string
  requestId?: string
}

export interface ApiSuccess<T> {
  ok: true
  data: T
}

export interface ApiFailure {
  ok: false
  error: ApiError
}

export type ApiResponse<T> = ApiSuccess<T> | ApiFailure

export const MP_ERROR_CODES = {
  AUTH_REQUIRED: 'MP_AUTH_REQUIRED',
  AUTH_HEADER_INVALID: 'MP_AUTH_HEADER_INVALID',
  TOKEN_INVALID: 'MP_TOKEN_INVALID',
  FORBIDDEN: 'MP_FORBIDDEN',
  VALIDATION_ERROR: 'MP_VALIDATION_ERROR',
  INVALID_JSON: 'MP_INVALID_JSON',
  PAYLOAD_TOO_LARGE: 'MP_PAYLOAD_TOO_LARGE',
  RATE_LIMITED: 'MP_RATE_LIMITED',
  DEV_LOGIN_DISABLED: 'MP_DEV_LOGIN_DISABLED',
  DEV_USER_NOT_ALLOWED: 'MP_DEV_USER_NOT_ALLOWED',
  USER_UNAVAILABLE: 'MP_USER_UNAVAILABLE',
  WECHAT_NOT_CONFIGURED: 'MP_WECHAT_NOT_CONFIGURED',
  INTERNAL_ERROR: 'MP_INTERNAL_ERROR',
} as const

export type MpErrorCode = (typeof MP_ERROR_CODES)[keyof typeof MP_ERROR_CODES]

export const CLIENT_ERROR_CODES = {
  NETWORK_ERROR: 'CLIENT_NETWORK_ERROR',
  INVALID_RESPONSE: 'CLIENT_INVALID_RESPONSE',
  STORAGE_ERROR: 'CLIENT_STORAGE_ERROR',
  DEV_LOGIN_DISABLED: 'CLIENT_DEV_LOGIN_DISABLED',
  WECHAT_LOGIN_FAILED: 'CLIENT_WECHAT_LOGIN_FAILED',
} as const

export type ClientErrorCode =
  (typeof CLIENT_ERROR_CODES)[keyof typeof CLIENT_ERROR_CODES]

export function isAuthUser(value: unknown): value is AuthUser {
  if (!value || typeof value !== 'object') return false

  const candidate = value as Partial<AuthUser>
  return (
    typeof candidate.id === 'string' &&
    (typeof candidate.name === 'string' || candidate.name === null) &&
    ACCOUNT_STATES.some(item => item === candidate.accountState) &&
    ACCESS_ROLES.some(item => item === candidate.accessRole) &&
    (candidate.identityType === null ||
      IDENTITY_TYPES.some(item => item === candidate.identityType))
  )
}

export function isAuthSessionData(value: unknown): value is AuthSessionData {
  if (!value || typeof value !== 'object') return false

  const candidate = value as Partial<AuthSessionData>
  return (
    typeof candidate.accessToken === 'string' &&
    candidate.accessToken.length > 0 &&
    candidate.tokenType === 'Bearer' &&
    typeof candidate.expiresIn === 'number' &&
    Number.isFinite(candidate.expiresIn) &&
    candidate.expiresIn > 0 &&
    typeof candidate.expiresAt === 'string' &&
    Number.isFinite(Date.parse(candidate.expiresAt)) &&
    isAuthUser(candidate.user)
  )
}

export function isAuthMeData(value: unknown): value is AuthMeData {
  if (!value || typeof value !== 'object') return false
  return isAuthUser((value as Partial<AuthMeData>).user)
}
