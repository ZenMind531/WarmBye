import { useEffect, useState } from 'react'
import { ArrowLeft, CheckCircle2, HeartHandshake, PhoneCall, RefreshCw, ShieldCheck } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  getSupportResources,
  SAS_OPTIONS,
  SAS_QUESTIONS,
  SCL90_OPTIONS,
  SCL90_QUESTIONS,
  submitAssessment,
  type AssessmentStage,
  type AssessmentSupportResponse,
  type ScaleCode,
} from '../store/assessmentStore'

const PAGE_SIZE = 10

export default function CareSupport() {
  const [mode, setMode] = useState<'form' | 'direct_help' | 'submitted'>('form')
  const [scaleCode, setScaleCode] = useState<ScaleCode>('SAS')
  const [stage, setStage] = useState<AssessmentStage>('routine')
  const [answers, setAnswers] = useState<Record<number, number>>({})
  const [page, setPage] = useState(0)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [feedback, setFeedback] = useState<AssessmentSupportResponse | null>(null)

  const questions = scaleCode === 'SAS' ? SAS_QUESTIONS : SCL90_QUESTIONS
  const options = scaleCode === 'SAS' ? SAS_OPTIONS : SCL90_OPTIONS
  const totalPages = Math.ceil(questions.length / PAGE_SIZE)
  const startIndex = page * PAGE_SIZE
  const currentSlice = questions.slice(startIndex, startIndex + PAGE_SIZE)
  const answeredCount = Object.keys(answers).length

  useEffect(() => {
    if (mode === 'direct_help' && !feedback) {
      void getSupportResources()
        .then(setFeedback)
        .catch(() => setError('支持资源读取失败，您仍可直接拨打全国24小时心理援助热线 400-161-9995'))
    }
  }, [mode, feedback])

  const switchScale = (next: ScaleCode) => {
    setScaleCode(next)
    setAnswers({})
    setPage(0)
    setError('')
  }

  const selectAnswer = (questionIndex: number, value: number) => {
    setAnswers(prev => ({ ...prev, [questionIndex]: value }))
    setError('')
  }

  const handleNextPage = () => {
    for (let idx = startIndex; idx < Math.min(questions.length, startIndex + PAGE_SIZE); idx++) {
      if (!answers[idx]) {
        setError(`本页第 ${idx + 1} 题尚未选择，请按最近一周的真实感受轻触一项`)
        return
      }
    }
    setError('')
    setPage(p => Math.min(totalPages - 1, p + 1))
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleSubmit = async () => {
    const ordered: number[] = []
    for (let i = 0; i < questions.length; i++) {
      if (!answers[i]) {
        const targetPage = Math.floor(i / PAGE_SIZE)
        setPage(targetPage)
        setError(`第 ${i + 1} 题尚未选择，完成后即可保存`)
        return
      }
      ordered.push(answers[i])
    }

    setSubmitting(true)
    setError('')
    try {
      const res = await submitAssessment(scaleCode, stage, ordered)
      setFeedback(res)
      setMode('submitted')
      window.scrollTo({ top: 0, behavior: 'smooth' })
    } catch (err) {
      setError(err instanceof Error ? err.message : '保存失败，请稍后重试')
    } finally {
      setSubmitting(false)
    }
  }

  const resetForm = () => {
    setAnswers({})
    setPage(0)
    setError('')
    setMode('form')
  }

  return (
    <main className="min-h-screen bg-[#f1f1ea] px-5 pb-24 pt-24 text-[#26372e] sm:px-8">
      <div className="mx-auto max-w-4xl">
        <header className="border-b border-[#26372e]/25 pb-8">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#65746a] hover:text-[#26372e]">
              <ArrowLeft className="h-4 w-4" /> 回到首页
            </Link>
            <button
              type="button"
              onClick={() => setMode(mode === 'direct_help' ? 'form' : 'direct_help')}
              className="inline-flex items-center gap-2 border border-[#26372e]/30 bg-[#f8f8f3] px-3.5 py-2 text-xs text-[#26372e] hover:border-[#2f5a4b]"
            >
              <PhoneCall className="h-3.5 w-3.5 text-[#2f5a4b]" />
              {mode === 'direct_help' ? '返回状态记录问卷' : '无需填表，直接查看援助热线与指引'}
            </button>
          </div>
          <p className="mt-10 text-xs tracking-[0.2em] text-[#65746a]">GENTLE SELF-CARE & SUPPORT</p>
          <h1 className="mt-4 font-display text-4xl font-normal tracking-[-0.04em] sm:text-5xl">照看此刻的自己。</h1>
          <p className="mt-4 max-w-2xl text-sm leading-7 text-[#526258]">
            想念与情绪起伏并非需要被“纠正”的问题。这份记录不会向你展示任何冰冷的评分或诊断结论，完成后我们将为你呈现温和的日常调适指引与 24 小时专业心理陪伴渠道。
          </p>
          <div className="mt-5 inline-flex items-center gap-2 bg-[#e5e9df] px-3.5 py-2 text-xs text-[#415248]">
            <ShieldCheck className="h-4 w-4 shrink-0 text-[#2f5a4b]" />
            <span>去标签化保护：前台不展示量表得分或评估结论，记录仅加密用于课题组人文关怀研究与支持匹配。</span>
          </div>
        </header>

        {error && (
          <p role="alert" className="mt-6 border-l-2 border-[#8a5144] bg-[#eee1d9] px-4 py-3 text-sm text-[#753d33]">
            {error}
          </p>
        )}

        {(mode === 'submitted' || mode === 'direct_help') && feedback ? (
          <section className="mt-10 space-y-10">
            <div className="border border-[#26372e]/20 bg-[#f8f8f3] p-6 sm:p-8">
              <div className="flex items-center gap-2 text-xs tracking-[0.16em] text-[#2f5a4b]">
                <CheckCircle2 className="h-4 w-4" />
                <span>{mode === 'submitted' ? '记录已妥善安放' : '专业陪伴与支持'}</span>
              </div>
              <h2 className="mt-4 font-display text-3xl font-normal">{feedback.gentleTitle}</h2>
              <p className="mt-4 max-w-2xl text-sm leading-8 text-[#415248]">{feedback.comfortMessage}</p>
            </div>

            {/* 若后台判定情绪负荷较高，优先置顶展示24小时专业心理援助热线（不展示任何分数或标签） */}
            <section className={`border p-6 sm:p-8 ${feedback.recommendPrioritySupport ? 'border-[#2f5a4b] bg-[#e4ebe3]' : 'border-[#26372e]/20 bg-[#e8ebe3]'}`}>
              <div className="flex items-center gap-2 text-xs tracking-[0.18em] text-[#2f5a4b]">
                <HeartHandshake className="h-4 w-4" />
                <span>24 小时心理援助热线与专业转介</span>
              </div>
              <h3 className="mt-3 font-display text-2xl font-normal">需要有人陪你说说话时，他们一直都在</h3>
              <p className="mt-2 text-sm leading-7 text-[#526258]">
                {feedback.recommendPrioritySupport
                  ? '如果你最近感到疲惫或难以独自消化情绪，非常建议优先拨打以下免费公益心理援助热线，或前往学校心理中心、社区心理服务站与专业咨询师聊一聊。'
                  : '无论何时感到孤单、失眠或情绪沉重，都可以随时拨打以下免费公益心理热线寻求专业倾听与支持。'}
              </p>
              <div className="mt-6 grid gap-4 sm:grid-cols-3">
                {feedback.helplines.map(line => (
                  <a
                    key={line.displayPhone}
                    href={`tel:${line.dialPhone}`}
                    className="flex flex-col justify-between border border-[#26372e]/20 bg-[#f8f8f3] p-5 transition-colors hover:border-[#2f5a4b]"
                  >
                    <div>
                      <p className="text-xs text-[#65746a]">{line.hours}</p>
                      <p className="mt-2 text-sm font-medium text-[#26372e]">{line.name}</p>
                      <p className="mt-2 font-display text-2xl text-[#2f5a4b]">{line.displayPhone}</p>
                    </div>
                    <p className="mt-4 text-xs leading-5 text-[#65746a]">{line.description}</p>
                  </a>
                ))}
              </div>
            </section>

            <section>
              <p className="text-xs tracking-[0.18em] text-[#65746a]">日常身心调适与哀伤关怀指引</p>
              <div className="mt-4 grid gap-4 sm:grid-cols-2">
                {feedback.guidanceItems.map(item => (
                  <article key={item.title} className="border border-[#26372e]/15 bg-[#f8f8f3] p-6">
                    <p className="text-xs tracking-[0.14em] text-[#65746a]">{item.category}</p>
                    <h4 className="mt-2 font-display text-xl font-normal">{item.title}</h4>
                    <p className="mt-3 text-sm leading-7 text-[#526258]">{item.detail}</p>
                  </article>
                ))}
              </div>
            </section>

            <div className="flex flex-wrap items-center gap-4 border-t border-[#26372e]/15 pt-6">
              <button
                type="button"
                onClick={resetForm}
                className="inline-flex items-center gap-2 border border-[#26372e]/30 px-4 py-2.5 text-sm text-[#26372e] hover:border-[#2f5a4b]"
              >
                <RefreshCw className="h-4 w-4" /> 重新填写一份记录
              </button>
              <Link to="/memory" className="text-sm text-[#65746a] underline-offset-4 hover:text-[#26372e] hover:underline">
                回到时光记忆墙
              </Link>
            </div>
          </section>
        ) : (
          <section className="mt-10">
            <div className="grid gap-4 border-b border-[#26372e]/15 pb-8 sm:grid-cols-2">
              <div>
                <p className="text-xs tracking-[0.14em] text-[#65746a]">选择记录方式</p>
                <div className="mt-3 grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => switchScale('SAS')}
                    className={`border p-3.5 text-left transition-colors ${scaleCode === 'SAS' ? 'border-[#2f5a4b] bg-[#e6ece4]' : 'border-[#26372e]/20 bg-[#f8f8f3]'}`}
                  >
                    <strong className="block text-sm font-medium">情绪感受简录</strong>
                    <span className="mt-1 block text-xs text-[#65746a]">20 题 · 约 3 分钟</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => switchScale('SCL90')}
                    className={`border p-3.5 text-left transition-colors ${scaleCode === 'SCL90' ? 'border-[#2f5a4b] bg-[#e6ece4]' : 'border-[#26372e]/20 bg-[#f8f8f3]'}`}
                  >
                    <strong className="block text-sm font-medium">身心状态详录</strong>
                    <span className="mt-1 block text-xs text-[#65746a]">90 题 · 分页填写</span>
                  </button>
                </div>
              </div>

              <div>
                <p className="text-xs tracking-[0.14em] text-[#65746a]">当前阶段</p>
                <div className="mt-3 grid grid-cols-3 gap-2">
                  {([
                    { key: 'pre', label: '初次使用' },
                    { key: 'routine', label: '日常记录' },
                    { key: 'post', label: '阶段回访' },
                  ] as const).map(item => (
                    <button
                      key={item.key}
                      type="button"
                      onClick={() => setStage(item.key)}
                      className={`border px-3 py-3.5 text-xs font-medium transition-colors ${stage === item.key ? 'border-[#2f5a4b] bg-[#e6ece4] text-[#26372e]' : 'border-[#26372e]/20 bg-[#f8f8f3] text-[#65746a]'}`}
                    >
                      {item.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <div className="mt-6 flex items-center justify-between text-xs text-[#65746a]">
              <span>请根据<strong>最近一周</strong>的实际感受选择最贴近的一项（答案无对错之分）</span>
              <span>已选 {answeredCount} / {questions.length} 题（第 {page + 1}/{totalPages} 页）</span>
            </div>
            <div className="mt-2 h-1.5 w-full bg-[#dce0d6]">
              <div
                className="h-full bg-[#2f5a4b] transition-all duration-300"
                style={{ width: `${Math.round((answeredCount / questions.length) * 100)}%` }}
              />
            </div>

            <div className="mt-8 divide-y divide-[#26372e]/15">
              {currentSlice.map((question, offset) => {
                const index = startIndex + offset
                const selected = answers[index]
                return (
                  <div key={index} className="py-6">
                    <p className="text-sm font-medium text-[#26372e]">
                      <span className="mr-2 text-xs text-[#65746a]">{String(index + 1).padStart(2, '0')}.</span>
                      {question}
                    </p>
                    <div className={`mt-3 grid gap-2 ${options.length === 4 ? ' sm:grid-cols-4' : 'grid-cols-2 sm:grid-cols-5'}`}>
                      {options.map(opt => (
                        <button
                          key={opt.value}
                          type="button"
                          onClick={() => selectAnswer(index, opt.value)}
                          className={`border px-3 py-2.5 text-left text-xs transition-colors ${
                            selected === opt.value
                              ? 'border-[#2f5a4b] bg-[#2f5a4b] text-[#f7f7f1]'
                              : 'border-[#26372e]/20 bg-[#f8f8f3] text-[#415248] hover:border-[#2f5a4b]/60'
                          }`}
                        >
                          {opt.label}
                        </button>
                      ))}
                    </div>
                  </div>
                )
              })}
            </div>

            <div className="mt-8 flex items-center justify-between border-t border-[#26372e]/20 pt-6">
              <button
                type="button"
                disabled={page === 0}
                onClick={() => { setPage(p => Math.max(0, p - 1)); window.scrollTo({ top: 0, behavior: 'smooth' }) }}
                className="border border-[#26372e]/30 px-4 py-2.5 text-sm disabled:opacity-40"
              >
                上一页
              </button>

              {page < totalPages - 1 ? (
                <button
                  type="button"
                  onClick={handleNextPage}
                  className="bg-[#26372e] px-6 py-2.5 text-sm text-[#f7f7f1] hover:bg-[#1c2922]"
                >
                  下一页
                </button>
              ) : (
                <button
                  type="button"
                  disabled={submitting}
                  onClick={() => void handleSubmit()}
                  className="bg-[#2f5a4b] px-6 py-3 text-sm text-[#f7f7f1] hover:bg-[#263f35] disabled:opacity-60"
                >
                  {submitting ? '正在保存…' : '完成记录，获取关怀指引'}
                </button>
              )}
            </div>
          </section>
        )}
      </div>
    </main>
  )
}
