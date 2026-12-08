// 기록을 파일 하나(JSON, 사진은 data URL)로 내보내고 다시 가져온다.
// 휴대폰과 컴퓨터 사이에 기록을 옮기거나, 브라우저 데이터를 지우기 전에 보관할 때 쓴다.
const FORMAT = 'matjip-log-backup'

function blobToDataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(reader.result)
    reader.onerror = () => reject(reader.error)
    reader.readAsDataURL(blob)
  })
}

export async function createBackupBlob(records) {
  const data = {
    format: FORMAT,
    version: 1,
    exportedAt: new Date().toISOString(),
    records: await Promise.all(
      records.map(async (r) => ({ ...r, photos: await Promise.all(r.photos.map(blobToDataUrl)) })),
    ),
  }
  return new Blob([JSON.stringify(data)], { type: 'application/json' })
}

export async function downloadBackup(records) {
  const url = URL.createObjectURL(await createBackupBlob(records))
  const a = document.createElement('a')
  a.href = url
  a.download = `matjip-log-backup-${new Date().toISOString().slice(0, 10)}.json`
  a.click()
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

export async function readBackup(file) {
  let data
  try {
    data = JSON.parse(await file.text())
  } catch {
    throw new Error('맛집 기록 백업 파일이 아니에요.')
  }
  if (data?.format !== FORMAT || !Array.isArray(data.records)) {
    throw new Error('맛집 기록 백업 파일이 아니에요.')
  }
  return Promise.all(
    data.records
      .filter((r) => typeof r.placeId === 'string' && r.rating >= 1 && r.rating <= 5)
      .map(async (r) => ({
        placeId: r.placeId,
        rating: Math.round(r.rating),
        review: typeof r.review === 'string' ? r.review : '',
        updatedAt: r.updatedAt ?? new Date().toISOString(),
        photos: await Promise.all(
          (Array.isArray(r.photos) ? r.photos : [])
            .filter((p) => typeof p === 'string' && p.startsWith('data:image/'))
            .map((p) => fetch(p).then((res) => res.blob())),
        ),
      })),
  )
}
