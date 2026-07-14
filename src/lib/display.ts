export function formatDateTime(value: string | null): string {
  if (!value) return '时间待定'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return value

  const pad = (number: number) => String(number).padStart(2, '0')
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(
    date.getDate(),
  )} ${pad(date.getHours())}:${pad(date.getMinutes())}`
}

export function formatDate(value: string | null): string {
  return formatDateTime(value).split(' ')[0]
}

export function resolveMediaUrl(value: string | null): string | null {
  const normalized = value?.trim()
  if (!normalized || /\s/.test(normalized)) return null
  if (/^https?:\/\/[^/]+/i.test(normalized)) return normalized
  if (!normalized.startsWith('/')) return null
  return `${API_BASE_URL.replace(/\/$/, '')}${normalized}`
}
