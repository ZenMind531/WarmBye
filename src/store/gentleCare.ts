export type GentleCareReason = 'late_night' | 'capsule_opened' | 'deep_browsing'

export interface GentleCareContext {
  hour: number
  viewedCount?: number
  capsuleJustOpened?: boolean
  dismissed?: boolean
}

export interface GentleCarePrompt {
  reason: GentleCareReason
  eyebrow: string
  message: string
}

/** 深夜与凌晨高脆弱时段：23:00 至次日 05:00 前 */
export function isLateNightHour(hour: number): boolean {
  return hour >= 23 || hour < 5
}

export function evaluateGentleCareTrigger(ctx: GentleCareContext): GentleCarePrompt | null {
  if (ctx.dismissed) {
    return null
  }
  if (isLateNightHour(ctx.hour)) {
    return {
      reason: 'late_night',
      eyebrow: '深夜温和陪伴',
      message: '夜深了。如果在安静回看时感到有些疲惫或心里发紧，不妨先合上页面喝口温水、早些休息。需要有人倾听时，24 小时心理援助热线一直都在。',
    }
  }
  if (ctx.capsuleJustOpened) {
    return {
      reason: 'capsule_opened',
      eyebrow: '温柔照看此刻',
      message: '刚拆开一段封存已久的时光，思绪与情绪有起伏是很自然的事。请给自己留一点缓慢呼吸与缓冲的时间。',
    }
  }
  if ((ctx.viewedCount ?? 0) >= 4) {
    return {
      reason: 'deep_browsing',
      eyebrow: '适度停歇提醒',
      message: '你已经连续回看了好几段珍贵的回忆。想念不必一次翻完，若觉得情绪有些沉重，可以先停下来舒缓一下身心。',
    }
  }
  return null
}
