import { useEffect, useState } from 'react'
import { ArrowLeft, ChevronDown, ChevronUp, Download, Filter, ShieldAlert } from 'lucide-react'
import { Link } from 'react-router-dom'
import {
  downloadAdminAssessmentsCsv,
  getAdminAssessments,
  type AdminAssessmentOverview,
  type AdminAssessmentRecord,
} from '../store/assessmentStore'

function riskBadge(level: AdminAssessmentRecord['riskLevel']) {
  switch (level) {
    case 'high':
      return { label: '高关注预警', className: 'bg-[#8a5144] text-white' }
    case 'moderate':
      return { label: '中度关注', className: 'bg-[#c98b5b] text-white' }
    case 'mild':
      return { label: '轻度关注', className: 'bg-[#d9d2b6] text-[#3d3a29]' }
    default:
      return { label: '常态范围', className: 'bg-[#dce4d8] text-[#26372e]' }
  }
}

function stageText(stage: string) {
  if (stage === 'pre') return '初次前测'
  if (stage === 'post') return '阶段后测'
  return '日常记录'
}

function formatTime(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime())
    ? value
    : new Intl.DateTimeFormat('zh-CN', { dateStyle: 'medium', timeStyle: 'short' }).format(date)
}

export default function AdminAssessments() {
  const [scaleFilter, setScaleFilter] = useState('')
  const [riskFilter, setRiskFilter] = useState('')
  const [overview, setOverview] = useState<AdminAssessmentOverview | null>(null)
  const [expandedId, setExpandedId] = useState<number | null>(null)
  const [loading, setLoading] = useState(true)
  const [exporting, setExporting] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true)
    setError('')
    void getAdminAssessments(scaleFilter || undefined, riskFilter || undefined)
      .then(setOverview)
      .catch(err => setError(err instanceof Error ? err.message : '后台评估数据读取失败'))
      .finally(() => setLoading(false))
  }, [scaleFilter, riskFilter])

  const handleExport = async () => {
    setExporting(true)
    try {
      await downloadAdminAssessmentsCsv(scaleFilter || undefined)
    } catch (err) {
      setError(err instanceof Error ? err.message : '导出 CSV 失败')
    } finally {
      setExporting(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f1f1ea] px-5 pb-24 pt-24 text-[#26372e] sm:px-8">
      <div className="mx-auto max-w-6xl">
        <header className="flex flex-wrap items-start justify-between gap-4 border-b border-[#26372e]/25 pb-8">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#65746a] hover:text-[#26372e]">
              <ArrowLeft className="h-4 w-4" /> 返回首页
            </Link>
            <p className="mt-8 text-xs tracking-[0.2em] text-[#65746a]">RESEARCHER & ADMIN CONSOLE</p>
            <h1 className="mt-3 font-display text-4xl font-normal tracking-[-0.04em]">心理评估科研后台</h1>
            <p className="mt-3 max-w-2xl text-sm leading-7 text-[#526258]">
              本页面仅课题组后台研究人员可见。普通用户前台已严格屏蔽以下所有量表得分、因子分与评估参考结论，请遵守科研伦理对受试者数据进行保密管理。
            </p>
          </div>
          <button
            type="button"
            disabled={exporting}
            onClick={() => void handleExport()}
            className="inline-flex items-center gap-2 bg-[#2f5a4b] px-4 py-2.5 text-sm text-[#f7f7f1] hover:bg-[#263f35] disabled:opacity-60"
          >
            <Download className="h-4 w-4" />
            {exporting ? '正在导出…' : '导出科研数据 (CSV)'}
          </button>
        </header>

        {error && (
          <p role="alert" className="mt-6 border-l-2 border-[#8a5144] bg-[#eee1d9] px-4 py-3 text-sm text-[#753d33]">
            {error}
          </p>
        )}

        {overview && (
          <section className="mt-8 grid gap-4 sm:grid-cols-4">
            <div className="border border-[#26372e]/20 bg-[#f8f8f3] p-5">
              <p className="text-xs text-[#65746a]">累计测评记录</p>
              <p className="mt-2 font-display text-3xl">{overview.totalCount}</p>
            </div>
            <div className="border border-[#8a5144]/30 bg-[#f5ebe6] p-5">
              <p className="flex items-center gap-1.5 text-xs text-[#8a5144]">
                <ShieldAlert className="h-3.5 w-3.5" /> 中高负荷重点关注
              </p>
              <p className="mt-2 font-display text-3xl text-[#8a5144]">{overview.highAttentionCount}</p>
            </div>
            <div className="border border-[#26372e]/20 bg-[#f8f8f3] p-5">
              <p className="text-xs text-[#65746a]">SAS 平均标准分</p>
              <p className="mt-2 font-display text-3xl">{overview.avgSasStandardScore ?? '—'}</p>
            </div>
            <div className="border border-[#26372e]/20 bg-[#f8f8f3] p-5">
              <p className="text-xs text-[#65746a]">SCL-90 平均总均分</p>
              <p className="mt-2 font-display text-3xl">{overview.avgScl90MeanScore ?? '—'}</p>
            </div>
          </section>
        )}

        <section className="mt-8 flex flex-wrap items-center gap-4 border-y border-[#26372e]/15 py-4 text-sm">
          <span className="inline-flex items-center gap-1.5 text-xs text-[#65746a]">
            <Filter className="h-3.5 w-3.5" /> 筛选记录：
          </span>
          <select
            value={scaleFilter}
            onChange={e => setScaleFilter(e.target.value)}
            className="border border-[#26372e]/25 bg-[#f8f8f3] px-3 py-1.5 text-xs outline-none"
          >
            <option value="">全部量表 (SAS + SCL-90)</option>
            <option value="SAS">仅 SAS 焦虑自评量表</option>
            <option value="SCL90">仅 SCL-90 症状自评量表</option>
          </select>
          <select
            value={riskFilter}
            onChange={e => setRiskFilter(e.target.value)}
            className="border border-[#26372e]/25 bg-[#f8f8f3] px-3 py-1.5 text-xs outline-none"
          >
            <option value="">全部关注等级</option>
            <option value="high">高关注预警</option>
            <option value="moderate">中度关注</option>
            <option value="mild">轻度关注</option>
            <option value="normal">常态范围</option>
          </select>
        </section>

        {loading ? (
          <p className="py-20 text-center text-sm text-[#65746a]">正在读取科研评估数据…</p>
        ) : !overview || overview.records.length === 0 ? (
          <p className="py-20 text-center text-sm text-[#65746a]">暂无符合筛选条件的心理评估记录。</p>
        ) : (
          <div className="mt-6 divide-y divide-[#26372e]/15 border-b border-[#26372e]/15">
            {overview.records.map(record => {
              const badge = riskBadge(record.riskLevel)
              const expanded = expandedId === record.id
              const factors = record.subscales?.factors
              return (
                <article key={record.id} className="bg-[#f8f8f3]/70 p-5 transition-colors hover:bg-[#f8f8f3]">
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div className="space-y-1.5">
                      <div className="flex flex-wrap items-center gap-2.5">
                        <span className={`px-2 py-0.5 text-xs font-medium ${badge.className}`}>{badge.label}</span>
                        <span className="border border-[#26372e]/20 px-2 py-0.5 text-xs font-medium">{record.scaleCode}</span>
                        <span className="text-xs text-[#65746a]">{stageText(record.stage)}</span>
                        <span className="text-sm font-medium">{record.userNickname}</span>
                        {record.userPhone && <span className="text-xs text-[#65746a]">({record.userPhone})</span>}
                      </div>
                      <p className="text-sm leading-7 text-[#26372e]">{record.clinicalSummary}</p>
                    </div>

                    <div className="flex items-center gap-5 text-right">
                      <div>
                        <p className="text-xs text-[#65746a]">
                          {record.scaleCode === 'SAS' ? '粗分 / 标准分' : '总分 / 总均分'}
                        </p>
                        <p className="mt-0.5 font-display text-2xl">
                          {record.rawScore} <span className="text-sm text-[#65746a]">/ {record.standardScore}</span>
                        </p>
                      </div>
                      <div className="text-xs text-[#65746a]">{formatTime(record.createdAt)}</div>
                      <button
                        type="button"
                        onClick={() => setExpandedId(expanded ? null : record.id)}
                        className="inline-flex items-center gap-1 border border-[#26372e]/20 px-2.5 py-1.5 text-xs hover:border-[#2f5a4b]"
                      >
                        {expanded ? <>收起 <ChevronUp className="h-3.5 w-3.5" /></> : <>维度明细 <ChevronDown className="h-3.5 w-3.5" /></>}
                      </button>
                    </div>
                  </div>

                  {expanded && (
                    <div className="mt-4 border-t border-[#26372e]/15 pt-4 text-xs text-[#415248]">
                      {factors && Object.keys(factors).length > 0 ? (
                        <div>
                          <p className="font-medium text-[#26372e]">
                            SCL-90 十因子均分明细（阳性项目数：{record.subscales.positiveCount ?? 0}，阳性症状均分：{record.subscales.positiveSymptomMean ?? 0}）
                          </p>
                          <div className="mt-2.5 grid grid-cols-2 gap-2 sm:grid-cols-5">
                            {Object.entries(factors).map(([name, score]) => (
                              <div
                                key={name}
                                className={`border px-3 py-2 ${Number(score) >= 2 ? 'border-[#8a5144]/50 bg-[#f5ebe6]' : 'border-[#26372e]/15 bg-[#f1f1ea]'}`}
                              >
                                <span className="text-[#65746a]">{name}</span>
                                <strong className="ml-2 text-sm text-[#26372e]">{score}</strong>
                              </div>
                            ))}
                          </div>
                        </div>
                      ) : (
                        <p>
                          SAS 正向计分题合计：{record.subscales?.directItemsScore ?? '—'} 分；反向计分题折算合计：{record.subscales?.reverseItemsScore ?? '—'} 分。
                        </p>
                      )}
                      <p className="mt-3 break-all text-[#65746a]">
                        原始逐题作答（共 {record.answers.length} 题）：[{record.answers.join(', ')}]
                      </p>
                    </div>
                  )}
                </article>
              )
            })}
          </div>
        )}
      </div>
    </main>
  )
}
