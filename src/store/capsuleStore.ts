export interface CapsuleItem {
  id: string
  title: string
  type: 'voice' | 'video'
  message: string
  unlockAt: string
  status: 'sealed' | 'ready' | 'opened'
  createdAt: string
  media?: Blob
  mediaName?: string
  openedAt?: string
}

const LEGACY_KEY = 'wf_capsules'
const DATABASE_NAME = 'warm-bye-capsules'
const STORE_NAME = 'capsules'

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1)
    request.onupgradeneeded = () => {
      if (!request.result.objectStoreNames.contains(STORE_NAME)) request.result.createObjectStore(STORE_NAME, { keyPath: 'id' })
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('无法打开胶囊存储'))
  })
}

function readLegacyCapsules(): CapsuleItem[] {
  try {
    const oldItems = JSON.parse(localStorage.getItem(LEGACY_KEY) || '[]')
    if (!Array.isArray(oldItems)) return []
    return oldItems.map(item => ({
      id: item.id,
      title: item.title || '未命名胶囊',
      type: item.type === 'video' ? 'video' : 'voice',
      message: item.message || '',
      unlockAt: item.triggerDate ? `${item.triggerDate}T09:00` : new Date().toISOString().slice(0, 16),
      status: item.status === 'delivered' ? 'opened' : 'sealed',
      createdAt: item.createdAt || new Date().toISOString(),
    }))
  } catch {
    return []
  }
}

async function migrateLegacyCapsules(database: IDBDatabase) {
  const legacyCapsules = readLegacyCapsules()
  if (!legacyCapsules.length) return
  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    legacyCapsules.forEach(capsule => transaction.objectStore(STORE_NAME).put(capsule))
    transaction.oncomplete = () => { localStorage.removeItem(LEGACY_KEY); resolve() }
    transaction.onerror = () => reject(transaction.error ?? new Error('迁移旧胶囊失败'))
  })
}

function refreshStatus(capsule: CapsuleItem): CapsuleItem {
  if (capsule.status === 'sealed' && new Date(capsule.unlockAt).getTime() <= Date.now()) return { ...capsule, status: 'ready' }
  return capsule
}

export async function getCapsules(): Promise<CapsuleItem[]> {
  const database = await openDatabase()
  try {
    await migrateLegacyCapsules(database)
    const capsules = await new Promise<CapsuleItem[]>((resolve, reject) => {
      const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll()
      request.onsuccess = () => resolve(request.result as CapsuleItem[])
      request.onerror = () => reject(request.error ?? new Error('读取胶囊失败'))
    })
    const refreshed = capsules.map(refreshStatus)
    const changed = refreshed.filter((item, index) => item.status !== capsules[index].status)
    if (changed.length) await saveCapsules(changed)
    return refreshed.sort((first, second) => second.createdAt.localeCompare(first.createdAt))
  } finally { database.close() }
}

async function saveCapsules(capsules: CapsuleItem[]): Promise<void> {
  const database = await openDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      capsules.forEach(capsule => transaction.objectStore(STORE_NAME).put(capsule))
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error ?? new Error('保存胶囊失败'))
    })
  } finally { database.close() }
}

export async function saveCapsule(capsule: CapsuleItem): Promise<void> { await saveCapsules([capsule]) }

export async function getCapsuleById(id: string): Promise<CapsuleItem | undefined> {
  return (await getCapsules()).find(capsule => capsule.id === id)
}

export async function openCapsule(id: string): Promise<CapsuleItem> {
  const capsule = await getCapsuleById(id)
  if (!capsule) throw new Error('胶囊不存在')
  if (capsule.status === 'sealed') throw new Error('还没到开启时间')
  const opened = capsule.status === 'opened' ? capsule : { ...capsule, status: 'opened' as const, openedAt: new Date().toISOString() }
  await saveCapsule(opened)
  return opened
}

export async function deleteCapsule(id: string): Promise<void> {
  const database = await openDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).delete(id)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error ?? new Error('删除胶囊失败'))
    })
  } finally { database.close() }
}
