import { request } from '../api.ts'

export interface CapsuleItem {
  id: string
  title: string
  type: 'voice' | 'video' | 'image'
  message: string
  unlockAt: string
  status: 'sealed' | 'ready' | 'opened'
  createdAt: string
  mediaUrl?: string
  mediaName?: string
  openedAt?: string
}

export interface ApiCapsule {
  id: number
  title: string
  type: 'voice' | 'video' | 'image'
  message?: string | null
  mediaUrl?: string | null
  customDate?: string
  nextTriggerDate: string
  status: 'pending' | 'ready' | 'opened' | 'delivered'
  createdAt?: string
  updatedAt?: string
}

export function normalizeUnlockAt(value: string) {
  if (value.includes('T')) return value.slice(0, 16)
  if (value.includes(' ')) return value.replace(' ', 'T').slice(0, 16)
  return `${value}T00:00`
}

export function mapCapsule(item: ApiCapsule): CapsuleItem {
  const status =
    item.status === 'opened'
      ? 'opened'
      : item.status === 'ready' || item.status === 'delivered'
        ? 'ready'
        : 'sealed'
  const isOpened = status === 'opened'
  return {
    id: String(item.id),
    title: item.title,
    type: item.type === 'video' || item.type === 'image' ? item.type : 'voice',
    message: isOpened ? item.message || '' : '',
    mediaUrl: isOpened && item.mediaUrl ? item.mediaUrl : undefined,
    unlockAt: normalizeUnlockAt(item.nextTriggerDate),
    status,
    createdAt: item.createdAt || '',
    openedAt: isOpened ? item.updatedAt : undefined,
  }
}

export async function getCapsules(): Promise<CapsuleItem[]> {
  return (await request<ApiCapsule[]>('/capsules')).map(mapCapsule)
}

export async function saveCapsule(capsule: Omit<CapsuleItem, 'id' | 'createdAt' | 'status'>): Promise<void> {
  await request<ApiCapsule>('/capsules', {
    method: 'POST',
    body: JSON.stringify({
      title: capsule.title,
      type: capsule.type,
      message: capsule.message,
      mediaUrl: capsule.mediaUrl,
      triggerRule: 'custom',
      customDate: capsule.unlockAt,
      repeatType: 'once',
      nextTriggerDate: capsule.unlockAt,
    }),
  })
}

export async function getCapsuleById(id: string): Promise<CapsuleItem | undefined> {
  return mapCapsule(await request<ApiCapsule>(`/capsules/${id}`))
}

export async function openCapsule(id: string): Promise<CapsuleItem> {
  return mapCapsule(await request<ApiCapsule>(`/capsules/${id}/open`, { method: 'POST' }))
}

export async function deleteCapsule(id: string): Promise<void> {
  await request<void>(`/capsules/${id}`, { method: 'DELETE' })
}

export async function getReadyCapsuleCount(): Promise<number> {
  return request<number>('/capsules/ready-count')
}
