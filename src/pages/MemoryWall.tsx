import { useState, useEffect } from 'react'
import { ArrowLeft, Plus, ImagePlus } from 'lucide-react'
import { Link } from 'react-router-dom'
import DomeGallery from '../components/DomeGallery'
import { getMemories, type MemoryItem } from '../store/memoryStore'

export default function MemoryWall() {
  const [memories, setMemories] = useState<MemoryItem[]>([])

  useEffect(() => { setMemories(getMemories()) }, [])

  const hasImages = memories.length > 0

  return (
    <div className="fixed inset-0" style={{ background: hasImages ? '#faf9f5' : '#f5f0e8' }}>
      {/* Header */}
      <div className="absolute top-0 left-0 right-0 z-40 flex items-center justify-between px-4 sm:px-6 py-3">
        <Link to="/" className="flex items-center gap-2 text-white/70 hover:text-white transition-colors drop-shadow"><ArrowLeft className="w-4 h-4" /><span className="text-sm">返回</span></Link>
        <h1 className="font-display text-xl text-white font-semibold drop-shadow">时光记忆墙</h1>
        <Link to="/memory/create" className="bg-primary text-white rounded-full w-9 h-9 flex items-center justify-center hover:bg-primary-active transition-colors shadow-lg"><Plus className="w-5 h-5" /></Link>
      </div>

      {hasImages ? (
        <DomeGallery
          images={memories}
          hideEdgeFades
          overlayBlurColor="#faf9f5"
          imageBorderRadius="16px"
          openedImageBorderRadius="16px"
          grayscale={false}
          fit={0.48}
        />
      ) : (
        /* Empty state */
        <div className="absolute inset-0 flex items-center justify-center">
          <div className="text-center px-6">
            <div className="w-24 h-24 mx-auto mb-6 rounded-full flex items-center justify-center" style={{ background: 'rgba(204,120,92,0.1)' }}>
              <ImagePlus className="w-10 h-10 text-primary" />
            </div>
            <p className="font-display text-2xl text-ink font-semibold mb-2">还没有照片</p>
            <p className="text-sm text-muted-soft mb-8 max-w-xs mx-auto leading-relaxed">
              点击下方按钮添加第一张照片，开始建造你的时光记忆墙
            </p>
            <Link to="/memory/create" className="inline-flex items-center gap-2 bg-primary text-white px-8 py-3.5 rounded-full text-sm font-medium hover:bg-primary-active transition-colors shadow-lg">
              <Plus className="w-4 h-4" /> 添加照片
            </Link>
          </div>
        </div>
      )}
    </div>
  )
}
