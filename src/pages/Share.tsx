import { useEffect, useState } from 'react'
import { ArrowLeft, KeyRound, Plus, UsersRound } from 'lucide-react'
import { Link, useNavigate } from 'react-router-dom'
import { getSharedSpaces, isValidInviteCode, joinSharedSpace, normalizeInviteCode, type SharedSpace } from '../store/shareStore'

export default function Share() {
  const navigate = useNavigate()
  const [spaces, setSpaces] = useState<SharedSpace[]>([])
  const [inviteCode, setInviteCode] = useState('')
  const [joining, setJoining] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    void getSharedSpaces().then(setSpaces).catch(() => setError('空间读取失败，请稍后重试'))
  }, [])

  const join = async () => {
    const normalized = normalizeInviteCode(inviteCode)
    if (!normalized) return setError('请输入邀请码')
    if (!isValidInviteCode(normalized)) return setError('邀请码为 12 位字母或数字（不含 0、1、I、O）')
    setJoining(true)
    setError('')
    try {
      const space = await joinSharedSpace(normalized)
      navigate(`/share/${space.id}`)
    } catch (joinError) {
      setError(joinError instanceof Error ? joinError.message : '加入失败，请稍后重试')
    } finally {
      setJoining(false)
    }
  }

  return (
    <main className="min-h-screen bg-[#f1f1ea] px-5 pb-20 pt-24 text-[#26372e] sm:px-8">
      <div className="mx-auto max-w-5xl">
        <header className="flex items-start justify-between gap-4 border-b border-[#26372e]/25 pb-8">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-sm text-[#65746a] hover:text-[#26372e]">
              <ArrowLeft className="h-4 w-4" /> 回到首页
            </Link>
            <p className="mt-10 text-xs tracking-[0.2em] text-[#65746a]">SHARED MEMORIES</p>
            <h1 className="mt-4 font-display text-5xl font-normal tracking-[-0.04em]">一起记得。</h1>
            <p className="mt-4 max-w-lg text-sm leading-7 text-[#65746a]">为一个人、一段关系，留下一间可以被家人慢慢补全的房间。</p>
          </div>
          <Link to="/share/create" className="mt-1 inline-flex shrink-0 items-center gap-2 bg-[#2f5a4b] px-3 py-2 text-sm text-[#f7f7f1]">
            <Plus className="h-4 w-4" /> 新建
          </Link>
        </header>

        <section className="mt-8 border-y border-[#26372e]/15 py-6">
          <p className="flex items-center gap-2 text-xs tracking-[0.14em] text-[#65746a]">
            <KeyRound className="h-3.5 w-3.5" /> 已收到家人的邀请码？
          </p>
          <div className="mt-4 max-w-2xl">
            <div className="mb-2 flex items-center justify-between">
              <label htmlFor="invite-code" className="text-sm font-medium text-[#26372e]">邀请码</label>
              <span className="text-xs text-[#65746a]">12 位字符</span>
            </div>
            <div className="flex flex-col gap-3 sm:flex-row">
              <input
                id="invite-code"
                value={inviteCode}
                onChange={event => {
                  setInviteCode(event.target.value.toUpperCase().replace(/\s+/g, ''))
                  setError('')
                }}
                onKeyDown={event => event.key === 'Enter' && void join()}
                placeholder="例如：A7B9C2D4E6F8"
                maxLength={12}
                autoCapitalize="characters"
                autoComplete="off"
                aria-describedby="invite-code-hint"
                className="h-14 min-w-0 flex-1 rounded-md border border-[#26372e]/35 bg-[#fafaf5] px-4 text-base font-medium tracking-[0.16em] shadow-[0_1px_2px_rgba(38,55,46,0.05)] outline-none placeholder:font-normal placeholder:tracking-normal placeholder:text-[#829087] focus:border-[#2f5a4b] focus:bg-[#fdfdf9] focus:ring-4 focus:ring-[#2f5a4b]/15"
              />
              <button
                onClick={() => void join()}
                disabled={joining}
                className="h-14 rounded-md bg-[#26372e] px-6 text-sm text-white disabled:opacity-60"
              >
                {joining ? '加入中…' : '加入空间'}
              </button>
            </div>
            <p id="invite-code-hint" className="mt-3 text-xs leading-5 text-[#65746a]">
              请向创建这间共忆空间的家人获取 12 位邀请码。
            </p>
          </div>
          {error && <p role="alert" className="mt-4 text-sm text-[#8a5144]">{error}</p>}
        </section>

        {spaces.length === 0 ? (
          <section className="py-28">
            <UsersRound className="h-7 w-7 text-[#65746a]" />
            <h2 className="mt-7 font-display text-3xl font-normal">还没有共忆空间。</h2>
            <p className="mt-4 max-w-sm text-sm leading-7 text-[#65746a]">建一间房间，再把邀请码交给愿意一起记得的人。</p>
            <Link to="/share/create" className="mt-8 inline-flex border-b border-[#26372e] pb-1 text-sm">
              创建第一间 <Plus className="ml-2 h-4 w-4" />
            </Link>
          </section>
        ) : (
          <div className="divide-y divide-[#26372e]/15">
            {spaces.map(space => (
              <Link
                key={space.id}
                to={`/share/${space.id}`}
                className="grid gap-4 py-8 transition-colors hover:bg-[#e6e9df] sm:grid-cols-[1fr_auto] sm:items-end"
              >
                <div>
                  <p className="text-xs tracking-[0.16em] text-[#65746a]">{space.relation || '共同记忆'}</p>
                  <h2 className="mt-3 font-display text-3xl font-normal">{space.name}</h2>
                  <p className="mt-2 max-w-xl text-sm text-[#65746a]">{space.dates || '时间还在慢慢写下去'}</p>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </main>
  )
}
