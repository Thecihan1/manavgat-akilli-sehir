import { useEffect, useState } from 'react'

async function compressPhoto(sourceUrl: string) {
  const image = new Image()
  image.src = sourceUrl
  await image.decode()

  const scale = Math.min(1, 1280 / Math.max(image.naturalWidth, image.naturalHeight))
  const canvas = document.createElement('canvas')
  canvas.width = Math.max(1, Math.round(image.naturalWidth * scale))
  canvas.height = Math.max(1, Math.round(image.naturalHeight * scale))
  const context = canvas.getContext('2d')
  if (!context) throw new Error('Canvas is unavailable')

  // Fill transparent areas before converting to JPEG.
  context.fillStyle = '#fff'
  context.fillRect(0, 0, canvas.width, canvas.height)
  context.drawImage(image, 0, 0, canvas.width, canvas.height)

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(blob => {
      if (blob?.type === 'image/jpeg') resolve(blob)
      else reject(new Error('JPEG encoding failed'))
    }, 'image/jpeg', 0.78)
  })
}

type PreparedPhoto = { jpeg: Blob; preview: string }
type Selection = { file: File; prepared?: PreparedPhoto | null }

export function useReportPhoto() {
  const [selection, setSelection] = useState<Selection | null>(null)
  const file = selection?.file
  const prepared = selection?.prepared

  useEffect(() => {
    if (!file) return
    let active = true
    let preview = ''
    const sourceUrl = URL.createObjectURL(file)
    void compressPhoto(sourceUrl).then(jpeg => {
      if (!active) return
      preview = URL.createObjectURL(jpeg)
      setSelection(current => current?.file === file ? { file, prepared: { jpeg, preview } } : current)
    }).catch(() => {
      if (active) setSelection(current => current?.file === file ? { file, prepared: null } : current)
    }).finally(() => URL.revokeObjectURL(sourceUrl))

    return () => {
      active = false
      URL.revokeObjectURL(sourceUrl)
      if (preview) URL.revokeObjectURL(preview)
    }
  }, [file])

  function select(file: File | null) {
    setSelection(file ? { file } : null)
  }

  return {
    select,
    photo: prepared?.jpeg ?? null,
    preview: prepared?.preview ?? '',
    preparing: Boolean(file) && prepared === undefined,
    failed: prepared === null,
  }
}
