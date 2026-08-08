import { ArrowLeft, Plus } from 'lucide-react'
import { Link } from 'react-router-dom'
import DomeGallery from '../components/DomeGallery'

const memories = [
  { src: 'https://picsum.photos/seed/dad60/600/750', alt: '爸爸的六十大寿', date: '2024-03-15', desc: '全家人聚在一起为爸爸庆祝六十大寿。那天他特别开心，喝了几杯酒，说了很多年轻时的故事。我们拍了好多照片，这张是笑得最灿烂的一张。' },
  { src: 'https://picsum.photos/seed/momfood/600/750', alt: '妈妈做的红烧肉', date: '2024-01-28', desc: '还是那个味道，一辈子都忘不了。每次回家，妈妈都会做这道菜。肥而不腻，入口即化。现在只能在照片里回味了。' },
  { src: 'https://picsum.photos/seed/yard/600/750', alt: '老家的院子里', date: '2023-10-02', desc: '那颗枣树还在，院子里的阳光还是那么暖。小时候的夏天，我们总是在枣树下乘凉，听爷爷讲故事。' },
  { src: 'https://picsum.photos/seed/grandpa/600/750', alt: '爷爷讲故事', date: '2023-07-20', desc: '录下了爷爷讲当年抗美援朝故事的声音。他的声音有些沙哑，但讲起那些往事时眼神特别亮。这些声音比任何照片都珍贵。' },
  { src: 'https://picsum.photos/seed/family2023/600/750', alt: '全家福 2023', date: '2023-01-22', desc: '春节的全家福，那年人最齐。大哥从深圳回来，二姐也带着孩子来了。大家都穿上了新衣服，在院子里拍了这张合影。' },
  { src: 'https://picsum.photos/seed/wedding/600/600', alt: '结婚纪念', date: '2022-09-09', desc: '爸妈结婚四十周年纪念日。我们偷偷给他们准备了一个小惊喜——翻拍了他们当年的结婚照，做了一本纪念相册。' },
  { src: 'https://picsum.photos/seed/birthday/600/750', alt: '生日聚会', date: '2024-06-01', desc: '妈妈的七十大寿，我们一起在院子里布置了气球和彩灯。她许愿的时候眼角有泪光，我们都知道她在想爸爸。' },
]

export default function MemoryWall() {
  return (
    <div className="fixed inset-0" style={{ background: '#faf9f5' }}>
      <div className="absolute top-0 left-0 right-0 z-40 flex items-center justify-between px-4 sm:px-6 py-3">
        <Link to="/" className="flex items-center gap-2 text-white/70 hover:text-white transition-colors drop-shadow"><ArrowLeft className="w-4 h-4" /><span className="text-sm">返回</span></Link>
        <h1 className="font-display text-xl text-white font-semibold drop-shadow">时光记忆墙</h1>
        <Link to="/memory/create" className="bg-white/20 backdrop-blur text-white rounded-full w-9 h-9 flex items-center justify-center hover:bg-white/30 transition-colors"><Plus className="w-5 h-5" /></Link>
      </div>
      <DomeGallery images={memories} hideEdgeFades overlayBlurColor="#faf9f5" imageBorderRadius="16px" openedImageBorderRadius="16px" grayscale={false} fit={0.48} />
    </div>
  )
}
