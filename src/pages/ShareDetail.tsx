import { useEffect, useState } from 'react'
import { ArrowLeft, Check, Copy, Trash2 } from 'lucide-react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useAuth } from '../store/auth'
import { deleteSharedNote, deleteSharedSpace, getSharedNotes, getSharedSpace, saveSharedNote, type SharedNote, type SharedSpace } from '../store/shareStore'
import NarrativePromptCard from '../components/NarrativePromptCard'
import GentleCareBanner from '../components/GentleCareBanner'
import { appendPromptToDraft } from '../store/narrativePrompts'

function dateTime(value: string) {
  const parsed = new Date(value)
  return Number.isNaN(parsed.getTime())
    ? value
    : new Intl.DateTimeFormat('zh-CN', { month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' }).format(parsed)
}

export default function ShareDetail() {
  const { id } = useParams<{ id: string }>()
  const navigate = useNavigate()
  const { user } = useAuth()
  const [space, setSpace] = useState<SharedSpace | null | undefined>(undefined)
  const [notes, setNotes] = useState<SharedNote[]>([])
  const [content, setContent] = useState('')
  const [error, setError] = useState('')
  const [notice, setNotice] = useState('')

  useEffect(() => {
    if (!id) return
    void getSharedSpace(id)
      .then(data => setSpace(data ?? null))
      .catch(err => {
        setError(err instanceof Error ? err.message : '空间读取失败')
        setSpace(null)
      })
    void getSharedNotes(id, user).then(setNotes).catch(() => setError('留言读取失败，请稍后重试'))
  }, [id, user])

  if (space === undefined) {
    return (
      <main className="min-h-screen bg-[#f1f1ea] px-5 pt-32 text-center text-[#26372e]">
        <p>正在读取这间房间…</p>
      </main>
    )
  }

  if (!space) {
    return (
      <main className="min-h-screen bg-[#f1f1ea] px-5 pt-32 text-center text-[#26372e]">
        <p>{error || '这间共忆空间不存在或无权访问。'}</p>
        <Link to="/share" className="mt-5 inline-block border-b border-[#26372e] pb-1 text-sm">回到共忆空间</Link>
      </main>
    )
  }

  const isCreator = Boolean(user?.id && space.creatorId === user.id)

  const publish = async () => {
    if (!content.trim()) return setError('写下一句话后再发布')
    try {
      const note = await saveSharedNote(space.id, content.trim(), user?.name || '一位家人')
      setNotes(items => [...items, note])
      setContent('')
      setError('')
    } catch (publishError) {
      setError(publishError instanceof Error ? publishError.message : '发布失败')
    }
  }

  const removeSpace = async () => {
    if (!confirm(`确定删除“${space.name}”吗？空间内的留言也会被一并删除。`)) return
    try {
      await deleteSharedSpace(space.id)
      navigate('/share')
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除失败，请稍后重试')
    }
  }

  const removeNote = async (noteId: string) => {
    try {
      await deleteSharedNote(noteId)
      setNotes(items => items.filter(note => note.id !== noteId))
    } catch (err) {
      setError(err instanceof Error ? err.message : '删除留言失败，请稍后重试')
    }
  }

  const copyInvite = async () => {
    setError('')
    const invitation = `共忆空间“${space.name}”12位邀请码：${space.inviteCode}`
    try {
      await navigator.clipboard.writeText(space.inviteCode)
      setNotice(`已复制 12 位邀请码：${space.inviteCode}，可发送给家人加入。`)
    } catch {
      setNotice(invitation)
    }
  }

  return (
    <main className="min-h-screen bg-[#f1f1ea] px-5 pb-20 pt-24 text-[#26372e] sm:px-8">
      <div className="mx-auto max-w-3xl">
        <header className="border-b border-[#26372e]/25 pb-8">
          <div className="flex items-center justify-between">
            <Link to="/share" className="inline-flex items-center gap-2 text-sm text-[#65746a]">
              <ArrowLeft className="h-4 w-4" /> 返回共忆空间
            </Link>
            {isCreator && (
              <button onClick={() => void removeSpace()} aria-label="删除空间" className="p-2 text-[#8a5144] hover:text-[#652f26]">
                <Trash2 className="h-4 w-4" />
              </button>
            )}
          </div>
          <p className="mt-12 text-xs tracking-[0.2em] text-[#65746a]">{space.relation || 'SHARED MEMORIES'}</p>
          <h1 className="mt-4 font-display text-5xl font-normal tracking-[-0.04em]">{space.name}</h1>
          {space.dates && <p className="mt-3 text-sm text-[#65746a]">{space.dates}</p>}
          {space.introduction && <p className="mt-7 max-w-xl text-sm leading-8 text-[#526258]">{space.introduction}</p>}
          <div className="mt-8 flex flex-wrap items-center gap-4">
            <button onClick={() => void copyInvite()} className="inline-flex items-center gap-2 border-b border-[#26372e] pb-1 text-sm">
              <Copy className="h-4 w-4" /> 复制邀请码（{space.inviteCode}）
            </button>
          </div>
        </header>

        {notice && (
          <p className="mt-5 flex items-center gap-2 border-l-2 border-[#2f5a4b] bg-[#e4ebe3] px-4 py-2.5 text-sm text-[#26372e]">
            <Check className="h-4 w-4 shrink-0 text-[#2f5a4b]" /> {notice}
          </p>
        )}
        {error && <p role="alert" className="mt-5 text-sm text-[#8a5144]">{error}</p>}

        <section className="py-10">
          <p className="text-xs tracking-[0.18em] text-[#65746a]">留下一段记忆</p>
          <div className="mt-4">
            <NarrativePromptCard scene="share" onApply={prompt => setContent(prev => appendPromptToDraft(prev, prompt))} />
          </div>
          <textarea
            value={content}
            onChange={event => setContent(event.target.value)}
            placeholder="写下一个片段、一句话，或此刻想说的事。"
            rows={4}
            className="mt-4 w-full resize-none border-y border-[#26372e]/20 bg-transparent py-4 text-sm leading-8 outline-none placeholder:text-[#9aa59d] focus:border-[#2f5a4b]"
          />
          <button onClick={() => void publish()} className="mt-4 bg-[#2f5a4b] px-5 py-3 text-sm text-[#f7f7f1] hover:bg-[#263f35]">
            放进这间房间
          </button>
        </section>

        <section className="border-t border-[#26372e]/20">
          <p className="pt-8 text-xs tracking-[0.18em] text-[#65746a]">已留下的片段</p>
          {notes.length === 0 ? (
            <p className="py-12 text-sm text-[#65746a]">第一句话，可以从一件很小的事开始。</p>
          ) : (
            <div className="divide-y divide-[#26372e]/15">
              {notes.map(note => (
                <article key={note.id} className="py-7">
                  <div className="flex items-center justify-between gap-4">
                    <p className="text-sm font-medium">{note.author}</p>
                    <div className="flex items-center gap-3">
                      <p className="text-xs text-[#65746a]">{dateTime(note.createdAt)}</p>
                      {(note.authorId === user?.id || isCreator) && (
                        <button onClick={() => void removeNote(note.id)} aria-label="删除留言" className="text-[#8a5144]">
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      )}
                    </div>
                  </div>
                  <p className="mt-3 whitespace-pre-wrap text-sm leading-8 text-[#415248]">{note.content}</p>
                </article>
              ))}
            </div>
          )}
        </section>

        <GentleCareBanner />
      </div>
    </main>
  )
}
