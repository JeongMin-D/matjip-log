// 휴대폰 사진은 수 MB라 그대로 두면 브라우저 저장 공간이 금방 찬다.
// 긴 변을 MAX_SIDE 이하로 줄이고 JPEG로 다시 저장한다.
const MAX_SIDE = 1280
const QUALITY = 0.8

export async function resizeImage(file) {
  const bitmap = await createImageBitmap(file, { imageOrientation: 'from-image' })
  const scale = Math.min(1, MAX_SIDE / Math.max(bitmap.width, bitmap.height))
  const width = Math.round(bitmap.width * scale)
  const height = Math.round(bitmap.height * scale)

  const canvas = document.createElement('canvas')
  canvas.width = width
  canvas.height = height
  canvas.getContext('2d').drawImage(bitmap, 0, 0, width, height)
  bitmap.close()

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('사진 변환 실패'))), 'image/jpeg', QUALITY),
  )
}
