/**
 * API 接口层 — 按模块组织
 */
import { request, uploadFile } from '@/utils/request'

// ---- 用户 ----
export function wxLogin(data: { code: string; nickname?: string; avatarUrl?: string }) {
  return request<{ token: string; user: any }>({
    url: '/user/wx-login',
    method: 'POST',
    data,
  })
}

// ---- 逝者档案 ----
export function createDeceased(data: any) {
  return request({ url: '/deceased', method: 'POST', data })
}

export function getDeceasedList() {
  return request<any[]>({ url: '/deceased' })
}

export function getDeceasedDetail(id: number) {
  return request<any>({ url: `/deceased/${id}` })
}

// ---- 记忆墙 ----
export function createMemory(data: any) {
  return request({ url: '/memory', method: 'POST', data })
}

export function getMemoryList(deceasedId: number, page = 1, size = 20) {
  return request<any>({ url: `/memory?deceasedId=${deceasedId}&page=${page}&size=${size}` })
}

// ---- 时光胶囊 ----
export function createCapsule(data: any) {
  return request({ url: '/capsule', method: 'POST', data })
}

export function getCapsuleList(deceasedId?: number) {
  const query = deceasedId ? `?deceasedId=${deceasedId}` : ''
  return request<any[]>({ url: `/capsule${query}` })
}

// ---- 留言 ----
export function createComment(data: { targetType: string; targetId: number; content: string }) {
  return request({ url: '/comment', method: 'POST', data })
}

export function getCommentList(targetType: string, targetId: number) {
  return request<any[]>({ url: `/comment?targetType=${targetType}&targetId=${targetId}` })
}

// ---- 文件上传 ----
export { uploadFile }
