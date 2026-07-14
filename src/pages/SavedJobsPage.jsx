import { useState, useEffect } from 'react'
import styles from './MyApplicationsPage.module.css'

export default function SavedJobsPage({ token }) {
  const [saved, setSaved] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [removingId, setRemovingId] = useState(null)

  async function fetchSaved() {
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/saved-jobs/mine', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setSaved(data.data)
      else setError(data.message || 'Không tải được danh sách tin đã lưu.')
    } catch {
      setError('Không kết nối được máy chủ.')
    }
    setLoading(false)
  }

  async function handleUnsave(savedItem) {
    const jobId = savedItem.job?._id
    if (!jobId) return
    setRemovingId(savedItem._id)
    try {
      const res = await fetch(`/api/saved-jobs/${jobId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setSaved(prev => prev.filter(s => s._id !== savedItem._id))
    } catch {}
    setRemovingId(null)
  }

  useEffect(() => { fetchSaved() }, [])

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <h1 className={styles.title}>Việc làm đã lưu</h1>
          <p className={styles.sub}>Danh sách các tin tuyển dụng bạn đã đánh dấu để xem lại sau</p>
        </div>

        {error && <div className={styles.errorBox}>⚠️ {error}</div>}

        {loading ? (
          <div className={styles.loading}>
            {[...Array(3)].map((_, i) => <div key={i} className={styles.skeleton} />)}
          </div>
        ) : saved.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>💾</div>
            <h3 className={styles.emptyTitle}>Chưa lưu tin nào</h3>
            <p className={styles.emptyText}>Bấm "Lưu việc làm" ở trang chi tiết để xem lại tin tuyển dụng sau.</p>
          </div>
        ) : (
          <div className={styles.list}>
            {saved.map(item => {
              const job = item.job
              const savedDate = new Date(item.createdAt).toLocaleDateString('vi-VN')
              const isClosed = job && job.status !== 'open'

              return (
                <div key={item._id} className={styles.card}>
                  <div className={styles.cardLeft}>
                    <div className={styles.jobIcon}>
                      {job?.title?.charAt(0) || '?'}
                    </div>
                  </div>
                  <div className={styles.cardBody}>
                    <div className={styles.cardTop}>
                      <div>
                        <h3 className={styles.jobTitle}>{job?.title || 'Tin đã bị xóa'}</h3>
                        <div className={styles.jobCompany}>{job?.company || '—'}</div>
                      </div>
                      {isClosed && (
                        <span className={styles.statusBadge} style={{ background: '#FEF2F2', color: '#DC2626' }}>
                          Đã đóng
                        </span>
                      )}
                    </div>
                    <div className={styles.cardMeta}>
                      <span>📍 {job?.location || '—'}</span>
                      <span>💰 {job?.salary || '—'}</span>
                      <span>💾 Lưu ngày {savedDate}</span>
                    </div>
                  </div>
                  <div className={styles.cardActions}>
                    <button
                      className={styles.withdrawBtn}
                      onClick={() => handleUnsave(item)}
                      disabled={removingId === item._id}
                    >
                      {removingId === item._id ? 'Đang bỏ lưu...' : 'Bỏ lưu'}
                    </button>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
