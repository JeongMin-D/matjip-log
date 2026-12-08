import { useCallback, useEffect, useRef, useState } from 'react'
import {
  deleteRecord,
  getAllRecords,
  putRecord,
  putRecords,
  requestPersistentStorage,
} from '../data/recordStore'

// 기록마다 사진 Blob을 화면에 보여 줄 object URL로 바꿔 둔다.
function withPhotoUrls(record, cache) {
  return { ...record, photoUrls: record.photos.map((blob) => cache(blob)) }
}

export function useRecords() {
  // placeId -> 기록(+photoUrls)
  const [records, setRecords] = useState(() => new Map())
  const [ready, setReady] = useState(false)
  const urls = useRef(new Map()) // Blob -> object URL

  const urlFor = useCallback((blob) => {
    if (!urls.current.has(blob)) urls.current.set(blob, URL.createObjectURL(blob))
    return urls.current.get(blob)
  }, [])

  const releasePhotos = useCallback((record) => {
    for (const blob of record?.photos ?? []) {
      const url = urls.current.get(blob)
      if (url) URL.revokeObjectURL(url)
      urls.current.delete(blob)
    }
  }, [])

  useEffect(() => {
    getAllRecords()
      .then((list) => setRecords(new Map(list.map((r) => [r.placeId, withPhotoUrls(r, urlFor)]))))
      .finally(() => setReady(true))
  }, [urlFor])

  const save = useCallback(
    async (record) => {
      const stored = { ...record, updatedAt: new Date().toISOString() }
      await putRecord(stored)
      requestPersistentStorage()
      setRecords((prev) => {
        const old = prev.get(record.placeId)
        if (old) releasePhotos({ photos: old.photos.filter((b) => !stored.photos.includes(b)) })
        return new Map(prev).set(record.placeId, withPhotoUrls(stored, urlFor))
      })
    },
    [urlFor, releasePhotos],
  )

  const remove = useCallback(
    async (placeId) => {
      await deleteRecord(placeId)
      setRecords((prev) => {
        releasePhotos(prev.get(placeId))
        const next = new Map(prev)
        next.delete(placeId)
        return next
      })
    },
    [releasePhotos],
  )

  const importMany = useCallback(
    async (list) => {
      await putRecords(list)
      requestPersistentStorage()
      setRecords((prev) => {
        const next = new Map(prev)
        for (const r of list) {
          releasePhotos(prev.get(r.placeId))
          next.set(r.placeId, withPhotoUrls(r, urlFor))
        }
        return next
      })
    },
    [urlFor, releasePhotos],
  )

  return { records, ready, save, remove, importMany }
}
