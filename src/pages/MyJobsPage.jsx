import { useState, useEffect } from 'react'
import styles from './MyJobsPage.module.css'

export default function MyJobsPage({ token, onGoPost, onEdit }) {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [deletingId, setDeletingId] = useState(null)
  const [summary, setSummary] = useState(null)
  const [statsMap, setStatsMap] = useState({})

  async function fetchMine() {
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/jobs/mine', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setJobs(data.data)
      else setError(data.message || 'Không tải được danh sách tin.')
    } catch {
      setError('Không kết nối được máy chủ.')
    }
    setLoading(false)
  }

  async function fetchStats() {
    try {
      const res = await fetch('/api/jobs/mine/stats', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) {
        setSummary(data.data.summary)
        const map = {}
        data.data.jobs.forEach(j => { map[j._id] = j })
        setStatsMap(map)
      }
    } catch {}
  }

  async function handleDelete(id) {
    if (!confirm('Bạn chắc chắn muốn xóa tin này?')) return
    setDeletingId(id)
    try {
      const res = await fetch(`/api/jobs/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setJobs(prev => prev.filter(j => j._id !== id))
    } catch {}
    setDeletingId(null)
  }

  useEffect(() => { fetchMine(); fetchStats() }, [])

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <div>
            <h1 className={styles.title}>Tin đã đăng</h1>
            <p className={styles.sub}>Quản lý các vị trí tuyển dụng của bạn</p>
          </div>
          <button className={styles.postBtn} onClick={onGoPost}>+ Đăng tin mới</button>
        </div>

        {error && <div className={styles.errorBox}>⚠️ {error}</div>}

        {summary && (
          <div className={styles.statsRow}>
            <div className={styles.statCard}>
              <div className={styles.statValue}>{summary.totalViews}</div>
              <div className={styles.statLabel}>👁 Lượt xem</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statValue}>{summary.totalApplications}</div>
              <div className={styles.statLabel}>📄 Lượt ứng tuyển</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statValue}>{summary.totalAccepted}</div>
              <div className={styles.statLabel}>✅ Đã tuyển</div>
            </div>
            <div className={styles.statCard}>
              <div className={styles.statValue}>{summary.totalJobs}</div>
              <div className={styles.statLabel}>📋 Tin đang quản lý</div>
            </div>
          </div>
        )}

        {loading ? (
          <div className={styles.loading}>Đang tải...</div>
        ) : jobs.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>📋</div>
            <h3 className={styles.emptyTitle}>Bạn chưa đăng tin nào</h3>
            <p className={styles.emptyText}>Bắt đầu tìm kiếm ứng viên phù hợp ngay hôm nay.</p>
            <button className={styles.postBtn} onClick={onGoPost}>+ Đăng tin đầu tiên</button>
          </div>
        ) : (
          <div className={styles.list}>
            {jobs.map(job => (
              <div key={job._id} className={styles.row}>
                <div className={styles.rowMain}>
                  <div className={styles.rowTitle}>{job.title}</div>
                  <div className={styles.rowMeta}>
                    <span>{job.company}</span>
                    <span className={styles.dot}>·</span>
                    <span>{job.location}</span>
                    <span className={styles.dot}>·</span>
                    <span>{job.salary}</span>
                  </div>
                </div>
                <div className={styles.rowRight}>
                  <span className={styles.rowStat}>👁 {statsMap[job._id]?.views ?? 0}</span>
                  <span className={styles.rowStat}>📄 {statsMap[job._id]?.applications ?? 0}</span>
                  <span className={`${styles.statusBadge} ${job.status === 'open' ? styles.statusOpen : styles.statusClosed}`}>
                    {job.status === 'open' ? 'Đang tuyển' : 'Đã đóng'}
                  </span>
                  <button
                    className={styles.editBtn}
                    onClick={() => onEdit?.(job)}
                  >
                    Sửa
                  </button>
                  <button
                    className={styles.deleteBtn}
                    onClick={() => handleDelete(job._id)}
                    disabled={deletingId === job._id}
                  >
                    {deletingId === job._id ? 'Đang xóa...' : 'Xóa'}
                  </button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
