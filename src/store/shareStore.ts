import { request } from '../api.ts'

export const INVITE_CODE_REGEX = /^[ABCDEFGHJKLMNPQRSTUVWXYZ23456789]{12}$/

export interface SharedSpace {
  id: string
  creatorId: string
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
  creatorId?: number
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
  authorName?: string
  content: string
  createdAt?: string
}

const MEMORY_SPACE_NAME = '我的记忆墙'

export function normalizeInviteCode(raw: string): string {
  return raw.trim().toUpperCase()
}

export function isValidInviteCode(raw: string): boolean {
  return INVITE_CODE_REGEX.test(normalizeInviteCode(raw))
}

function mapSpace(item: ApiSpace): SharedSpace {
  let introduction = item.biography || ''
  let dates = [item.birthDate, item.deathDate].filter(Boolean).join(' — ')
  try {
    const metadata = JSON.parse(item.biography || '') as { introduction?: string; dates?: string }
    introduction = metadata.introduction || ''
    dates = metadata.dates || dates
  } catch {}
  return {
    id: String(item.id),
    creatorId: item.creatorId != null ? String(item.creatorId) : '',
    name: item.name,
    relation: item.relationTag || '',
    dates,
    introduction,
    inviteCode: item.inviteCode || '',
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
    id: String(note.id),
    spaceId,
    authorId: String(note.userId),
    author: note.authorName?.trim() || (String(note.userId) === currentUser?.id ? currentUser.name : '一位家人'),
    content: note.content,
    createdAt: note.createdAt || '',
  }))
}

export async function saveSharedSpace(space: Omit<SharedSpace, 'id' | 'creatorId' | 'inviteCode' | 'createdAt'>): Promise<SharedSpace> {
  const saved = await request<ApiSpace>('/deceased', {
    method: 'POST',
    body: JSON.stringify({
      name: space.name,
      relationTag: space.relation,
      biography: JSON.stringify({ introduction: space.introduction, dates: space.dates }),
      visibility: 'family',
    }),
  })
  return mapSpace(saved)
}

export async function joinSharedSpace(inviteCode: string): Promise<SharedSpace> {
  const normalized = normalizeInviteCode(inviteCode)
  if (!isValidInviteCode(normalized)) {
    throw new Error('请输入 12 位有效邀请码')
  }
  return mapSpace(
    await request<ApiSpace>('/deceased/join', {
      method: 'POST',
      body: JSON.stringify({ inviteCode: normalized }),
    }),
  )
}

export async function saveSharedNote(spaceId: string, content: string, authorFallback: string): Promise<SharedNote> {
  const item = await request<ApiComment>('/comments', {
    method: 'POST',
    body: JSON.stringify({ targetType: 'deceased', targetId: Number(spaceId), content }),
  })
  return {
    id: String(item.id),
    spaceId,
    authorId: String(item.userId),
    author: item.authorName?.trim() || authorFallback,
    content: item.content,
    createdAt: item.createdAt || '',
  }
}

export async function deleteSharedSpace(id: string): Promise<void> {
  await request<void>(`/deceased/${id}`, { method: 'DELETE' })
}

export async function deleteSharedNote(id: string): Promise<void> {
  await request<void>(`/comments/${id}`, { method: 'DELETE' })
}
