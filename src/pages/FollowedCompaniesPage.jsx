import { useState, useEffect } from 'react'
import styles from './MyApplicationsPage.module.css'

export default function FollowedCompaniesPage({ token }) {
  const [follows, setFollows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [removingId, setRemovingId] = useState(null)

  async function fetchFollows() {
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/follows/mine', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setFollows(data.data)
      else setError(data.message || 'Không tải được danh sách công ty đang theo dõi.')
    } catch {
      setError('Không kết nối được máy chủ.')
    }
    setLoading(false)
  }

  async function handleUnfollow(item) {
    const employerId = item.employer?._id
    if (!employerId) return
    setRemovingId(item._id)
    try {
      const res = await fetch(`/api/follows/${employerId}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setFollows(prev => prev.filter(f => f._id !== item._id))
    } catch {}
    setRemovingId(null)
  }

  useEffect(() => { fetchFollows() }, [])

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <h1 className={styles.title}>Công ty đang theo dõi</h1>
          <p className={styles.sub}>Bạn sẽ không bỏ lỡ tin tuyển dụng mới từ các công ty này</p>
        </div>

        {error && <div className={styles.errorBox}>⚠️ {error}</div>}

        {loading ? (
          <div className={styles.loading}>
            {[...Array(3)].map((_, i) => <div key={i} className={styles.skeleton} />)}
          </div>
        ) : follows.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>🏢</div>
            <h3 className={styles.emptyTitle}>Chưa theo dõi công ty nào</h3>
            <p className={styles.emptyText}>Mở chi tiết một tin tuyển dụng và bấm "Theo dõi công ty" để bắt đầu.</p>
          </div>
        ) : (
          <div className={styles.list}>
            {follows.map(item => {
              const employer = item.employer
              const followedDate = new Date(item.createdAt).toLocaleDateString('vi-VN')

              return (
                <div key={item._id} className={styles.card}>
                  <div className={styles.cardLeft}>
                    <div className={styles.jobIcon}>
                      {(employer?.company || employer?.name || '?').charAt(0).toUpperCase()}
                    </div>
                  </div>
                  <div className={styles.cardBody}>
                    <div className={styles.cardTop}>
                      <div>
                        <h3 className={styles.jobTitle}>{employer?.company || employer?.name || 'Công ty đã bị xóa'}</h3>
                        <div className={styles.jobCompany}>{employer?.name || '—'}</div>
                      </div>
                    </div>
                    <div className={styles.cardMeta}>
                      <span>👤 Theo dõi từ ngày {followedDate}</span>
                    </div>
                  </div>
                  <div className={styles.cardActions}>
                    <button
                      className={styles.withdrawBtn}
                      onClick={() => handleUnfollow(item)}
                      disabled={removingId === item._id}
                    >
                      {removingId === item._id ? 'Đang bỏ theo dõi...' : 'Bỏ theo dõi'}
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
