export default function PlacePopup({ place }) {
  if (place.status !== 'visited') {
    return (
      <div className="popup">
        <h3 className="popup-name">{place.name}</h3>
        {(place.category || place.address) && (
          <p className="popup-meta">
            {[place.category, place.address].filter(Boolean).join(' · ')}
          </p>
        )}
        <p className="popup-note">아직 가보지 않은 곳이에요.</p>
      </div>
    )
  }

  return (
    <div className="popup">
      <h3 className="popup-name">{place.name}</h3>
      <div className="popup-photos">
        {place.photos.map((src) => (
          <img key={src} src={src} alt={`${place.name} 사진`} />
        ))}
      </div>
      <p className="popup-rating" aria-label={`별점 5점 중 ${place.rating}점`}>
        <span className="star-on">{'★'.repeat(place.rating)}</span>
        <span className="star-off">{'★'.repeat(5 - place.rating)}</span>
      </p>
      <p className="popup-review">{place.review}</p>
    </div>
  )
}
