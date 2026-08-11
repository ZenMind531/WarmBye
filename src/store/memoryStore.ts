import { request } from '../api'

export interface MemoryItem {
  id: string
  title: string
  date: string
  desc: string
  src: string
  isLive?: boolean
  videoSrc?: string
  createdAt: string
}

interface ApiMemory {
  id: number
  deceasedId: number
  type: string
  mediaUrls?: string
  content?: string
  memoryDate?: string
  title?: string
  createdAt?: string
}

interface ApiSpace { id: number; name: string; visibility?: string }

const DEFAULT_SPACE_NAME = '我的记忆墙'

function mapMemory(item: ApiMemory): MemoryItem {
  const media = item.mediaUrls?.split(',').filter(Boolean) || []
  return {
    id: String(item.id),
    title: item.title || '未命名记忆',
    date: item.memoryDate || '',
    desc: item.content || '',
    src: media[0] || '',
    isLive: item.type === 'live',
    videoSrc: media[1],
    createdAt: item.createdAt || '',
  }
}

export async function getMemorySpace(): Promise<ApiSpace> {
  const spaces = await request<ApiSpace[]>('/deceased')
  const existing = spaces.find(space => space.name === DEFAULT_SPACE_NAME)
  if (existing) return existing
  return request<ApiSpace>('/deceased', {
    method: 'POST',
    body: JSON.stringify({ name: DEFAULT_SPACE_NAME, visibility: 'private', relationTag: '个人记忆' }),
  })
}

export async function getMemories(): Promise<MemoryItem[]> {
  const space = await getMemorySpace()
  const items = await request<ApiMemory[]>(`/memories?deceasedId=${space.id}`)
  return items.map(mapMemory)
}

export async function saveMemory(memory: Omit<MemoryItem, 'id' | 'createdAt'>): Promise<void> {
  const space = await getMemorySpace()
  await request<ApiMemory>('/memories', {
    method: 'POST',
    body: JSON.stringify({
      deceasedId: space.id,
      type: memory.isLive ? 'live' : 'photo',
      mediaUrls: [memory.src, memory.videoSrc].filter(Boolean).join(','),
      content: memory.desc,
      memoryDate: memory.date,
      title: memory.title,
    }),
  })
}

export async function deleteMemory(id: string): Promise<void> {
  await request<void>(`/memories/${id}`, { method: 'DELETE' })
}
