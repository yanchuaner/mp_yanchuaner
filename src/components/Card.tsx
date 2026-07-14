import type { ReactNode } from 'react'
import { Text, View, type ViewProps } from '@tarojs/components'
import './Card.scss'

type CardVariant = 'surface' | 'glass'
type CardPadding = 'none' | 'compact' | 'regular'

interface CardProps extends ViewProps {
  children?: ReactNode
  className?: string
  variant?: CardVariant
  padding?: CardPadding
  title?: ReactNode
  description?: ReactNode
  interactive?: boolean
}

export default function Card({
  children,
  className = '',
  variant = 'surface',
  padding = 'regular',
  title,
  description,
  interactive = false,
  hoverClass,
  ...props
}: CardProps) {
  const classes = [
    'ui-card',
    `ui-card--${variant}`,
    `ui-card--padding-${padding}`,
    interactive ? 'ui-card--interactive' : '',
    className,
  ].filter(Boolean).join(' ')

  return (
    <View
      className={classes}
      hoverClass={hoverClass ?? (interactive ? 'ui-card--pressed' : 'none')}
      {...props}
    >
      {(title || description) && (
        <View className='ui-card__header'>
          {title && <Text className='ui-card__title'>{title}</Text>}
          {description && (
            <Text className='ui-card__description'>{description}</Text>
          )}
        </View>
      )}
      {children}
    </View>
  )
}

interface ActionCardProps extends Omit<
  CardProps,
  'children' | 'description' | 'interactive' | 'padding' | 'title' | 'variant'
> {
  icon: ReactNode
  label: ReactNode
  tone?: 'blue' | 'cyan' | 'green' | 'slate'
}

export function ActionCard({
  icon,
  label,
  tone = 'blue',
  className = '',
  ...props
}: ActionCardProps) {
  return (
    <Card
      className={`ui-action-card ui-action-card--${tone} ${className}`}
      padding='none'
      interactive
      {...props}
    >
      <View className='ui-action-card__icon'>{icon}</View>
      <Text className='ui-action-card__label'>{label}</Text>
    </Card>
  )
}
