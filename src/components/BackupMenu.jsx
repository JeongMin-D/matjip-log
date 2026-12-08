import { useRef, useState } from 'react'
import { downloadBackup, readBackup } from '../data/backup'

// 기록은 이 기기 브라우저에만 있으므로, 파일로 내보내고 가져오는 메뉴를 둔다.
export default function BackupMenu({ records, onImport }) {
  const [open, setOpen] = useState(false)
  const [message, setMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const fileInput = useRef(null)
  const count = records.size

  const exportAll = async () => {
    await downloadBackup(Array.from(records.values(), ({ photoUrls: _urls, ...r }) => r))
    setIsError(false)
    setMessage(`기록 ${count}곳을 파일로 내보냈어요.`)
  }

  const importFile = async (file) => {
    try {
      const list = await readBackup(file)
      await onImport(list)
      setIsError(false)
      setMessage(`기록 ${list.length}곳을 가져왔어요. 같은 곳의 기록은 파일 내용으로 바뀌었어요.`)
    } catch (err) {
      setIsError(true)
      setMessage(err.message?.endsWith('요.') ? err.message : '파일을 읽지 못했어요. 백업 파일이 맞는지 확인해 주세요.')
    }
  }

  return (
    <div className="backup">
      <button
        type="button"
        className="backup-toggle"
        aria-expanded={open}
        onClick={() => {
          setOpen((o) => !o)
          setMessage('')
        }}
      >
        기록 백업
      </button>
      {open && (
        <div className="backup-panel">
          <p>
            미식가님의 기록은 이 기기 브라우저에만 저장돼요. 다른 기기로 옮기거나 보관하려면 파일로 내보내
            주세요.
          </p>
          <div className="backup-actions">
            <button type="button" className="button-primary" disabled={count === 0} onClick={exportAll}>
              파일로 내보내기
            </button>
            <button type="button" className="button-secondary" onClick={() => fileInput.current.click()}>
              파일에서 가져오기
            </button>
          </div>
          <input
            ref={fileInput}
            type="file"
            accept="application/json,.json"
            hidden
            onChange={(e) => {
              if (e.target.files[0]) importFile(e.target.files[0])
              e.target.value = ''
            }}
          />
          {message && (
            <p className={`form-message${isError ? ' is-error' : ''}`} role="status">
              {message}
            </p>
          )}
        </div>
      )}
    </div>
  )
}
