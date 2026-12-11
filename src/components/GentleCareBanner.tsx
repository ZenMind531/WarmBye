import { useState } from 'react'
import { HeartHandshake, MoonStar, PhoneCall, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { evaluateGentleCareTrigger } from '../store/gentleCare'

const DISMISS_KEY = 'warmbye_gentle_care_dismissed'

interface GentleCareBannerProps {
  viewedCount?: number
  capsuleJustOpened?: boolean
}

export default function GentleCareBanner({ viewedCount = 0, capsuleJustOpened = false }: GentleCareBannerProps) {
  const [dismissed, setDismissed] = useState<boolean>(() => sessionStorage.getItem(DISMISS_KEY) === '1')

  const prompt = evaluateGentleCareTrigger({
    hour: new Date().getHours(),
    viewedCount,
    capsuleJustOpened,
    dismissed,
  })

  if (!prompt) {
    return null
  }

  const handleDismiss = () => {
    sessionStorage.setItem(DISMISS_KEY, '1')
    setDismissed(true)
  }

  const Icon = prompt.reason === 'late_night' ? MoonStar : HeartHandshake

  return (
    <aside
      aria-label="温和情绪关怀提示"
      className="mx-auto mt-14 max-w-5xl border border-[#26372e]/20 bg-[#e4ebe3] px-5 py-5 text-[#26372e] sm:px-7"
    >
      <div className="flex items-start justify-between gap-4">
        <div className="flex items-start gap-3">
          <Icon className="mt-0.5 h-4 w-4 shrink-0 text-[#2f5a4b]" />
          <div>
            <p className="text-xs tracking-[0.16em] text-[#2f5a4b]">{prompt.eyebrow}</p>
            <p className="mt-2 max-w-2xl text-sm leading-7 text-[#415248]">{prompt.message}</p>
            <div className="mt-4 flex flex-wrap items-center gap-5 text-xs">
              <a
                href="tel:4001619995"
                className="inline-flex items-center gap-1.5 font-medium text-[#26372e] underline-offset-4 hover:text-[#2f5a4b] hover:underline"
              >
                <PhoneCall className="h-3.5 w-3.5 text-[#2f5a4b]" />
                24 小时心理援助热线：400-161-9995
              </a>
              <a
                href="tel:12356"
                className="inline-flex items-center gap-1.5 text-[#526258] underline-offset-4 hover:text-[#26372e] hover:underline"
              >
                全国统一心理援助热线：12356
              </a>
              <Link
                to="/care"
                className="border-b border-[#26372e]/50 pb-0.5 text-[#26372e] hover:border-[#2f5a4b] hover:text-[#2f5a4b]"
              >
                呼吸放松与日常调适指引
              </Link>
            </div>
          </div>
        </div>
        <button
          type="button"
          onClick={handleDismiss}
          aria-label="暂时收起关怀提示"
          className="p-1 text-[#65746a] hover:text-[#26372e]"
        >
          <X className="h-4 w-4" />
        </button>
      </div>
    </aside>
  )
}
