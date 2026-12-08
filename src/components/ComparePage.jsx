// /compare: shots 폴더의 before.png와 after.png를 같은 폭으로 나란히 놓고,
// 아래에 stage로 시작하는 그림을 이름 순서대로 작게 보여 준다.
const shots = import.meta.glob('../../shots/*.png', { eager: true, query: '?url', import: 'default' })

const images = Object.entries(shots).map(([path, url]) => {
  const file = path.split('/').pop()
  return { file, name: file.replace(/\.png$/i, ''), url }
})

const byName = new Map(images.map((image) => [image.file.toLowerCase(), image]))
const pair = [
  { label: 'before', image: byName.get('before.png') },
  { label: 'after', image: byName.get('after.png') },
]
// stage1_2 다음에 stage1_10이 오도록 숫자는 크기대로 정렬한다.
const stages = images
  .filter((image) => image.file.toLowerCase().startsWith('stage'))
  .sort((a, b) => a.name.localeCompare(b.name, 'en', { numeric: true }))

export default function ComparePage({ homeHref }) {
  return (
    <div className="compare">
      <div className="page-head">
        <a className="page-back" href={homeHref}>
          ← 처음으로
        </a>
      </div>
      <main className="compare-body">
        <h1 className="page-title">화면 비교</h1>
        <p className="menu-note">미식가님, 바뀌기 전과 바뀐 뒤 화면을 같은 폭으로 나란히 보여드려요.</p>

        <div className="compare-pair">
          {pair.map(({ label, image }) => (
            <figure key={label} className="compare-figure">
              {image ? (
                <img src={image.url} alt={`${label} 화면`} />
              ) : (
                <p className="menu-note">shots 폴더에 {label}.png가 없어요.</p>
              )}
              <figcaption>{label}</figcaption>
            </figure>
          ))}
        </div>

        <h2 className="compare-heading">단계별 화면</h2>
        {stages.length === 0 ? (
          <p className="menu-note">shots 폴더에 stage로 시작하는 그림이 없어요.</p>
        ) : (
          <ul className="compare-stages">
            {stages.map(({ name, url }) => (
              <li key={name}>
                <figure className="compare-figure">
                  <img src={url} alt={`${name} 화면`} loading="lazy" />
                  <figcaption>{name}</figcaption>
                </figure>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  )
}
