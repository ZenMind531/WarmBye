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
  content: string
  createdAt: string
}

const SPACES_KEY = 'wf_shared_spaces'
const NOTES_KEY = 'wf_shared_notes'

function read<T>(key: string): T[] {
  try { const value = JSON.parse(localStorage.getItem(key) || '[]'); return Array.isArray(value) ? value : [] } catch { return [] }
}

function write<T>(key: string, items: T[]) { localStorage.setItem(key, JSON.stringify(items)) }

export const getSharedSpaces = () => read<SharedSpace>(SPACES_KEY).sort((first, second) => second.createdAt.localeCompare(first.createdAt))
export const getSharedSpace = (id: string) => getSharedSpaces().find(space => space.id === id)
export const getSharedNotes = (spaceId: string) => read<SharedNote>(NOTES_KEY).filter(note => note.spaceId === spaceId).sort((first, second) => first.createdAt.localeCompare(second.createdAt))
export const saveSharedSpace = (space: SharedSpace) => write(SPACES_KEY, [space, ...getSharedSpaces().filter(item => item.id !== space.id)])
export const saveSharedNote = (note: SharedNote) => write(NOTES_KEY, [...read<SharedNote>(NOTES_KEY), note])
export const deleteSharedSpace = (id: string) => { write(SPACES_KEY, getSharedSpaces().filter(space => space.id !== id)); write(NOTES_KEY, read<SharedNote>(NOTES_KEY).filter(note => note.spaceId !== id)) }
export const deleteSharedNote = (id: string) => write(NOTES_KEY, read<SharedNote>(NOTES_KEY).filter(note => note.id !== id))
