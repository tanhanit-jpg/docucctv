/** Nén ảnh bằng Canvas: ngang tối đa 1000px, JPEG 0.8 */
export async function compressImage(file: File, maxWidth = 1000, quality = 0.8): Promise<Blob> {
  const url = URL.createObjectURL(file)
  try {
    const img = await new Promise<HTMLImageElement>((ok, fail) => {
      const i = new Image()
      i.onload = () => ok(i)
      i.onerror = () => fail(new Error(`Không đọc được ảnh "${file.name}". Hãy dùng ảnh JPG, PNG hoặc WebP.`))
      i.src = url
    })
    const scale = Math.min(1, maxWidth / img.naturalWidth)
    const c = document.createElement('canvas')
    c.width = Math.round(img.naturalWidth * scale)
    c.height = Math.round(img.naturalHeight * scale)
    const ctx = c.getContext('2d')
    if (!ctx) throw new Error('Trình duyệt không hỗ trợ nén ảnh')
    ctx.fillStyle = '#fff'
    ctx.fillRect(0, 0, c.width, c.height)
    ctx.drawImage(img, 0, 0, c.width, c.height)
    return await new Promise<Blob>((ok, fail) =>
      c.toBlob((b) => (b ? ok(b) : fail(new Error('Nén ảnh thất bại'))), 'image/jpeg', quality))
  } finally {
    URL.revokeObjectURL(url)
  }
}
export const blobToDataUrl = (b: Blob) =>
  new Promise<string>((ok, fail) => {
    const r = new FileReader()
    r.onload = () => ok(String(r.result))
    r.onerror = () => fail(new Error('Không đọc được ảnh'))
    r.readAsDataURL(b)
  })
