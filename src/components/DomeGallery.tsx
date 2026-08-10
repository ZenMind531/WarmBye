import { useEffect, useMemo, useRef, useCallback } from 'react'
import { useGesture } from '@use-gesture/react'
import './DomeGallery.css'

const DEFAULTS = { maxVerticalRotationDeg: 5, dragSensitivity: 20, enlargeTransitionMs: 400, segments: 35 }
const clamp = (v: number, min: number, max: number) => Math.min(Math.max(v, min), max)
const normalizeAngle = (d: number) => ((d % 360) + 360) % 360
const getDataNumber = (el: HTMLElement, name: string, fallback: number) => { const attr = (el as any).dataset[name] ?? el.getAttribute(`data-${name}`); const n = attr == null ? NaN : parseFloat(attr); return Number.isFinite(n) ? n : fallback }

function buildItems(pool: (string | { src: string; alt?: string; desc?: string; date?: string; isLive?: boolean; videoSrc?: string })[], seg: number): { items: any[]; maxAngleX: number; maxAngleY: number } {
  const normalizedImages = pool.map(image => typeof image === 'string' ? { src: image, alt: '', desc: '', date: '', isLive: false, videoSrc: '' } : { src: image.src || '', alt: image.alt || '', desc: (image as any).desc || '', date: (image as any).date || '', isLive: !!(image as any).isLive, videoSrc: (image as any).videoSrc || '' })

  const valid = normalizedImages.filter(img => img.src)
  if (valid.length === 0) return { items: [], maxAngleX: 0, maxAngleY: 0 }

  // Use original coordinate system: 35 cols, 5 rows each
  const evenYs = [-4, -2, 0, 2, 4], oddYs = [-3, -1, 1, 3, 5]
  const allCoords: { x: number; y: number; sizeX: number; sizeY: number; dist: number }[] = []

  for (let c = 0; c < seg; c++) {
    const x = -37 + c * 2
    const ys = c % 2 === 0 ? evenYs : oddYs
    for (const y of ys) {
      allCoords.push({ x, y, sizeX: 2, sizeY: 2, dist: Math.sqrt(x * x + y * y) })
    }
  }

  // Sort by distance from center → spread outward
  allCoords.sort((a, b) => a.dist - b.dist)

  // Take exactly count slots, nearest to center
  const slots = allCoords.slice(0, valid.length)

  // Calculate angular extent
  const maxAbsX = slots.length > 0 ? Math.max(...slots.map(s => Math.abs(s.x))) : 0
  const maxAbsY = slots.length > 0 ? Math.max(...slots.map(s => Math.abs(s.y))) : 0
  const unitDeg = 360 / seg / 2
  const maxAngleX = Math.min(maxAbsY * unitDeg + 3, 30)
  const maxAngleY = Math.min(maxAbsX * unitDeg + 6, 180)

  const items = slots.map((c, i) => ({
    x: c.x, y: c.y, sizeX: c.sizeX, sizeY: c.sizeY,
    src: valid[i].src, alt: valid[i].alt, desc: valid[i].desc, date: valid[i].date, isLive: valid[i].isLive, videoSrc: valid[i].videoSrc,
  }))

  return { items, maxAngleX, maxAngleY }
}

function computeItemBaseRotation(offsetX: number, offsetY: number, sizeX: number, sizeY: number, segments: number) {
  const unit = 360 / segments / 2
  return { rotateX: unit * (offsetY - (sizeY - 1) / 2), rotateY: unit * (offsetX + (sizeX - 1) / 2) }
}

interface DomeGalleryProps {
  images?: (string | { src: string; alt?: string; desc?: string; date?: string; isLive?: boolean; videoSrc?: string })[]
  fit?: number; fitBasis?: 'auto' | 'min' | 'max' | 'width' | 'height'
  minRadius?: number; maxRadius?: number; padFactor?: number
  overlayBlurColor?: string; maxVerticalRotationDeg?: number
  dragSensitivity?: number; enlargeTransitionMs?: number; segments?: number
  dragDampening?: number; imageBorderRadius?: string; openedImageBorderRadius?: string
  grayscale?: boolean; hideEdgeFades?: boolean
}

export default function DomeGallery({
  images = [], fit = 0.5, fitBasis = 'auto', minRadius = 600, maxRadius = Infinity,
  padFactor = 0.25, overlayBlurColor = '#faf9f5', maxVerticalRotationDeg = DEFAULTS.maxVerticalRotationDeg,
  dragSensitivity = DEFAULTS.dragSensitivity, enlargeTransitionMs = DEFAULTS.enlargeTransitionMs,
  segments = DEFAULTS.segments, dragDampening = 2,
  imageBorderRadius = '16px', openedImageBorderRadius = '16px', grayscale = false, hideEdgeFades = false
}: DomeGalleryProps) {
  const rootRef = useRef<HTMLDivElement>(null), mainRef = useRef<HTMLDivElement>(null), sphereRef = useRef<HTMLDivElement>(null)
  const frameRef = useRef<HTMLDivElement>(null), viewerRef = useRef<HTMLDivElement>(null), scrimRef = useRef<HTMLDivElement>(null)
  const focusedElRef = useRef<HTMLElement | null>(null), originalTilePositionRef = useRef<any>(null)
  const angleLimitX = useRef(maxVerticalRotationDeg); const angleLimitY = useRef(180)
  const rotationRef = useRef({ x: 0, y: 0 }), startRotRef = useRef({ x: 0, y: 0 }), startPosRef = useRef<{ x: number; y: number } | null>(null)
  const draggingRef = useRef(false), movedRef = useRef(false), inertiaRAF = useRef<number | null>(null)
  const openingRef = useRef(false), openStartedAtRef = useRef(0), lastDragEndAt = useRef(0)
  const scrollLockedRef = useRef(false), lockedRadiusRef = useRef<number | null>(null)

  const lockScroll = useCallback(() => { if (scrollLockedRef.current) return; scrollLockedRef.current = true; document.body.classList.add('dg-scroll-lock') }, [])
  const unlockScroll = useCallback(() => { if (!scrollLockedRef.current) return; if (rootRef.current?.getAttribute('data-enlarging') === 'true') return; scrollLockedRef.current = false; document.body.classList.remove('dg-scroll-lock') }, [])

  const built = useMemo(() => buildItems(images, segments), [images, segments])
  const items = built.items
  const maxAngleY = built.maxAngleY
  const maxAngleX = built.maxAngleX

  // Sync angle limits to refs (used in drag handlers without re-binding)
  angleLimitX.current = maxAngleX || maxVerticalRotationDeg
  angleLimitY.current = maxAngleY

  const applyTransform = (xDeg: number, yDeg: number) => { const el = sphereRef.current; if (el) el.style.transform = `translateZ(calc(var(--radius) * -1)) rotateX(${xDeg}deg) rotateY(${yDeg}deg)` }

  useEffect(() => {
    const root = rootRef.current; if (!root) return
    const ro = new ResizeObserver(entries => {
      const cr = entries[0].contentRect; const w = Math.max(1, cr.width), h = Math.max(1, cr.height)
      const minDim = Math.min(w, h), maxDim = Math.max(w, h), aspect = w / h
      let basis: number
      switch (fitBasis) { case 'min': basis = minDim; break; case 'max': basis = maxDim; break; case 'width': basis = w; break; case 'height': basis = h; break; default: basis = aspect >= 1.3 ? w : minDim }
      let radius = basis * fit; radius = clamp(radius, minRadius, maxRadius)
      lockedRadiusRef.current = Math.round(radius)
      const viewerPad = Math.max(8, Math.round(minDim * padFactor))
      root.style.setProperty('--radius', `${lockedRadiusRef.current}px`); root.style.setProperty('--viewer-pad', `${viewerPad}px`)
      root.style.setProperty('--overlay-blur-color', overlayBlurColor); root.style.setProperty('--tile-radius', imageBorderRadius)
      root.style.setProperty('--enlarge-radius', openedImageBorderRadius); root.style.setProperty('--image-filter', grayscale ? 'grayscale(1)' : 'none')
      applyTransform(rotationRef.current.x, rotationRef.current.y)
    })
    ro.observe(root); return () => ro.disconnect()
  }, [fit, fitBasis, minRadius, maxRadius, padFactor, overlayBlurColor, grayscale, imageBorderRadius, openedImageBorderRadius])

  useEffect(() => { applyTransform(rotationRef.current.x, rotationRef.current.y) }, [])

  const stopInertia = useCallback(() => { if (inertiaRAF.current) { cancelAnimationFrame(inertiaRAF.current); inertiaRAF.current = null } }, [])
  const startInertia = useCallback((vx: number, vy: number) => {
    const MAX_V = 1.4; let vX = clamp(vx, -MAX_V, MAX_V) * 80, vY = clamp(vy, -MAX_V, MAX_V) * 80; let frames = 0
    const d = clamp(dragDampening ?? 0.6, 0, 1); const frictionMul = 0.94 + 0.055 * d
    const stopThreshold = 0.015 - 0.01 * d; const maxFrames = Math.round(90 + 270 * d)
    const step = () => { vX *= frictionMul; vY *= frictionMul; if (Math.abs(vX) < stopThreshold && Math.abs(vY) < stopThreshold) { inertiaRAF.current = null; return }; if (++frames > maxFrames) { inertiaRAF.current = null; return }; const nextX = clamp(rotationRef.current.x - vY / 200, -angleLimitX.current, angleLimitX.current); const nextY = clamp(rotationRef.current.y + vX / 200, -angleLimitY.current, angleLimitY.current); rotationRef.current = { x: nextX, y: nextY }; applyTransform(nextX, nextY); inertiaRAF.current = requestAnimationFrame(step) }
    stopInertia(); inertiaRAF.current = requestAnimationFrame(step)
  }, [dragDampening, maxVerticalRotationDeg, stopInertia])

  useGesture({ onDragStart: ({ event }: any) => { if (focusedElRef.current) return; stopInertia(); draggingRef.current = true; movedRef.current = false; startRotRef.current = { ...rotationRef.current }; startPosRef.current = { x: event.clientX, y: event.clientY } }, onDrag: ({ event, last, velocity = [0, 0], direction = [0, 0], movement }: any) => { if (focusedElRef.current || !draggingRef.current || !startPosRef.current) return; const dxTotal = event.clientX - startPosRef.current.x, dyTotal = event.clientY - startPosRef.current.y; if (!movedRef.current) { const dist2 = dxTotal * dxTotal + dyTotal * dyTotal; if (dist2 > 16) movedRef.current = true }; const nextX = clamp(startRotRef.current.x - dyTotal / dragSensitivity, -angleLimitX.current, angleLimitX.current); const nextY = clamp(startRotRef.current.y + dxTotal / dragSensitivity, -angleLimitY.current, angleLimitY.current); if (rotationRef.current.x !== nextX || rotationRef.current.y !== nextY) { rotationRef.current = { x: nextX, y: nextY }; applyTransform(nextX, nextY) }; if (last) { draggingRef.current = false; let [vMagX, vMagY] = velocity; const [dirX, dirY] = direction; let vx = vMagX * dirX, vy = vMagY * dirY; if (Math.abs(vx) < 0.001 && Math.abs(vy) < 0.001 && Array.isArray(movement)) { const [mx, my] = movement; vx = clamp((mx / dragSensitivity) * 0.02, -1.2, 1.2); vy = clamp((my / dragSensitivity) * 0.02, -1.2, 1.2) }; if (Math.abs(vx) > 0.005 || Math.abs(vy) > 0.005) startInertia(vx, vy); if (movedRef.current) lastDragEndAt.current = performance.now(); movedRef.current = false } } }, { target: mainRef, eventOptions: { passive: true } })

  // Close handler
  useEffect(() => {
    const scrim = scrimRef.current; if (!scrim) return
    const close = () => {
      if (performance.now() - openStartedAtRef.current < 250) return
      const el = focusedElRef.current; if (!el) return
      const parent = el.parentElement
      const enlargeEl = viewerRef.current?.querySelector('.enlarge') as HTMLElement
      if (!enlargeEl) return
      const refDiv = parent?.querySelector('.item__image--reference') as HTMLElement
      const originalPos = originalTilePositionRef.current
      if (!originalPos) {
        enlargeEl.remove(); if (refDiv) refDiv.remove()
        parent!.style.setProperty('--rot-y-delta', '0deg'); parent!.style.setProperty('--rot-x-delta', '0deg')
        el.style.visibility = ''; el.style.zIndex = '0'; focusedElRef.current = null
        rootRef.current?.removeAttribute('data-enlarging'); openingRef.current = false; unlockScroll(); return
      }
      const currentRect = enlargeEl.getBoundingClientRect(); const rootRect = rootRef.current!.getBoundingClientRect()
      const og = { left: originalPos.left - rootRect.left, top: originalPos.top - rootRect.top, width: originalPos.width, height: originalPos.height }
      const or = { left: currentRect.left - rootRect.left, top: currentRect.top - rootRect.top, width: currentRect.width, height: currentRect.height }
      const anim = document.createElement('div'); anim.className = 'enlarge-closing'
      anim.style.cssText = `position:absolute;left:${or.left}px;top:${or.top}px;width:${or.width}px;height:${or.height}px;z-index:9999;border-radius:var(--enlarge-radius);overflow:hidden;box-shadow:0 10px 30px rgba(0,0,0,.35);transition:all ${enlargeTransitionMs}ms ease-out;pointer-events:none;`
      const media = enlargeEl.querySelector('img, video'); if (media) { const clone = media.cloneNode() as HTMLElement; clone.style.cssText = 'width:100%;height:100%;object-fit:cover;'; anim.appendChild(clone) }
      enlargeEl.remove(); rootRef.current!.appendChild(anim)
      void anim.getBoundingClientRect()
      requestAnimationFrame(() => { anim.style.left = og.left + 'px'; anim.style.top = og.top + 'px'; anim.style.width = og.width + 'px'; anim.style.height = og.height + 'px'; anim.style.opacity = '0' })
      anim.addEventListener('transitionend', () => {
        anim.remove(); originalTilePositionRef.current = null
        if (refDiv) refDiv.remove(); parent!.style.transition = 'none'; el.style.transition = 'none'
        parent!.style.setProperty('--rot-y-delta', '0deg'); parent!.style.setProperty('--rot-x-delta', '0deg')
        requestAnimationFrame(() => { el.style.visibility = ''; el.style.opacity = '0'; el.style.zIndex = '0'; focusedElRef.current = null; rootRef.current?.removeAttribute('data-enlarging')
          requestAnimationFrame(() => { parent!.style.transition = ''; el.style.transition = 'opacity 300ms ease-out'
            requestAnimationFrame(() => { el.style.opacity = '1'; setTimeout(() => { el.style.transition = ''; el.style.opacity = ''; openingRef.current = false; if (!draggingRef.current && rootRef.current?.getAttribute('data-enlarging') !== 'true') document.body.classList.remove('dg-scroll-lock') }, 300) }) }) })
      }, { once: true })
    }
    scrim.addEventListener('click', close)
    const onKey = (e: KeyboardEvent) => { if (e.key === 'Escape') close() }
    window.addEventListener('keydown', onKey)
    return () => { scrim.removeEventListener('click', close); window.removeEventListener('keydown', onKey) }
  }, [enlargeTransitionMs, unlockScroll])

  const openItem = useCallback((el: HTMLElement) => {
    if (openingRef.current) return; openingRef.current = true; openStartedAtRef.current = performance.now(); lockScroll()
    const parent = el.parentElement!; focusedElRef.current = el; el.setAttribute('data-focused', 'true')
    const offsetX = getDataNumber(parent, 'offsetX', 0), offsetY = getDataNumber(parent, 'offsetY', 0)
    const sizeX = getDataNumber(parent, 'sizeX', 2), sizeY = getDataNumber(parent, 'sizeY', 2)
    const parentRot = computeItemBaseRotation(offsetX, offsetY, sizeX, sizeY, segments)
    const parentY = normalizeAngle(parentRot.rotateY); const globalY = normalizeAngle(rotationRef.current.y)
    let rotY = -(parentY + globalY) % 360; if (rotY < -180) rotY += 360
    const rotX = -parentRot.rotateX - rotationRef.current.x
    parent.style.setProperty('--rot-y-delta', `${rotY}deg`); parent.style.setProperty('--rot-x-delta', `${rotX}deg`)
    const refDiv = document.createElement('div'); refDiv.className = 'item__image item__image--reference'
    refDiv.style.opacity = '0'; refDiv.style.transform = `rotateX(${-parentRot.rotateX}deg) rotateY(${-parentRot.rotateY}deg)`; parent.appendChild(refDiv)
    void refDiv.offsetHeight
    const tileR = refDiv.getBoundingClientRect(); const mainR = mainRef.current?.getBoundingClientRect(); const frameR = frameRef.current?.getBoundingClientRect()
    if (!mainR || !frameR || tileR.width <= 0 || tileR.height <= 0) { openingRef.current = false; focusedElRef.current = null; parent.removeChild(refDiv); unlockScroll(); return }
    originalTilePositionRef.current = { left: tileR.left, top: tileR.top, width: tileR.width, height: tileR.height }
    el.style.visibility = 'hidden'; el.style.zIndex = '0'

    // Build enlarge overlay: flex layout — image left + desc right
    const rawSrc = (parent as any).dataset.src || el.querySelector('img')?.src || ''
    const desc = (parent as any).dataset.desc || ''
    const date = (parent as any).dataset.date || ''
    const alt = (parent as any).dataset.alt || ''
    const isLive = (parent as any).dataset.isLive === 'true'
    const videoSrc = (parent as any).dataset.videoSrc || ''

    const overlay = document.createElement('div'); overlay.className = 'enlarge'
    overlay.style.cssText = `position:absolute;display:flex;align-items:stretch;gap:24px;background:#fff;border-radius:var(--enlarge-radius);overflow:hidden;box-shadow:0 20px 60px rgba(0,0,0,0.25);opacity:0;z-index:30;padding:0;`
    overlay.style.left = frameR.left - mainR.left + 'px'; overlay.style.top = frameR.top - mainR.top + 'px'
    overlay.style.width = frameR.width + 'px'; overlay.style.height = frameR.height + 'px'
    overlay.style.transition = `all ${enlargeTransitionMs}ms cubic-bezier(0.16,1,0.3,1)`

    // Image container — respects aspect ratio
    const imgWrap = document.createElement('div')
    imgWrap.style.cssText = 'flex:1;display:flex;align-items:center;justify-content:center;background:#f5f0e8;min-width:0;'
    if (videoSrc) {
      const video = document.createElement('video')
      video.src = videoSrc; video.autoplay = true; video.loop = true; video.muted = true; video.playsInline = true; video.controls = true
      video.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;'
      video.addEventListener('error', () => {
        const message = document.createElement('p')
        message.textContent = '该动态视频的编码不受当前浏览器支持，请使用 Edge/Safari，或将视频转为 H.264。'
        message.style.cssText = 'position:absolute;left:16px;right:16px;bottom:16px;margin:0;padding:8px 10px;border-radius:8px;background:rgba(0,0,0,.62);color:#fff;font-size:12px;line-height:1.5;text-align:center;'
        imgWrap.appendChild(message)
      }, { once: true })
      imgWrap.appendChild(video)
    } else {
      const img = document.createElement('img'); img.src = rawSrc
      img.style.cssText = 'max-width:100%;max-height:100%;object-fit:contain;'
      imgWrap.appendChild(img)
    }

    // Live Photo badge
    if (isLive) {
      const badge = document.createElement('div')
      badge.textContent = 'Live'
      badge.style.cssText = 'position:absolute;top:12px;left:12px;background:rgba(0,0,0,0.55);backdrop-filter:blur(4px);color:#fff;font-size:11px;padding:4px 10px;border-radius:999px;font-family:\"Noto Sans SC\",\"PingFang SC\",\"Microsoft YaHei\",sans-serif;font-weight:500;'
      imgWrap.style.position = 'relative'
      imgWrap.appendChild(badge)
    }

    // Description panel
    const descPanel = document.createElement('div')
    descPanel.style.cssText = 'width:200px;padding:24px 20px;display:flex;flex-direction:column;justify-content:center;font-family:"Noto Sans SC","PingFang SC","Microsoft YaHei",sans-serif;'
    const titleEl = document.createElement('h3')
    titleEl.textContent = alt; titleEl.style.cssText = 'font-family:"Noto Serif SC","Songti SC",serif;font-size:18px;font-weight:600;color:#141413;margin:0 0 8px;'
    const dateEl = document.createElement('p')
    dateEl.textContent = date; dateEl.style.cssText = 'font-size:12px;color:#A8B4A8;margin:0 0 16px;'
    const descEl = document.createElement('p')
    descEl.textContent = desc; descEl.style.cssText = 'font-size:13px;color:#5A6B5B;line-height:1.7;margin:0;'
    descPanel.appendChild(titleEl); descPanel.appendChild(dateEl); descPanel.appendChild(descEl)

    overlay.appendChild(imgWrap); overlay.appendChild(descPanel)
    viewerRef.current!.appendChild(overlay)

    const tx0 = tileR.left - frameR.left, ty0 = tileR.top - frameR.top
    const sx0 = tileR.width / frameR.width, sy0 = tileR.height / frameR.height
    overlay.style.transform = `translate(${tx0}px, ${ty0}px) scale(${isFinite(sx0) && sx0 > 0 ? sx0 : 1}, ${isFinite(sy0) && sy0 > 0 ? sy0 : 1})`

    setTimeout(() => {
      if (!overlay.parentElement) return
      overlay.style.opacity = '1'; overlay.style.transform = 'translate(0px, 0px) scale(1, 1)'
      rootRef.current?.setAttribute('data-enlarging', 'true')
      // After first transition, snap to wider layout with desc
      const onDone = (ev: TransitionEvent) => {
        if (ev.propertyName !== 'transform') return
        overlay.removeEventListener('transitionend', onDone)
        overlay.style.transition = `left 300ms ease, top 300ms ease, width 300ms ease, height 300ms ease`
        const w = Math.min(frameR.width + 224, mainR.width - 32)
        const h = Math.min(frameR.height + 60, mainR.height - 32)
        overlay.style.left = `${(mainR.width - w) / 2}px`
        overlay.style.top = `${(mainR.height - h) / 2}px`
        overlay.style.width = `${w}px`; overlay.style.height = `${h}px`
      }
      overlay.addEventListener('transitionend', onDone)
    }, 16)
  }, [enlargeTransitionMs, lockScroll, segments, unlockScroll])

  const onTileClick = useCallback((e: React.MouseEvent) => { if (draggingRef.current || movedRef.current || performance.now() - lastDragEndAt.current < 80 || openingRef.current) return; openItem(e.currentTarget as HTMLElement) }, [openItem])
  const onTilePointerUp = useCallback((e: React.PointerEvent) => { if (e.pointerType !== 'touch' || draggingRef.current || movedRef.current || performance.now() - lastDragEndAt.current < 80 || openingRef.current) return; openItem(e.currentTarget as HTMLElement) }, [openItem])

  useEffect(() => { return () => { document.body.classList.remove('dg-scroll-lock') } }, [])

  return (
    <div ref={rootRef} className="sphere-root" style={{ ['--segments-x']: segments, ['--segments-y']: segments, ['--overlay-blur-color']: overlayBlurColor, ['--tile-radius']: imageBorderRadius, ['--enlarge-radius']: openedImageBorderRadius, ['--image-filter']: grayscale ? 'grayscale(1)' : 'none' } as any}>
      <main ref={mainRef} className="sphere-main">
        <div className="stage"><div ref={sphereRef} className="sphere">
          {items.map((it: any, i: number) => (
            <div key={`${it.x},${it.y},${i}`} className="item" data-src={it.src} data-alt={it.alt} data-desc={it.desc} data-date={it.date} data-is-live={it.isLive ? 'true' : 'false'} data-video-src={it.videoSrc} data-offset-x={it.x} data-offset-y={it.y} data-size-x={it.sizeX} data-size-y={it.sizeY} style={{ ['--offset-x']: it.x, ['--offset-y']: it.y, ['--item-size-x']: it.sizeX, ['--item-size-y']: it.sizeY } as any}>
              <div className="item__image" role="button" tabIndex={0} aria-label={it.alt || 'Open image'} onClick={onTileClick} onPointerUp={onTilePointerUp}>
                <img src={it.src} draggable={false} alt={it.alt} />
              </div>
            </div>
          ))}
        </div></div>
        {!hideEdgeFades && <div className="overlay" />}
        {!hideEdgeFades && <div className="overlay overlay--blur" />}
        {!hideEdgeFades && <div className="edge-fade edge-fade--top" />}
        {!hideEdgeFades && <div className="edge-fade edge-fade--bottom" />}
        <div className="viewer" ref={viewerRef}><div ref={scrimRef} className="scrim" /><div ref={frameRef} className="frame" /></div>
      </main>
    </div>
  )
}
