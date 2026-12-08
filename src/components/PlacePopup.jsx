import { handled } from '../utils/handled'

export default function PlacePopup({ place, onRecord, onDelete }) {
  const meta = [place.category, place.address].filter(Boolean).join(' · ')

  if (place.status !== 'visited') {
    return (
      <div className="popup">
        <h3 className="popup-name">{place.name}</h3>
        {meta && <p className="popup-meta">{meta}</p>}
        <p className="popup-note">아직 가보지 않은 곳이에요.</p>
        <button type="button" className="popup-button" onClick={handled(() => onRecord(place))}>
          가본 곳으로 기록하기
        </button>
      </div>
    )
  }

  return (
    <div className="popup">
      <h3 className="popup-name">{place.name}</h3>
      {meta && <p className="popup-meta">{meta}</p>}
      {place.photos?.length > 0 && (
        <div className="popup-photos">
          {place.photos.map((src, i) => (
            <img key={src} src={src} alt={`${place.name} 사진 ${i + 1}`} />
          ))}
        </div>
      )}
      <p className="popup-rating" aria-label={`별점 5점 중 ${place.rating}점`}>
        <span className="popup-star-on">{'★'.repeat(place.rating)}</span>
        <span className="star-off">{'★'.repeat(5 - place.rating)}</span>
      </p>
      {place.review && <p className="popup-review">{place.review}</p>}
      <div className="popup-actions">
        <button type="button" className="popup-button" onClick={handled(() => onRecord(place))}>
          기록 고치기
        </button>
        <button type="button" className="popup-button-quiet" onClick={handled(() => onDelete(place))}>
          기록 지우기
        </button>
      </div>
    </div>
  )
}
