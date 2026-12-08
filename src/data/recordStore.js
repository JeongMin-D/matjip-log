// 가본 곳 기록을 이 기기 브라우저의 IndexedDB에 저장한다 (서버로 보내지 않는다).
// 기록 하나: { placeId, rating(1~5), review, photos: Blob[], updatedAt(ISO) }
const DB_NAME = 'matjip-log'
const STORE = 'records'

let dbPromise = null
function openDb() {
  if (!dbPromise) {
    dbPromise = new Promise((resolve, reject) => {
      const req = indexedDB.open(DB_NAME, 1)
      req.onupgradeneeded = () => req.result.createObjectStore(STORE, { keyPath: 'placeId' })
      req.onsuccess = () => resolve(req.result)
      req.onerror = () => reject(req.error)
    })
  }
  return dbPromise
}

async function run(mode, action) {
  const db = await openDb()
  return new Promise((resolve, reject) => {
    const tx = db.transaction(STORE, mode)
    const result = action(tx.objectStore(STORE))
    tx.oncomplete = () => resolve(result?.result)
    tx.onerror = () => reject(tx.error)
    tx.onabort = () => reject(tx.error)
  })
}

export const getAllRecords = () => run('readonly', (store) => store.getAll())
export const putRecord = (record) => run('readwrite', (store) => store.put(record))
export const deleteRecord = (placeId) => run('readwrite', (store) => store.delete(placeId))
export const putRecords = (records) =>
  run('readwrite', (store) => {
    for (const record of records) store.put(record)
  })

// 브라우저가 저장 공간이 부족할 때 기록을 지우지 않도록 요청한다 (브라우저가 거절할 수도 있다).
export async function requestPersistentStorage() {
  try {
    if (navigator.storage?.persist && !(await navigator.storage.persisted())) {
      await navigator.storage.persist()
    }
  } catch {
    // 지원하지 않는 브라우저는 그냥 넘어간다.
  }
}
