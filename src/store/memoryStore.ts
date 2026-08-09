export interface MemoryItem {
  id: string; title: string; date: string; desc: string; src: string; createdAt: string
}

const KEY = 'wf_memories'

export function getMemories(): MemoryItem[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] }
}

export function saveMemory(m: MemoryItem) {
  const list = getMemories(); list.unshift(m)
  localStorage.setItem(KEY, JSON.stringify(list))
}

export function deleteMemory(id: string) {
  localStorage.setItem(KEY, JSON.stringify(getMemories().filter(m => m.id !== id)))
}
