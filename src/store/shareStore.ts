import { request } from '../api'

export interface SharedSpace {
  id: string
  name: string
  relation: string
  dates: string
  introduction: string
  inviteCode: string
  createdAt: string
}

export interface SharedNote {
  id: string
  spaceId: string
  author: string
  authorId: string
  content: string
  createdAt: string
}

interface ApiSpace {
  id: number
  name: string
  relationTag?: string
  birthDate?: string
  deathDate?: string
  biography?: string
  inviteCode?: string
  createdAt?: string
}

interface ApiComment {
  id: number
  targetId: number
  userId: number
  content: string
  createdAt?: string
}

const MEMORY_SPACE_NAME = '我的记忆墙'

function mapSpace(item: ApiSpace): SharedSpace {
  let introduction = item.biography || ''
  let dates = [item.birthDate, item.deathDate].filter(Boolean).join(' — ')
  try {
    const metadata = JSON.parse(item.biography || '') as { introduction?: string; dates?: string }
    introduction = metadata.introduction || ''
    dates = metadata.dates || dates
  } catch {}
  return {
    id: String(item.id), name: item.name, relation: item.relationTag || '',
    dates, introduction, inviteCode: item.inviteCode || '',
    createdAt: item.createdAt || '',
  }
}

export async function getSharedSpaces(): Promise<SharedSpace[]> {
  const spaces = await request<ApiSpace[]>('/deceased')
  return spaces.filter(space => space.name !== MEMORY_SPACE_NAME).map(mapSpace)
}

export async function getSharedSpace(id: string): Promise<SharedSpace | undefined> {
  return mapSpace(await request<ApiSpace>(`/deceased/${id}`))
}

export async function getSharedNotes(spaceId: string, currentUser?: { id: string; name: string } | null): Promise<SharedNote[]> {
  const notes = await request<ApiComment[]>(`/comments?targetType=deceased&targetId=${spaceId}`)
  return notes.map(note => ({
    id: String(note.id), spaceId, authorId: String(note.userId),
    author: String(note.userId) === currentUser?.id ? currentUser.name : '一位家人',
    content: note.content, createdAt: note.createdAt || '',
  }))
}

export async function saveSharedSpace(space: Omit<SharedSpace, 'id' | 'inviteCode' | 'createdAt'>): Promise<SharedSpace> {
  const saved = await request<ApiSpace>('/deceased', {
    method: 'POST',
    body: JSON.stringify({ name: space.name, relationTag: space.relation, biography: JSON.stringify({ introduction: space.introduction, dates: space.dates }), visibility: 'family' }),
  })
  return mapSpace(saved)
}

export async function joinSharedSpace(inviteCode: string): Promise<SharedSpace> {
  return mapSpace(await request<ApiSpace>(`/deceased/join?inviteCode=${encodeURIComponent(inviteCode)}`, { method: 'POST' }))
}

export async function saveSharedNote(spaceId: string, content: string, author: string): Promise<SharedNote> {
  const item = await request<ApiComment>('/comments', {
    method: 'POST',
    body: JSON.stringify({ targetType: 'deceased', targetId: Number(spaceId), content }),
  })
  return { id: String(item.id), spaceId, authorId: String(item.userId), author, content: item.content, createdAt: item.createdAt || '' }
}

export async function deleteSharedSpace(id: string): Promise<void> {
  await request<void>(`/deceased/${id}`, { method: 'DELETE' })
}

export async function deleteSharedNote(id: string): Promise<void> {
  await request<void>(`/comments/${id}`, { method: 'DELETE' })
}
