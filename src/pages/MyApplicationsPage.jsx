import { useState, useEffect } from 'react'
import styles from './MyApplicationsPage.module.css'

const STATUS_MAP = {
  applied:    { label: 'Đã nộp',       color: '#2563EB', bg: '#EEF3FD' },
  reviewing:  { label: 'Đang xem xét', color: '#D97706', bg: '#FFFBEB' },
  interview:  { label: 'Mời phỏng vấn',color: '#7C3AED', bg: '#F5F3FF' },
  accepted:   { label: 'Chấp nhận',    color: '#059669', bg: '#ECFDF5' },
  rejected:   { label: 'Từ chối',      color: '#DC2626', bg: '#FEF2F2' },
}

export default function MyApplicationsPage({ token }) {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [withdrawingId, setWithdrawingId] = useState(null)
  const [interviewMap, setInterviewMap] = useState({})
  const [interviewBusy, setInterviewBusy] = useState(null)

  async function fetchApps() {
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/applications/mine', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setApps(data.data)
      else setError(data.message || 'Không tải được danh sách đơn.')
    } catch {
      setError('Không kết nối được máy chủ.')
    }
    setLoading(false)
  }

  async function fetchInterviews() {
    try {
      const res = await fetch('/api/interviews/mine', { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      if (data.success) {
        const map = {}
        data.data.forEach(iv => { map[iv.application] = iv })
        setInterviewMap(map)
      }
    } catch {}
  }

  async function handleConfirmInterview(interviewId) {
    setInterviewBusy(interviewId)
    try {
      const res = await fetch(`/api/interviews/${interviewId}/confirm`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) fetchInterviews()
    } catch {}
    setInterviewBusy(null)
  }

  async function handleCancelInterview(interviewId) {
    if (!confirm('Bạn chắc chắn muốn hủy lịch phỏng vấn này?')) return
    setInterviewBusy(interviewId)
    try {
      const res = await fetch(`/api/interviews/${interviewId}/cancel`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) fetchInterviews()
    } catch {}
    setInterviewBusy(null)
  }

  async function handleWithdraw(id) {
    if (!confirm('Bạn chắc chắn muốn rút đơn ứng tuyển này?')) return
    setWithdrawingId(id)
    try {
      const res = await fetch(`/api/applications/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setApps(prev => prev.filter(a => a._id !== id))
    } catch {}
    setWithdrawingId(null)
  }

  useEffect(() => { fetchApps(); fetchInterviews() }, [])

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <h1 className={styles.title}>Đơn ứng tuyển của tôi</h1>
          <p className={styles.sub}>Theo dõi trạng thái tất cả đơn bạn đã nộp</p>
        </div>

        {error && <div className={styles.errorBox}>⚠️ {error}</div>}

        {loading ? (
          <div className={styles.loading}>
            {[...Array(3)].map((_, i) => <div key={i} className={styles.skeleton} />)}
          </div>
        ) : apps.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>📬</div>
            <h3 className={styles.emptyTitle}>Chưa có đơn ứng tuyển nào</h3>
            <p className={styles.emptyText}>Hãy tìm kiếm việc làm và bắt đầu ứng tuyển ngay hôm nay!</p>
          </div>
        ) : (
          <>
            <div className={styles.summary}>
              <StatBox label="Tổng đơn" value={apps.length} />
              <StatBox label="Đang xem xét" value={apps.filter(a => a.status === 'reviewing' || a.status === 'interview').length} />
              <StatBox label="Chấp nhận" value={apps.filter(a => a.status === 'accepted').length} accent />
            </div>

            <div className={styles.list}>
              {apps.map(app => {
                const st = STATUS_MAP[app.status] || STATUS_MAP.applied
                const job = app.job
                const appliedDate = new Date(app.createdAt).toLocaleDateString('vi-VN')
                const canWithdraw = app.status === 'applied'

                return (
                  <div key={app._id} className={styles.card}>
                    <div className={styles.cardLeft}>
                      <div className={styles.jobIcon}>
                        {job?.title?.charAt(0) || '?'}
                      </div>
                    </div>
                    <div className={styles.cardBody}>
                      <div className={styles.cardTop}>
                        <div>
                          <h3 className={styles.jobTitle}>{job?.title || 'Không rõ'}</h3>
                          <div className={styles.jobCompany}>{job?.company || '—'}</div>
                        </div>
                        <span
                          className={styles.statusBadge}
                          style={{ background: st.bg, color: st.color }}
                        >
                          {st.label}
                        </span>
                      </div>
                      <div className={styles.cardMeta}>
                        <span>📍 {job?.location || '—'}</span>
                        <span>💰 {job?.salary || '—'}</span>
                        <span>📅 Nộp ngày {appliedDate}</span>
                      </div>
                      {app.coverLetter && (
                        <div className={styles.coverPreview}>
                          💬 "{app.coverLetter.slice(0, 100)}{app.coverLetter.length > 100 ? '...' : ''}"
                        </div>
                      )}

                      {interviewMap[app._id] && interviewMap[app._id].status !== 'cancelled' && (
                        <div className={styles.interviewBox}>
                          <div className={styles.interviewBoxTop}>
                            <span>📅</span>
                            <span className={styles.interviewBoxTitle}>
                              Lịch phỏng vấn — {new Date(interviewMap[app._id].scheduledAt).toLocaleString('vi-VN', { dateStyle: 'full', timeStyle: 'short' })}
                            </span>
                            <span className={`${styles.interviewBadge} ${interviewMap[app._id].status === 'confirmed' ? styles.interviewBadgeConfirmed : ''}`}>
                              {interviewMap[app._id].status === 'confirmed' ? 'Đã xác nhận' : 'Chờ xác nhận'}
                            </span>
                          </div>
                          <div className={styles.interviewBoxMeta}>
                            <span>📍 {interviewMap[app._id].location}</span>
                            <span>⏱ {interviewMap[app._id].duration} phút</span>
                          </div>
                          {interviewMap[app._id].note && (
                            <div className={styles.interviewBoxNote}>📝 {interviewMap[app._id].note}</div>
                          )}
                          <div className={styles.interviewBoxActions}>
                            {interviewMap[app._id].status === 'scheduled' && (
                              <button
                                className={styles.interviewConfirmBtn}
                                onClick={() => handleConfirmInterview(interviewMap[app._id]._id)}
                                disabled={interviewBusy === interviewMap[app._id]._id}
                              >
                                {interviewBusy === interviewMap[app._id]._id ? 'Đang xử lý...' : 'Xác nhận tham gia'}
                              </button>
                            )}
                            <button
                              className={styles.interviewCancelLink}
                              onClick={() => handleCancelInterview(interviewMap[app._id]._id)}
                              disabled={interviewBusy === interviewMap[app._id]._id}
                            >
                              Hủy lịch
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                    <div className={styles.cardActions}>
                      {canWithdraw && (
                        <button
                          className={styles.withdrawBtn}
                          onClick={() => handleWithdraw(app._id)}
                          disabled={withdrawingId === app._id}
                        >
                          {withdrawingId === app._id ? 'Đang rút...' : 'Rút đơn'}
                        </button>
                      )}
                    </div>
                  </div>
                )
              })}
            </div>
          </>
        )}
      </div>
    </div>
  )
}

function StatBox({ label, value, accent }) {
  return (
    <div className={styles.statBox} style={accent ? { borderColor: 'var(--accent)', background: 'var(--accent-light)' } : {}}>
      <div className={styles.statNum} style={accent ? { color: 'var(--accent)' } : {}}>{value}</div>
      <div className={styles.statLabel}>{label}</div>
    </div>
  )
}
