import { useState, useEffect } from 'react'
import styles from './InterviewsPage.module.css'

const STATUS_LABELS = {
  scheduled: { label: 'Chờ xác nhận', bg: '#FFFBEB', color: '#D97706' },
  confirmed: { label: 'Đã xác nhận', bg: '#ECFDF5', color: '#059669' },
  cancelled: { label: 'Đã hủy', bg: '#FEF2F2', color: '#DC2626' },
  completed: { label: 'Đã hoàn thành', bg: '#EFF4F1', color: '#4B5D53' },
}

export default function InterviewsPage({ token }) {
  const [interviews, setInterviews] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [busyId, setBusyId] = useState(null)

  async function fetchInterviews() {
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/interviews/employer', { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      if (data.success) setInterviews(data.data)
      else setError(data.message || 'Không tải được danh sách lịch phỏng vấn.')
    } catch {
      setError('Không kết nối được máy chủ.')
    }
    setLoading(false)
  }

  async function handleCancel(id) {
    if (!confirm('Hủy lịch phỏng vấn này?')) return
    setBusyId(id)
    try {
      const res = await fetch(`/api/interviews/${id}/cancel`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setInterviews(prev => prev.map(i => i._id === id ? { ...i, status: 'cancelled' } : i))
    } catch {}
    setBusyId(null)
  }

  useEffect(() => { fetchInterviews() }, [])

  const now = new Date()
  const upcoming = interviews.filter(i => i.status !== 'cancelled' && new Date(i.scheduledAt) >= now)
  const past = interviews.filter(i => i.status === 'cancelled' || new Date(i.scheduledAt) < now)

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <h1 className={styles.title}>Lịch phỏng vấn</h1>
          <p className={styles.sub}>Tổng quan tất cả lịch phỏng vấn bạn đã đặt với ứng viên</p>
        </div>

        {error && <div className={styles.errorBox}>⚠️ {error}</div>}

        {loading ? (
          <div className={styles.loading}>
            {[...Array(3)].map((_, i) => <div key={i} className={styles.skeleton} />)}
          </div>
        ) : interviews.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>📅</div>
            <h3 className={styles.emptyTitle}>Chưa có lịch phỏng vấn nào</h3>
            <p className={styles.emptyText}>Đặt lịch phỏng vấn cho ứng viên ở trang "Quản lý ứng viên".</p>
          </div>
        ) : (
          <>
            {upcoming.length > 0 && (
              <>
                <h2 className={styles.groupTitle}>Sắp diễn ra ({upcoming.length})</h2>
                <div className={styles.list}>
                  {upcoming.map(iv => (
                    <InterviewCard key={iv._id} iv={iv} onCancel={handleCancel} busy={busyId === iv._id} />
                  ))}
                </div>
              </>
            )}

            {past.length > 0 && (
              <>
                <h2 className={styles.groupTitle}>Đã qua / Đã hủy ({past.length})</h2>
                <div className={styles.list}>
                  {past.map(iv => (
                    <InterviewCard key={iv._id} iv={iv} onCancel={handleCancel} busy={busyId === iv._id} muted />
                  ))}
                </div>
              </>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function InterviewCard({ iv, onCancel, busy, muted }) {
  const st = STATUS_LABELS[iv.status] || STATUS_LABELS.scheduled
  const dateLabel = new Date(iv.scheduledAt).toLocaleString('vi-VN', { dateStyle: 'full', timeStyle: 'short' })

  return (
    <div className={`${styles.card} ${muted ? styles.cardMuted : ''}`}>
      <div className={styles.cardLeft}>
        <div className={styles.candidateAvatar}>
          {(iv.candidate?.name || '?').charAt(0).toUpperCase()}
        </div>
      </div>
      <div className={styles.cardBody}>
        <div className={styles.cardTop}>
          <span className={styles.candidateName}>{iv.candidate?.name || 'Ứng viên'}</span>
          <span className={styles.statusBadge} style={{ background: st.bg, color: st.color }}>{st.label}</span>
        </div>
        <div className={styles.jobTitle}>Vị trí: {iv.job?.title || '—'}</div>
        <div className={styles.meta}>
          <span>📅 {dateLabel}</span>
          <span>⏱ {iv.duration} phút</span>
          <span>📍 {iv.location}</span>
        </div>
        {iv.note && <div className={styles.note}>📝 {iv.note}</div>}
      </div>
      {iv.status !== 'cancelled' && (
        <div className={styles.cardActions}>
          <button className={styles.cancelBtn} onClick={() => onCancel(iv._id)} disabled={busy}>
            {busy ? '...' : 'Hủy lịch'}
          </button>
        </div>
      )}
    </div>
  )
}
