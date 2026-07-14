// types/global.d.ts — Taro 全局类型扩展

/// <reference types="@tarojs/taro" />

declare module '*.png'
declare module '*.gif'
declare module '*.jpg'
declare module '*.jpeg'
declare module '*.svg'
declare module '*.css'
declare module '*.less'
declare module '*.scss'
declare module '*.sass'
declare module '*.styl'

declare namespace NodeJS {
  interface ProcessEnv {
    TARO_ENV: 'weapp' | 'h5' | 'alipay' | 'swan' | 'tt' | 'qq' | 'jd' | 'harmony'
    NODE_ENV: 'development' | 'production'
    MP_API_BASE_URL?: string
    MP_DEV_MOCK_LOGIN_ENABLED?: string
  }
}

declare const API_BASE_URL: string
declare const MP_DEV_MOCK_LOGIN_ENABLED: boolean
