import { MapContainer, TileLayer } from 'react-leaflet'
import PlaceMarkers from './PlaceMarkers'

const SEOUL_CENTER = [37.5665, 126.978]

export default function PlaceMap({ places, filter, focus, onRecord, onDelete }) {
  return (
    <MapContainer className="map" center={SEOUL_CENTER} zoom={11} preferCanvas scrollWheelZoom>
      <TileLayer
        attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors | 식당 정보: <a href="https://data.seoul.go.kr">서울 열린데이터광장</a>'
        url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        maxZoom={19}
      />
      <PlaceMarkers places={places} filter={filter} focus={focus} onRecord={onRecord} onDelete={onDelete} />
    </MapContainer>
  )
}
