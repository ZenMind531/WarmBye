export interface MemoryItem {
  id: string
  title: string
  date: string
  desc: string
  src: string
  isLive?: boolean
  video?: Blob
  videoSrc?: string
  createdAt: string
}

const LEGACY_KEY = 'wf_memories'
const DATABASE_NAME = 'warm-bye'
const STORE_NAME = 'memories'

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    const request = indexedDB.open(DATABASE_NAME, 1)
    request.onupgradeneeded = () => {
      const database = request.result
      if (!database.objectStoreNames.contains(STORE_NAME)) {
        database.createObjectStore(STORE_NAME, { keyPath: 'id' })
      }
    }
    request.onsuccess = () => resolve(request.result)
    request.onerror = () => reject(request.error ?? new Error('无法打开本地存储'))
  })
}

function readLegacyMemories(): MemoryItem[] {
  try {
    const value = JSON.parse(localStorage.getItem(LEGACY_KEY) || '[]')
    return Array.isArray(value) ? value : []
  } catch {
    return []
  }
}

async function migrateLegacyMemories(database: IDBDatabase): Promise<void> {
  const legacyMemories = readLegacyMemories()
  if (!legacyMemories.length) return

  await new Promise<void>((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, 'readwrite')
    const store = transaction.objectStore(STORE_NAME)
    legacyMemories.forEach(memory => store.put(memory))
    transaction.oncomplete = () => {
      localStorage.removeItem(LEGACY_KEY)
      resolve()
    }
    transaction.onerror = () => reject(transaction.error ?? new Error('迁移历史记忆失败'))
  })
}

export async function getMemories(): Promise<MemoryItem[]> {
  const database = await openDatabase()
  try {
    await migrateLegacyMemories(database)
    return await new Promise<MemoryItem[]>((resolve, reject) => {
      const request = database.transaction(STORE_NAME, 'readonly').objectStore(STORE_NAME).getAll()
      request.onsuccess = () => resolve((request.result as MemoryItem[]).sort((first, second) => second.id.localeCompare(first.id)))
      request.onerror = () => reject(request.error ?? new Error('读取记忆失败'))
    })
  } finally {
    database.close()
  }
}

export async function saveMemory(memory: MemoryItem): Promise<void> {
  const database = await openDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).put(memory)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error ?? new Error('保存记忆失败'))
    })
  } finally {
    database.close()
  }
}

export async function deleteMemory(id: string): Promise<void> {
  const database = await openDatabase()
  try {
    await new Promise<void>((resolve, reject) => {
      const transaction = database.transaction(STORE_NAME, 'readwrite')
      transaction.objectStore(STORE_NAME).delete(id)
      transaction.oncomplete = () => resolve()
      transaction.onerror = () => reject(transaction.error ?? new Error('删除记忆失败'))
    })
  } finally {
    database.close()
  }
}
