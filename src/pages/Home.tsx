import { useRef } from 'react'
import { motion, useInView, useScroll } from 'framer-motion'
import { ArrowRight, Clock, Users, BookOpen, MessageCircle, Camera, Mic, Video } from 'lucide-react'
import WordsPullUp from '../components/WordsPullUp'
import WordsPullUpMultiStyle from '../components/WordsPullUpMultiStyle'
import AnimatedLetter from '../components/AnimatedLetter'

const heroVideo = 'https://d8j0ntlcm91z4.cloudfront.net/user_38xzZboKViGWJOttwIXH07lWA1P/hf_20260405_170732_8a9ccda6-5cff-4628-b164-059c500a2b41.mp4'

const aboutText = '时光告别是一个温暖而有力量的数字纪念平台。我们相信，每一次告别都值得被温柔对待——通过照片、声音、影像与文字，让爱与记忆跨越时间，永不消逝。'

const memoryFeatures = [
  { icon: Camera, title: '照片记忆', desc: '上传珍贵照片，按时间轴排列，讲述完整的人生故事。' },
  { icon: Mic, title: '语音记录', desc: '录下想说的话，让声音成为穿越时空的温暖陪伴。' },
  { icon: Video, title: '影像时光', desc: '保存珍贵视频片段，让回忆更加生动鲜活。' },
]

const capsuleFeatures = [
  { title: '定时推送', desc: '设定未来的某个时刻——生日、纪念日，让心声准时抵达。' },
  { title: '音视频胶囊', desc: '录制语音或视频，封装成一颗颗时光胶囊，送给未来的家人。' },
  { title: '重复提醒', desc: '支持每年、每月重复，让温暖年年如期而至。' },
]

const shareFeatures = [
  { title: '逝者档案', desc: '建立专属纪念档案，记录生平、照片与故事。' },
  { title: '家人共缅', desc: '邀请家人加入共忆空间，共同守护珍贵的回忆。' },
  { title: '留言寄语', desc: '在记忆墙上留下思念的话语，让情感在文字中流淌。' },
]

const memorialProducts = [
  { icon: '📖', title: '纪念册', desc: '将数字记忆排版成精美纪念册，实体触感承载思念。', price: '¥199 起' },
  { icon: '💳', title: '二维码纪念卡', desc: '扫码即可查看记忆，随身携带的思念与祝福。', price: '¥29 起' },
  { icon: '🖼️', title: '定制相框', desc: '精选照片制成精美相框，让回忆装点生活空间。', price: '¥89 起' },
]

function CardReveal({ delay, children }: { delay: number; children: React.ReactNode }) {
  const ref = useRef(null); const inView = useInView(ref, { once: true, margin: '-100px' })
  return <motion.div ref={ref} initial={{ scale: 0.95, opacity: 0 }} animate={inView ? { scale: 1, opacity: 1 } : {}} transition={{ duration: 0.45, delay, ease: [0.22, 1, 0.36, 1] }}>{children}</motion.div>
}
function FadeUp({ delay, children, className }: { delay: number; children: React.ReactNode; className?: string }) {
  const ref = useRef(null); const inView = useInView(ref, { once: true })
  return <motion.div ref={ref} initial={{ y: 24, opacity: 0 }} animate={inView ? { y: 0, opacity: 1 } : {}} transition={{ duration: 0.55, delay, ease: [0.16, 1, 0.3, 1] }} className={className}>{children}</motion.div>
}

export default function Home() {
  return (
    <main style={{ background: '#faf9f5', color: '#141413' }}>
      {/* Hero */}
      <section className="relative h-screen p-4 md:p-6">
        <div className="relative w-full h-full rounded-2xl md:rounded-[2rem] overflow-hidden">
          <video autoPlay loop muted playsInline className="absolute inset-0 w-full h-full object-cover" src={heroVideo} />
          <div className="noise-overlay" />
          <div className="absolute inset-0 bg-gradient-to-b from-ink/15 via-transparent to-ink/35" />
          <div className="absolute bottom-0 left-0 right-0 z-10 px-4 pb-6 sm:px-6 md:px-10 md:pb-10 lg:px-16 lg:pb-14">
            <div className="grid grid-cols-12 items-end">
              <div className="col-span-12 lg:col-span-8">
                <h1 className="relative inline-block text-[20vw] sm:text-[18vw] md:text-[16vw] lg:text-[14vw] xl:text-[13vw] 2xl:text-[14vw] font-display font-normal leading-[0.9] tracking-[-0.02em]" style={{ color: '#faf9f5' }}>
                  <WordsPullUp text="时光告别" />
                </h1>
              </div>
              <div className="col-span-12 lg:col-span-4 flex flex-col gap-4 md:gap-6 mt-4 lg:mt-0 lg:pl-4">
                <motion.p initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 0.5, ease: [0.16, 1, 0.3, 1] }} className="text-canvas/75 text-xs sm:text-sm md:text-base leading-[1.25]">
                  让告别有温度。在时光里，爱与记忆永不消逝。
                </motion.p>
                <motion.a href="/memory" initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ duration: 0.6, delay: 0.7, ease: [0.16, 1, 0.3, 1] }} className="flex items-center justify-center gap-2 hover:gap-3 transition-all duration-300 bg-primary text-white font-medium text-sm sm:text-base rounded-lg px-5 sm:px-6 py-2.5 sm:py-2 w-full sm:w-fit group active:bg-primary-active">
                  开始纪念 <span className="bg-white/20 rounded-md w-9 h-9 sm:w-10 sm:h-10 flex items-center justify-center transition-transform duration-300 group-hover:scale-110"><ArrowRight className="w-4 h-4 text-white" /></span>
                </motion.a>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* About */}
      <AboutSection />
      {/* Memory Wall */}
      <section className="px-4 py-12 sm:py-20 md:py-28" style={{ background: '#181715' }}>
        <div className="max-w-7xl mx-auto">
          <FadeUp delay={0}><span className="text-muted-soft text-[10px] sm:text-xs tracking-widest uppercase font-medium font-sans">时光记忆墙</span><h2 className="mt-4 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-normal text-canvas leading-[0.95]"><WordsPullUpMultiStyle segments={[{ text: '用影像、声音与文字，记录生命的每一刻。', className: 'font-normal text-canvas' }]} /></h2></FadeUp>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4">
            {memoryFeatures.map((f, i) => <CardReveal key={f.title} delay={i * 0.12}><div className="bg-[#252320] border border-white/5 rounded-xl p-6 h-full flex flex-col"><div className="w-12 h-12 rounded-lg bg-primary/20 flex items-center justify-center mb-4"><f.icon className="w-6 h-6 text-primary" /></div><h4 className="text-canvas font-display text-xl mb-2">{f.title}</h4><p className="text-muted-soft text-sm leading-relaxed">{f.desc}</p></div></CardReveal>)}
          </div>
        </div>
      </section>
      {/* Capsule */}
      <section className="px-4 py-12 sm:py-20 md:py-28" style={{ background: '#faf9f5' }}>
        <div className="max-w-5xl mx-auto"><FadeUp delay={0} className="text-center mb-16"><span className="text-muted-soft text-[10px] sm:text-xs tracking-widest uppercase font-medium font-sans">时光胶囊</span><h2 className="mt-4 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-normal text-ink leading-[0.95]"><WordsPullUpMultiStyle segments={[{ text: '把此刻的心声，寄给未来的家人。', className: 'font-normal' }]} /></h2></FadeUp>
          <div className="space-y-3">{capsuleFeatures.map((f, i) => <CardReveal key={f.title} delay={i * 0.1}><div className="bg-[#efe9de] border border-hairline rounded-xl p-5 sm:p-6 flex flex-col sm:flex-row sm:items-center gap-4 sm:gap-6"><div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center shrink-0"><Clock className="w-5 h-5 text-primary" /></div><div><h4 className="text-ink font-display text-lg sm:text-xl font-medium">{f.title}</h4><p className="text-body text-sm mt-1 max-w-lg">{f.desc}</p></div></div></CardReveal>)}</div></div>
      </section>
      {/* Share */}
      <section className="px-4 py-12 sm:py-20 md:py-28" style={{ background: '#f5f0e8' }}>
        <div className="max-w-5xl mx-auto"><FadeUp delay={0} className="text-center mb-16"><span className="text-muted-soft text-[10px] sm:text-xs tracking-widest uppercase font-medium font-sans">共忆空间</span><h2 className="mt-4 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-normal text-ink leading-[0.95]"><WordsPullUpMultiStyle segments={[{ text: '与家人一起，守护共同的情感记忆。', className: 'font-normal' }]} /></h2></FadeUp>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">{shareFeatures.map((f, i) => <CardReveal key={f.title} delay={i * 0.12}><div className="bg-[#efe9de] border border-hairline rounded-xl p-6 h-full flex flex-col text-center"><div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center mx-auto mb-4">{[BookOpen, Users, MessageCircle][i] && <BookOpen className="w-6 h-6 text-primary" />}</div><h4 className="text-ink font-display text-lg mb-2">{f.title}</h4><p className="text-body text-sm leading-relaxed">{f.desc}</p></div></CardReveal>)}</div></div>
      </section>
      {/* Memorial */}
      <section className="px-4 py-12 sm:py-20 md:py-28" style={{ background: '#cc785c' }}>
        <div className="max-w-5xl mx-auto text-center"><FadeUp delay={0}><span className="text-white/60 text-[10px] sm:text-xs tracking-widest uppercase font-medium font-sans">实体纪念</span><h2 className="mt-4 text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-display font-normal text-white leading-[0.95]"><WordsPullUpMultiStyle segments={[{ text: '把数字记忆，变成触手可及的温暖。', className: 'font-normal text-white' }]} /></h2></FadeUp>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-4 text-left">{memorialProducts.map((p, i) => <CardReveal key={p.title} delay={i * 0.12}><div className="bg-white/15 backdrop-blur-sm border border-white/20 rounded-xl p-6 h-full flex flex-col justify-between"><div><div className="text-4xl mb-3">{p.icon}</div><h4 className="text-white font-display text-xl font-medium">{p.title}</h4><p className="text-white/70 text-sm mt-2 leading-relaxed">{p.desc}</p></div><div className="mt-6 flex items-center justify-between"><span className="text-white/80 text-sm font-medium font-sans">{p.price}</span><a href="/memorial" className="flex items-center gap-1 text-white text-sm font-medium group">了解更多 <ArrowRight className="w-3.5 h-3.5 transition-transform group-hover:translate-x-0.5" /></a></div></div></CardReveal>)}</div></div>
      </section>
      {/* Footer */}
      <Footer />
    </main>
  )
}

function AboutSection() {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start 0.8', 'end 0.2'] })
  return (
    <section className="px-4 py-12 sm:py-20 md:py-28 flex justify-center" style={{ background: '#faf9f5' }}>
      <div ref={ref} className="bg-[#efe9de] rounded-2xl md:rounded-[2rem] px-6 py-12 sm:px-10 sm:py-16 md:px-16 md:py-20 max-w-6xl w-full text-center border border-hairline">
        <span className="text-muted-soft text-[10px] sm:text-xs tracking-widest uppercase font-medium font-sans">关于我们</span>
        <h2 className="mt-6 text-2xl sm:text-3xl md:text-4xl lg:text-5xl xl:text-6xl max-w-3xl mx-auto leading-[0.95] sm:leading-[0.95] font-display font-normal text-ink">
          <WordsPullUpMultiStyle segments={[{ text: '每一次告别，都值得被温柔对待。', className: 'font-normal' },{ text: '让记忆跨越时间，让爱永不消逝。', className: 'font-normal text-primary' }]} />
        </h2>
        <p className="mt-10 max-w-2xl mx-auto text-xs sm:text-sm md:text-base leading-relaxed text-body font-sans">
          {[...aboutText].map((char, i) => <AnimatedLetter key={i} char={char} index={i} totalChars={aboutText.length} scrollYProgress={scrollYProgress} />)}
        </p>
      </div>
    </section>
  )
}

function Footer() {
  return (
    <footer className="px-4 py-16 sm:py-20" style={{ background: '#181715' }}>
      <div className="max-w-7xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
          <div className="col-span-2 md:col-span-1"><span className="text-canvas font-display text-2xl tracking-[-0.02em]">时光告别</span><p className="text-muted-soft text-xs mt-3 max-w-[200px] leading-relaxed">让告别有温度。在时光里，爱与记忆永不消逝。</p></div>
          {Object.entries({ '功能': ['时光记忆墙','时光胶囊','共忆空间','实体纪念'], '关于': ['我们的故事','使用帮助','用户协议','隐私政策'], '联系': ['客服微信','邮箱联系','意见反馈','加入我们'] }).map(([t, l]) => <div key={t}><p className="text-muted-soft text-[10px] tracking-widest uppercase font-medium font-sans mb-4">{t}</p><ul className="space-y-2.5">{l.map(x => <li key={x}><a href="#" className="text-canvas/60 hover:text-canvas text-sm transition-colors">{x}</a></li>)}</ul></div>)}
        </div>
        <div className="mt-16 pt-8 border-t border-white/10 flex flex-col sm:flex-row justify-between gap-4">
          <p className="text-muted-soft text-xs">&copy; {new Date().getFullYear()} 时光告别。保留所有权利。</p>
          <div className="flex gap-6"><a href="#" className="text-muted-soft hover:text-canvas text-xs transition-colors">隐私政策</a><a href="#" className="text-muted-soft hover:text-canvas text-xs transition-colors">服务条款</a></div>
        </div>
      </div>
    </footer>
  )
}
