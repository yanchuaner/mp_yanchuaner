// ============================================================
// 通用组件 — GlassCard 毛玻璃卡片
// 与 Web 端 GlassCard 组件风格一致
// ============================================================

import type { ViewProps } from '@tarojs/components'
import Card from './Card'

interface GlassCardProps extends ViewProps {
  children?: React.ReactNode
  className?: string
}

export default function GlassCard({ children, className = '', ...props }: GlassCardProps) {
  return (
    <Card className={className} variant='glass' {...props}>
      {children}
    </Card>
  )
}
