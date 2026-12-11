import { ArrowRight, CalendarHeart, Film, HeartHandshake, ImagePlus, MessageCircleMore, PenLine, PhoneCall } from 'lucide-react'
import { Link } from 'react-router-dom'
import heroPoster from '../assets/hero.png'

const heroVideo = '/uploads/system/home-hero.mp4'

const steps = [
  { number: '01', title: '放入片段', text: '照片、动态影像，或一句当时没有说完的话。', icon: ImagePlus },
  { number: '02', title: '留下时间', text: '让每一段记忆回到它发生的那个季节。', icon: CalendarHeart },
  { number: '03', title: '慢慢回看', text: '在需要的时候，回到这本只属于你们的相册。', icon: MessageCircleMore },
]

const reflections = [
  '不必急着把每件事说清楚。先留住你想记得的那一刻。',
  '一张照片、一段影像，也可以成为以后回来的路。',
  '想念不需要整理得很完整，留下片段就好。',
]

export default function Home() {
  const reflection = reflections[new Date().getDate() % reflections.length]

  return (
    <main className="bg-[#f1f1ea] text-[#26372e]">
      <section className="grid min-h-[86vh] border-b border-[#26372e]/15 lg:grid-cols-[1.08fr_0.92fr]">
        <div className="flex flex-col justify-between px-6 pb-10 pt-28 sm:px-10 lg:px-16 lg:pb-14">
          <div>
            <p className="text-xs tracking-[0.24em] text-[#65746a]">WARM BYE, A PRIVATE MEMORY SPACE</p>
            <h1 className="mt-8 max-w-3xl font-display text-[2.65rem] font-normal leading-[1.08] tracking-[-0.045em] sm:text-7xl lg:text-8xl">有些想念，<br />不必急着告别。</h1>
            <p className="mt-8 max-w-md text-base leading-8 text-[#526258]">把照片、影像与文字安放在同一个地方。它不替你解释情绪，只替你把每一个片段留住。</p>
          </div>
          <div className="mt-12 max-w-3xl"><p className="mb-4 text-xs tracking-[0.18em] text-[#65746a]">从这里开始</p><div className="grid gap-3 sm:grid-cols-3"><Link to="/memory/create" className="group flex min-h-32 flex-col justify-between border border-[#26372e]/25 bg-[#f8f8f3] p-5 transition-colors hover:border-[#2f5a4b] hover:bg-[#eef0e8]"><ImagePlus className="h-5 w-5 text-[#526258]" /><span><strong className="block text-base font-medium">添加照片</strong><small className="mt-1 block text-xs text-[#65746a]">留住一组画面</small></span></Link><Link to="/capsule/create?type=video" className="group flex min-h-32 flex-col justify-between border border-[#26372e]/25 bg-[#f8f8f3] p-5 transition-colors hover:border-[#2f5a4b] hover:bg-[#eef0e8]"><Film className="h-5 w-5 text-[#526258]" /><span><strong className="block text-base font-medium">添加视频</strong><small className="mt-1 block text-xs text-[#65746a]">封存一段影像</small></span></Link><Link to="/capsule/create" className="group flex min-h-32 flex-col justify-between border border-[#26372e]/25 bg-[#f8f8f3] p-5 transition-colors hover:border-[#2f5a4b] hover:bg-[#eef0e8]"><PenLine className="h-5 w-5 text-[#526258]" /><span><strong className="block text-base font-medium">写下一段话</strong><small className="mt-1 block text-xs text-[#65746a]">留给未来的自己</small></span></Link></div></div>
        </div>
        <div className="relative min-h-[440px] overflow-hidden bg-[#d7ddd3] lg:min-h-0">
          <img src={heroPoster} alt="一座可以反复回来看看的小小档案馆" fetchPriority="high" decoding="async" className="absolute inset-0 h-full w-full object-cover saturate-[0.72]" />
          <video autoPlay loop muted playsInline preload="metadata" poster={heroPoster} className="absolute inset-0 h-full w-full object-cover saturate-[0.72]" src={heroVideo} />
          <div className="absolute inset-0 bg-[#26372e]/20" />
          <p className="absolute bottom-7 left-7 max-w-[180px] text-xs leading-5 text-[#f7f7f1]/85 sm:bottom-10 sm:left-10">一座可以反复回来看看的小小档案馆。</p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-6 py-24 sm:px-10 lg:px-8 lg:py-32"><div className="grid gap-12 border-y border-[#26372e]/20 py-10 lg:grid-cols-[0.7fr_1.3fr] lg:gap-20"><p className="text-xs tracking-[0.22em] text-[#65746a]">NOT A FEED</p><div><h2 className="max-w-3xl font-display text-4xl font-normal leading-tight tracking-[-0.035em] sm:text-5xl">这不是一个展示生活的地方。<br />这是把生活轻轻收好的地方。</h2><p className="mt-8 max-w-xl text-sm leading-8 text-[#526258]">不追求完整，也不要求每天记录。你可以只放一张照片，留下一句描述，让它和时间一起慢慢沉淀。</p></div></div></section>

      <section className="border-y border-[#26372e]/15 bg-[#dce2d7] px-6 py-20 sm:px-10 lg:px-8 lg:py-28"><div className="mx-auto max-w-6xl"><p className="text-xs tracking-[0.22em] text-[#65746a]">A GENTLE RITUAL</p><div className="mt-12 grid gap-10 md:grid-cols-3">{steps.map(step => <article key={step.number} className="border-t border-[#26372e]/25 pt-5"><div className="flex items-center justify-between"><span className="text-xs text-[#65746a]">{step.number}</span><step.icon className="h-5 w-5 text-[#526258]" /></div><h3 className="mt-10 font-display text-3xl font-normal">{step.title}</h3><p className="mt-4 max-w-xs text-sm leading-7 text-[#526258]">{step.text}</p></article>)}</div></div></section>

      <section className="mx-auto grid max-w-6xl gap-12 px-6 py-24 sm:px-10 lg:grid-cols-[1.1fr_0.9fr] lg:px-8 lg:py-32"><article className="border-y border-[#26372e]/20 py-10"><p className="text-xs tracking-[0.22em] text-[#65746a]">A SMALL REMINDER</p><h2 className="mt-6 max-w-xl font-display text-4xl font-normal leading-tight tracking-[-0.035em] sm:text-5xl">{reflection}</h2><Link to="/memory" className="mt-10 inline-flex items-center gap-3 border-b border-[#26372e] pb-2 text-sm font-medium">翻看记忆墙 <ArrowRight className="h-4 w-4" /></Link></article><aside className="border border-[#26372e]/20 bg-[#e8ebe3] p-7 sm:p-9"><HeartHandshake className="h-6 w-6 text-[#526258]" /><p className="mt-8 text-xs tracking-[0.18em] text-[#65746a]">需要有人陪你说说话</p><h2 className="mt-3 font-display text-3xl font-normal">心理援助</h2><p className="mt-4 text-sm leading-7 text-[#526258]">当情绪难以独自承受时，可以联系专业支持。若你或身边的人正面临即时危险，请优先联系当地紧急服务或可信任的人。</p><div className="mt-7 space-y-4 border-t border-[#26372e]/20 pt-5"><a href="tel:4001619995" className="flex items-start gap-3 text-sm text-[#26372e]"><PhoneCall className="mt-0.5 h-4 w-4 shrink-0" /><span><strong className="block font-medium">24 小时心理援助热线</strong><span className="mt-1 block text-[#65746a]">400-161-9995</span></span></a><a href="tel:12356" className="flex items-start gap-3 text-sm text-[#26372e]"><PhoneCall className="mt-0.5 h-4 w-4 shrink-0" /><span><strong className="block font-medium">全国统一心理援助热线</strong><span className="mt-1 block text-[#65746a]">12356 / 12320-5</span></span></a></div><Link to="/care" className="mt-6 inline-flex items-center gap-2 border-b border-[#26372e] pb-1.5 text-xs font-medium text-[#26372e] hover:border-[#2f5a4b] hover:text-[#2f5a4b]">前往心灵关怀与日常调适指引 <ArrowRight className="h-3.5 w-3.5" /></Link></aside></section>

      <footer className="border-t border-[#26372e]/15 px-6 py-8 text-xs text-[#65746a] sm:px-10 lg:px-8"><div className="mx-auto flex max-w-6xl flex-col justify-between gap-3 sm:flex-row"><p>时光告别，留住值得反复想起的片段。</p><p>© {new Date().getFullYear()}</p></div></footer>
    </main>
  )
}
