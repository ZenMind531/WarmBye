import { useEffect, useState } from 'react'
import { ArrowLeft, Clock3, FileAudio, Film, Image as ImageIcon, LockKeyhole, Trash2, UnlockKeyhole } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { AuthAudio, AuthImage, AuthVideo } from '../components/AuthMedia'
import GentleCareBanner from '../components/GentleCareBanner'
import { deleteCapsule, getCapsuleById, openCapsule, type CapsuleItem } from '../store/capsuleStore'

function formatDateTime(value: string) {
  const date = new Date(value)
  return Number.isNaN(date.getTime()) ? value : new Intl.DateTimeFormat('zh-CN', { dateStyle: 'full', timeStyle: 'short' }).format(date)
}

export default function CapsuleDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const [capsule, setCapsule] = useState<CapsuleItem | null | undefined>(undefined)
  const [opening, setOpening] = useState(false)
  const [justOpened, setJustOpened] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    if (id) {
      getCapsuleById(id)
        .then(setCapsule)
        .catch(err => {
          setError(err instanceof Error ? err.message : '胶囊读取失败')
          setCapsule(null)
        })
    }
  }, [id])

  if (capsule === undefined) return <main className="min-h-screen bg-[#f1f1ea]" />
  if (!capsule) {
    return (
      <main className="min-h-screen bg-[#f1f1ea] px-5 pt-32 text-center text-[#26372e]">
        <p>{error || '这颗胶囊已经不在这里了。'}</p>
        <Link to="/capsule" className="mt-5 inline-block border-b border-[#26372e] pb-1 text-sm">回到胶囊</Link>
      </main>
    )
  }

  const sealed = capsule.status === 'sealed'

  const handleOpen = async () => {
    setOpening(true)
    setError('')
    try {
      setCapsule(await openCapsule(capsule.id))
      setJustOpened(true)
    } catch (openError) {
      setError(openError instanceof Error ? openError.message : '开启失败')
    } finally {
      setOpening(false)
    }
  }

  const handleDelete = async () => {
    if (!confirm(`确定删除“${capsule.title}”吗？此操作无法恢复。`)) return
    try {
      await deleteCapsule(capsule.id)
      navigate('/capsule')
    } catch {
      setError('删除失败，请稍后重试')
    }
  }

  return (
    <main className="min-h-screen bg-[#f1f1ea] px-5 pb-20 pt-24 text-[#26372e] sm:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="flex items-center justify-between">
          <Link to="/capsule" className="inline-flex items-center gap-2 text-sm text-[#65746a] hover:text-[#26372e]">
            <ArrowLeft className="h-4 w-4" /> 返回胶囊
          </Link>
          <button onClick={() => void handleDelete()} aria-label="删除胶囊" className="p-2 text-[#8a5144] hover:text-[#652f26]">
            <Trash2 className="h-4 w-4" />
          </button>
        </header>

        <section className="mt-14 border-y border-[#26372e]/25 py-10 text-center">
          {sealed ? <LockKeyhole className="mx-auto h-7 w-7 text-[#65746a]" /> : <UnlockKeyhole className="mx-auto h-7 w-7 text-[#2f5a4b]" />}
          <p className="mt-6 text-xs tracking-[0.2em] text-[#65746a]">
            {sealed ? 'SEALED UNTIL' : capsule.status === 'ready' ? 'READY TO OPEN' : 'OPENED'}
          </p>
          <h1 className="mt-4 font-display text-5xl font-normal tracking-[-0.04em]">{capsule.title}</h1>
          <p className="mt-5 flex items-center justify-center gap-2 text-sm text-[#65746a]">
            <Clock3 className="h-4 w-4" /> {formatDateTime(capsule.unlockAt)}
          </p>
        </section>

        {error && <p className="mt-6 text-sm text-[#8a5144]">{error}</p>}

        {sealed ? (
          <section className="py-14 text-center">
            <p className="mx-auto max-w-md text-sm leading-8 text-[#65746a]">这段时光还在安静地等待。到设定的时刻，它会在这里准备好。</p>
            <div className="mt-8 inline-flex items-center gap-2 border-b border-[#26372e]/25 pb-2 text-sm text-[#526258]">
              <LockKeyhole className="h-4 w-4" /> 尚未到开启时间
            </div>
          </section>
        ) : (
          <section className="py-10">
            {capsule.status === 'ready' && (
              <div className="text-center">
                <p className="mx-auto max-w-md text-sm leading-8 text-[#526258]">时间到了。现在，你可以决定是否打开它。</p>
                <button
                  onClick={() => void handleOpen()}
                  disabled={opening}
                  className="mt-8 inline-flex items-center gap-2 bg-[#2f5a4b] px-6 py-3.5 text-sm text-[#f7f7f1] hover:bg-[#263f35] disabled:opacity-60"
                >
                  <UnlockKeyhole className="h-4 w-4" /> {opening ? '正在开启…' : '现在开启'}
                </button>
              </div>
            )}

            {capsule.status === 'opened' && (
              <article className="mx-auto max-w-2xl">
                <p className="text-center text-xs tracking-[0.18em] text-[#65746a]">THE CAPSULE IS OPEN</p>
                {capsule.message && (
                  <p className="mt-10 whitespace-pre-wrap border-y border-[#26372e]/20 py-8 font-display text-2xl font-normal leading-10">
                    {capsule.message}
                  </p>
                )}
                {capsule.mediaUrl && (
                  <div className="mt-8">
                    {capsule.type === 'voice' ? (
                      <div className="border-y border-[#26372e]/20 py-5">
                        <div className="mb-3 flex items-center gap-2 text-sm text-[#526258]">
                          <FileAudio className="h-4 w-4" /> {capsule.mediaName || '一段声音'}
                        </div>
                        <AuthAudio controls className="w-full" mediaRef={capsule.mediaUrl} />
                      </div>
                    ) : capsule.type === 'image' ? (
                      <div>
                        <div className="mb-3 flex items-center gap-2 text-sm text-[#526258]">
                          <ImageIcon className="h-4 w-4" /> {capsule.mediaName || '一张照片'}
                        </div>
                        <AuthImage
                          mediaRef={capsule.mediaUrl}
                          alt={capsule.mediaName || `${capsule.title}的图片`}
                          className="max-h-[32rem] w-full bg-[#d9ddd2] object-contain"
                        />
                      </div>
                    ) : (
                      <div>
                        <div className="mb-3 flex items-center gap-2 text-sm text-[#526258]">
                          <Film className="h-4 w-4" /> {capsule.mediaName || '一段影像'}
                        </div>
                        <AuthVideo controls playsInline className="w-full bg-[#d9ddd2]" mediaRef={capsule.mediaUrl} />
                      </div>
                    )}
                  </div>
                )}
                <p className="mt-10 text-center text-xs text-[#65746a]">
                  开启于 {capsule.openedAt ? formatDateTime(capsule.openedAt) : ''}
                </p>
              </article>
            )}
          </section>
        )}

        <GentleCareBanner capsuleJustOpened={justOpened} />
      </div>
    </main>
  )
}
