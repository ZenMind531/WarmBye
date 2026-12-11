import { useState } from 'react'
import { ChevronDown, ChevronUp, Feather, RefreshCw } from 'lucide-react'
import {
  NARRATIVE_PROMPT_GROUPS,
  type NarrativeCategory,
  type NarrativeScene,
} from '../store/narrativePrompts'

interface NarrativePromptCardProps {
  scene: NarrativeScene
  onApply: (prompt: string) => void
}

export default function NarrativePromptCard({ scene, onApply }: NarrativePromptCardProps) {
  const [open, setOpen] = useState(false)
  const [category, setCategory] = useState<NarrativeCategory>('warmth')
  const [promptIndex, setPromptIndex] = useState(0)

  const activeGroup = NARRATIVE_PROMPT_GROUPS.find(g => g.key === category) ?? NARRATIVE_PROMPT_GROUPS[0]
  const list = activeGroup.prompts[scene]
  const currentPrompt = list[promptIndex % list.length]

  const switchCategory = (next: NarrativeCategory) => {
    setCategory(next)
    setPromptIndex(0)
  }

  const nextPrompt = () => {
    setPromptIndex(i => (i + 1) % list.length)
  }

  return (
    <div className="border border-[#26372e]/18 bg-[#e9ece3]/70 text-[#26372e]">
      <button
        type="button"
        onClick={() => setOpen(v => !v)}
        className="flex w-full items-center justify-between px-4 py-2.5 text-left text-xs text-[#526258] transition-colors hover:text-[#26372e]"
      >
        <span className="inline-flex items-center gap-2">
          <Feather className="h-3.5 w-3.5 text-[#2f5a4b]" />
          <span>不知道从何写起？试试温和叙事引导</span>
        </span>
        {open ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
      </button>

      {open && (
        <div className="border-t border-[#26372e]/15 px-4 py-3.5">
          <div className="flex flex-wrap items-center gap-2">
            {NARRATIVE_PROMPT_GROUPS.map(group => (
              <button
                key={group.key}
                type="button"
                onClick={() => switchCategory(group.key)}
                className={`px-2.5 py-1 text-xs transition-colors ${
                  category === group.key
                    ? 'bg-[#2f5a4b] text-[#f7f7f1]'
                    : 'border border-[#26372e]/20 bg-[#f8f8f3] text-[#526258] hover:border-[#2f5a4b]'
                }`}
              >
                {group.label}
              </button>
            ))}
            <span className="ml-1 text-[11px] text-[#65746a]">{activeGroup.subtitle}</span>
          </div>

          <p className="mt-3 border-l-2 border-[#2f5a4b] bg-[#f8f8f3] px-3.5 py-2.5 text-sm leading-7 text-[#26372e]">
            {currentPrompt}
          </p>

          <div className="mt-3 flex items-center justify-between gap-3 text-xs">
            <button
              type="button"
              onClick={nextPrompt}
              className="inline-flex items-center gap-1.5 text-[#65746a] hover:text-[#26372e]"
            >
              <RefreshCw className="h-3 w-3" /> 换一条线索
            </button>
            <button
              type="button"
              onClick={() => onApply(currentPrompt)}
              className="border-b border-[#2f5a4b] pb-0.5 font-medium text-[#2f5a4b] hover:text-[#26372e]"
            >
              带入下方作为写作提示
            </button>
          </div>
        </div>
      )}
    </div>
  )
}
