import test from 'node:test'
import assert from 'node:assert/strict'
import { toAuthenticatedMediaApiPath } from '../src/api.ts'
import { mapCapsule, normalizeUnlockAt } from '../src/store/capsuleStore.ts'
import { isValidInviteCode, normalizeInviteCode } from '../src/store/shareStore.ts'
import { SAS_QUESTIONS, SCL90_QUESTIONS } from '../src/store/assessmentStore.ts'
import { appendPromptToDraft, NARRATIVE_PROMPT_GROUPS } from '../src/store/narrativePrompts.ts'
import { evaluateGentleCareTrigger, isLateNightHour } from '../src/store/gentleCare.ts'

test('12位邀请码格式归一化与有效性校验', () => {
  assert.equal(normalizeInviteCode('  a7b9c2d4e6f8 '), 'A7B9C2D4E6F8')
  assert.equal(isValidInviteCode('a7b9c2d4e6f8'), true)
  assert.equal(isValidInviteCode('A7B9C2D4'), false)
  assert.equal(isValidInviteCode('A7B9C2D4E6F0'), false)
})

test('未开启时光胶囊在前端映射层同样强制清空正文与媒体地址', () => {
  const sealed = mapCapsule({
    id: 1,
    title: '给未来的信',
    type: 'voice',
    message: '后端即使意外返回也不在未开启态保留',
    mediaUrl: '/api/media/12',
    nextTriggerDate: '2027-05-01 09:30:00',
    status: 'pending',
  })
  assert.equal(sealed.status, 'sealed')
  assert.equal(sealed.message, '')
  assert.equal(sealed.mediaUrl, undefined)
  assert.equal(sealed.unlockAt, '2027-05-01T09:30')

  const ready = mapCapsule({
    id: 2,
    title: '到期尚未拆封',
    type: 'image',
    message: '未点开启前不展示',
    mediaUrl: '/api/media/13',
    nextTriggerDate: '2026-12-01T10:00:00',
    status: 'ready',
  })
  assert.equal(ready.status, 'ready')
  assert.equal(ready.message, '')
  assert.equal(ready.mediaUrl, undefined)

  const opened = mapCapsule({
    id: 3,
    title: '已开启胶囊',
    type: 'image',
    message: '你好，未来的自己',
    mediaUrl: '/api/media/14',
    nextTriggerDate: '2026-12-01T10:00:00',
    status: 'opened',
    updatedAt: '2026-12-02 12:00:00',
  })
  assert.equal(opened.status, 'opened')
  assert.equal(opened.message, '你好，未来的自己')
  assert.equal(opened.mediaUrl, '/api/media/14')
  assert.equal(normalizeUnlockAt('2026-12-01 08:15:00'), '2026-12-01T08:15')
})

test('私密媒体引用正确转换为鉴权接口路径（含历史 /uploads 兼容）', () => {
  assert.equal(toAuthenticatedMediaApiPath('/api/media/42'), '/media/42')
  assert.equal(
    toAuthenticatedMediaApiPath('/uploads/memory/abc.jpg'),
    '/media/legacy?path=%2Fuploads%2Fmemory%2Fabc.jpg',
  )
  assert.equal(
    toAuthenticatedMediaApiPath('/uploads/capsule/voice.mp3'),
    '/media/legacy?path=%2Fuploads%2Fcapsule%2Fvoice.mp3',
  )
})

test('心理评估标准题库题量完整性（SAS 20题，SCL-90 90题）', () => {
  assert.equal(SAS_QUESTIONS.length, 20)
  assert.equal(SCL90_QUESTIONS.length, 90)
})

test('结构化叙事护理引导卡三维线索与不覆盖已有草稿', () => {
  assert.equal(NARRATIVE_PROMPT_GROUPS.length, 3)
  for (const group of NARRATIVE_PROMPT_GROUPS) {
    assert.ok(group.prompts.memory.length >= 3)
    assert.ok(group.prompts.share.length >= 3)
    assert.ok(group.prompts.capsule.length >= 3)
  }
  assert.equal(appendPromptToDraft('', '一件温暖的小事'), '「一件温暖的小事」\n')
  assert.equal(
    appendPromptToDraft('我已经写了一段话。', '一句想放下的遗憾'),
    '我已经写了一段话。\n\n「一句想放下的遗憾」\n',
  )
})

test('深夜与高情绪唤起温和关怀条触发逻辑', () => {
  assert.equal(isLateNightHour(23), true)
  assert.equal(isLateNightHour(2), true)
  assert.equal(isLateNightHour(5), false)
  assert.equal(isLateNightHour(14), false)

  // 深夜浏览触发深夜关怀
  assert.equal(evaluateGentleCareTrigger({ hour: 23, viewedCount: 0 })?.reason, 'late_night')
  // 白天刚拆开胶囊触发拆封缓冲关怀
  assert.equal(evaluateGentleCareTrigger({ hour: 15, capsuleJustOpened: true })?.reason, 'capsule_opened')
  // 白天连续翻看 >=4 段记忆触发适度停歇提醒
  assert.equal(evaluateGentleCareTrigger({ hour: 15, viewedCount: 4 })?.reason, 'deep_browsing')
  // 白天常规浏览保持安静不打扰
  assert.equal(evaluateGentleCareTrigger({ hour: 15, viewedCount: 2 }), null)
  // 用户手动收起后不再弹出
  assert.equal(evaluateGentleCareTrigger({ hour: 1, viewedCount: 6, dismissed: true }), null)
})
