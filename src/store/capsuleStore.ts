export interface CapsuleItem {
  id: string; title: string; type: 'voice' | 'video'; message: string
  triggerRule: string; triggerDate: string; repeatType: string
  status: 'pending' | 'delivered' | 'expired'; deliveryCount: number
  createdAt: string; nextTriggerDate: string
}

const KEY = 'wf_capsules'

export function getCapsules(): CapsuleItem[] {
  try { return JSON.parse(localStorage.getItem(KEY) || '[]') } catch { return [] }
}

export function saveCapsule(c: CapsuleItem) {
  const list = getCapsules()
  const idx = list.findIndex(x => x.id === c.id)
  if (idx >= 0) list[idx] = c
  else list.unshift(c)
  localStorage.setItem(KEY, JSON.stringify(list))
}

export function deleteCapsule(id: string) {
  const list = getCapsules().filter(c => c.id !== id)
  localStorage.setItem(KEY, JSON.stringify(list))
}

export function getCapsuleById(id: string): CapsuleItem | undefined {
  return getCapsules().find(c => c.id === id)
}
