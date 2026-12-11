export interface PreviewItem {
  src: string
  image: Blob
  isLive: boolean
  video?: Blob
  file: File
}

const imageExtensions = /\.(avif|heic|heif|jpe?g|png|webp)$/i
export const heicExtensions = /\.(heic|heif)$/i

export function isHeicFile(file: File): boolean {
  return heicExtensions.test(file.name) || /^image\/hei(c|f)$/i.test(file.type)
}

export function readAsDataUrl(blob: Blob): Promise<string> {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result as string)
    reader.onerror = () => reject(new Error('图片读取失败'))
    reader.readAsDataURL(blob)
  })
}

export async function heicToJpegBlob(blob: Blob): Promise<Blob> {
  const { heicTo } = await import('heic-to')
  return heicTo({ blob, type: 'image/jpeg', quality: 0.9 })
}

export async function normalizeImageForUpload(file: File): Promise<{ blob: Blob; fileName: string }> {
  if (isHeicFile(file)) {
    const converted = await heicToJpegBlob(file)
    const baseName = file.name.replace(/\.(heic|heif)$/i, '') || 'photo'
    return { blob: converted, fileName: `${baseName}.jpg` }
  }
  return { blob: file, fileName: file.name }
}

export async function compressPhoto(blob: Blob): Promise<Blob> {
  const source = await createImageBitmap(blob)
  const maxEdge = 1920
  const scale = Math.min(1, maxEdge / Math.max(source.width, source.height))
  const width = Math.max(1, Math.round(source.width * scale))
  const height = Math.max(1, Math.round(source.height * scale))
  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  const context = canvas.getContext('2d')
  if (!context) throw new Error('照片处理失败，请重试')
  context.fillStyle = '#ffffff'
  context.fillRect(0, 0, width, height)
  context.drawImage(source, 0, 0, width, height)
  source.close()
  return new Promise((resolve, reject) => {
    canvas.toBlob(result => (result ? resolve(result) : reject(new Error('照片压缩失败，请重试'))), 'image/jpeg', 0.82)
  })
}

export async function fileToPreview(file: File): Promise<PreviewItem> {
  if (file.name.toLowerCase().endsWith('.livp')) {
    try {
      const { default: JSZip } = await import('jszip')
      const buf = await file.arrayBuffer()
      const zip = await JSZip.loadAsync(buf)
      const entries = Object.values(zip.files).filter(entry => !entry.dir && !entry.name.startsWith('__MACOSX/'))
      const allFiles = entries.map(entry => entry.name)

      const imgFile =
        entries.find(entry => /\.(jpe?g|png|webp)$/i.test(entry.name))?.name ??
        entries.find(entry => heicExtensions.test(entry.name))?.name ??
        entries.find(entry => imageExtensions.test(entry.name))?.name

      const videoFile = entries.find(entry => /\.(mp4|mov|m4v)$/i.test(entry.name))?.name

      if (imgFile) {
        const entry = zip.file(imgFile)
        if (!entry) throw new Error('Live Photo 中的图片读取失败')
        const blob = await entry.async('blob')
        const isHeic = heicExtensions.test(imgFile)

        let video: Blob | undefined
        if (videoFile) {
          const vEntry = zip.file(videoFile)
          if (!vEntry) throw new Error('Live Photo 中的视频读取失败')
          const bytes = await vEntry.async('uint8array')
          const mimeType = /\.mov$/i.test(videoFile) ? 'video/quicktime' : 'video/mp4'
          const buffer = bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength) as ArrayBuffer
          video = new Blob([buffer], { type: mimeType })
        }

        const image = isHeic ? await heicToJpegBlob(blob) : blob
        return { src: await readAsDataUrl(image), image, isLive: Boolean(video), video, file }
      }
      throw new Error(`Live Photo 内未找到图片 (文件列表: ${allFiles.slice(0, 5).join(', ')})`)
    } catch (error: unknown) {
      const message =
        error instanceof Error
          ? error.message
          : typeof error === 'object' && error && 'message' in error && typeof error.message === 'string'
            ? error.message
            : '无法解析 Live Photo'
      if (/End of data reached|Corrupted zip|zip/i.test(message)) {
        throw new Error('该 LIVP 文件不是完整的 Live Photo 压缩包，请从手机相册重新导出后再上传')
      }
      if (/heif|heic/i.test(message)) {
        throw new Error(`Live Photo 中的 HEIF 照片解码失败：${message}`)
      }
      throw new Error(message)
    }
  }

  if (file.type.startsWith('image/') || /\.(jpg|jpeg|png|heic|heif|webp)$/i.test(file.name)) {
    const image = isHeicFile(file) ? await heicToJpegBlob(file) : file
    return { src: await readAsDataUrl(image), image, isLive: false, file }
  }

  throw new Error('不支持的文件格式（支持 JPG/PNG/WebP/HEIC/Live Photo）')
}
