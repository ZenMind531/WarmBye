export type NarrativeCategory = 'warmth' | 'bond' | 'release'
export type NarrativeScene = 'memory' | 'share' | 'capsule'

export interface NarrativePromptGroup {
  key: NarrativeCategory
  label: string
  subtitle: string
  prompts: Record<NarrativeScene, string[]>
}

export const NARRATIVE_PROMPT_GROUPS: NarrativePromptGroup[] = [
  {
    key: 'warmth',
    label: '日常微光',
    subtitle: '从具体的小事与感官细节温和落笔',
    prompts: {
      memory: [
        '这张照片拍下前后，发生了哪件如今回想起来觉得温暖的小事？',
        '那天周围的声音、气味或天气是什么样子的？',
        '他/她平时最常做的一道菜，或家里最熟悉的角落是什么模样？',
      ],
      share: [
        '大家坐在一起时，他/她最常念叨的一句口头禅或小习惯是什么？',
        '有没有一件只有家里人才知道的、想起来会轻轻笑出来的小事？',
        '某一次节假日或寻常饭桌上，让你印象最深的一个画面是什么？',
      ],
      capsule: [
        '此刻窗外是什么季节？今天生活里有什么想顺手记下来的小细节？',
        '最近哪一刻让你突然想起过去的一段温暖时光？',
        '选一件今天发生的小事，留给未来的自己回看。',
      ],
    },
  },
  {
    key: 'bond',
    label: '持续联结',
    subtitle: '看见那份爱与影响如何继续留在生活里',
    prompts: {
      memory: [
        '他/她曾教给你的哪一个习惯或生活态度，至今仍在陪伴着你？',
        '如果此刻并肩看着这张照片，你想告诉他/她最近生活里的什么变化？',
        '在你身上的哪一个瞬间，你会觉得“原来我也越来越像他/她了”？',
      ],
      share: [
        '他/她留给这个家庭最珍贵的一份品质或心意是什么？',
        '最近生活里发生了什么事，让你很想和家人们一起告诉他/她？',
        '我们每个人记忆里的他/她，拼在一起是怎样温暖的模样？',
      ],
      capsule: [
        '等到开启这颗胶囊的那一天，你希望自己正带着怎样的心情生活？',
        '把一句曾支撑过你的叮嘱封存起来，留给未来的某个重要日子。',
        '写下一句对未来自己的肯定：无论走得快或慢，能走到那天就已经很好。',
      ],
    },
  },
  {
    key: 'release',
    label: '释怀与安放',
    subtitle: '梳理未尽之言，温和接纳与宽慰自己',
    prompts: {
      memory: [
        '有没有一句当时没来得及说出口的感谢，今天可以轻轻写在这里？',
        '如果曾为某件小事感到遗憾，试着对当时的自己说一句：“在那个时刻，我已经尽力了。”',
        '不必强求把思念整理得很圆满，写下此刻最真实的一句话就好。',
      ],
      share: [
        '有什么一直放在心底的牵挂，愿意在这里和家人一起轻轻放下？',
        '写下一句彼此宽慰的话——给怀念的人，也给一直认真生活的家人们。',
        '谢谢彼此曾认真陪伴走过那一程。',
      ],
      capsule: [
        '有没有一份此刻觉得沉重的遗憾或愧疚，想先封存在这里，交给时间慢慢沉淀？',
        '写给未来的自己：希望你拆开这封信时，已经能够更温柔地原谅和照顾自己。',
        '把当下暂时放不下的心事暂存于此，允许自己今晚先好好休息。',
      ],
    },
  },
]

export function appendPromptToDraft(currentText: string, prompt: string): string {
  const trimmedPrompt = `「${prompt}」\n`
  if (!currentText.trim()) {
    return trimmedPrompt
  }
  return `${currentText.replace(/\s+$/, '')}\n\n${trimmedPrompt}`
}
