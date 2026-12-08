import { useEffect, useRef, useState } from 'react'
import { resizeImage } from '../utils/resizeImage'

const MAX_PHOTOS = 5
const MAX_REVIEW = 60

// 가본 곳 기록 창: 별점(필수), 한 줄 평, 사진.
// record가 있으면 고치기, 없으면 새로 기록하기.
export default function RecordForm({ place, record, onSave, onClose }) {
  const [rating, setRating] = useState(record?.rating ?? 0)
  const [review, setReview] = useState(record?.review ?? '')
  // { blob, url, temp } — temp는 이 창에서 새로 만든 미리보기 URL(닫을 때 정리)
  const [photos, setPhotos] = useState(
    () => record?.photos.map((blob, i) => ({ blob, url: record.photoUrls[i], temp: false })) ?? [],
  )
  const [message, setMessage] = useState('')
  const [busy, setBusy] = useState(false)
  const fileInput = useRef(null)
  const firstStar = useRef(null)
  const photosRef = useRef(photos)
  photosRef.current = photos

  // 창을 열면 첫 별에 초점을 두고, 닫을 때 이 창에서 만든 미리보기 URL을 정리한다.
  useEffect(() => {
    firstStar.current?.focus()
    return () => {
      for (const p of photosRef.current) if (p.temp) URL.revokeObjectURL(p.url)
    }
  }, [])

  useEffect(() => {
    const onKey = (e) => e.key === 'Escape' && onClose()
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onClose])

  const addPhotos = async (files) => {
    const room = MAX_PHOTOS - photos.length
    const picked = Array.from(files).filter((f) => f.type.startsWith('image/'))
    if (picked.length > room) setMessage(`사진은 ${MAX_PHOTOS}장까지 남길 수 있어요.`)
    setBusy(true)
    try {
      const added = []
      for (const file of picked.slice(0, room)) {
        const blob = await resizeImage(file)
        added.push({ blob, url: URL.createObjectURL(blob), temp: true })
      }
      setPhotos((prev) => [...prev, ...added])
    } catch {
      setMessage('사진을 불러오지 못했어요. 다른 사진으로 해 주세요.')
    } finally {
      setBusy(false)
    }
  }

  const removePhoto = (index) => {
    setPhotos((prev) => {
      const target = prev[index]
      if (target.temp) URL.revokeObjectURL(target.url)
      return prev.filter((_, i) => i !== index)
    })
  }

  const submit = async (e) => {
    e.preventDefault()
    if (!rating) {
      setMessage('별점을 골라 주세요.')
      return
    }
    setBusy(true)
    try {
      await onSave({
        placeId: place.id,
        rating,
        review: review.trim(),
        photos: photos.map((p) => p.blob),
      })
      onClose()
    } catch {
      setMessage('저장하지 못했어요. 브라우저 저장 공간이 부족한지 확인해 주세요.')
      setBusy(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <form
        className="modal"
        role="dialog"
        aria-modal="true"
        aria-labelledby="record-title"
        onClick={(e) => e.stopPropagation()}
        onSubmit={submit}
      >
        <h2 id="record-title" className="modal-title">
          {place.name}
        </h2>
        <p className="popup-meta">{[place.category, place.address].filter(Boolean).join(' · ')}</p>

        <fieldset className="field">
          <legend>별점</legend>
          <div className="star-input">
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                ref={n === 1 ? firstStar : undefined}
                type="button"
                className={n <= rating ? 'star-on' : 'star-off'}
                aria-label={`${n}점`}
                aria-pressed={n === rating}
                onClick={() => {
                  setRating(n)
                  setMessage('')
                }}
              >
                ★
              </button>
            ))}
          </div>
        </fieldset>

        <label className="field">
          <span>한 줄 평</span>
          <input
            type="text"
            value={review}
            maxLength={MAX_REVIEW}
            placeholder="어땠는지 한 줄로 남겨 주세요."
            onChange={(e) => setReview(e.target.value)}
          />
        </label>

        <div className="field">
          <span>
            사진 ({photos.length}/{MAX_PHOTOS})
          </span>
          <div className="photo-input">
            {photos.map((p, i) => (
              <div key={p.url} className="photo-thumb">
                <img src={p.url} alt={`사진 ${i + 1}`} />
                <button type="button" aria-label={`사진 ${i + 1} 빼기`} onClick={() => removePhoto(i)}>
                  ×
                </button>
              </div>
            ))}
            {photos.length < MAX_PHOTOS && (
              <button
                type="button"
                className="photo-add"
                disabled={busy}
                onClick={() => fileInput.current.click()}
              >
                + 사진
              </button>
            )}
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="image/*"
            multiple
            hidden
            onChange={(e) => {
              addPhotos(e.target.files)
              e.target.value = ''
            }}
          />
        </div>

        <p className={`form-message${!busy && message ? ' is-error' : ''}`} role="status">
          {busy ? '잠시만 기다려 주세요. 사진을 정리하고 있어요.' : message}
        </p>

        <div className="modal-actions">
          <button type="button" className="button-secondary" onClick={onClose}>
            취소
          </button>
          <button type="submit" className="button-primary" disabled={busy}>
            저장하기
          </button>
        </div>
      </form>
    </div>
  )
}
