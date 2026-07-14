import { useState, useEffect } from 'react'
import styles from './CandidatesPage.module.css'

const STATUS_OPTIONS = [
  { value: 'applied',    label: 'Đã nộp' },
  { value: 'reviewing',  label: 'Đang xem xét' },
  { value: 'interview',  label: 'Mời phỏng vấn' },
  { value: 'accepted',   label: 'Chấp nhận' },
  { value: 'rejected',   label: 'Từ chối' },
]

const STATUS_COLORS = {
  applied:   { color: '#2563EB', bg: '#EEF3FD' },
  reviewing: { color: '#D97706', bg: '#FFFBEB' },
  interview: { color: '#7C3AED', bg: '#F5F3FF' },
  accepted:  { color: '#059669', bg: '#ECFDF5' },
  rejected:  { color: '#DC2626', bg: '#FEF2F2' },
}

export default function CandidatesPage({ token }) {
  const [apps, setApps] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [updating, setUpdating] = useState(null)
  const [schedulingId, setSchedulingId] = useState(null)
  const [interviewForm, setInterviewForm] = useState({ scheduledAt: '', duration: 30, location: 'Phỏng vấn online', note: '' })
  const [scheduleBusy, setScheduleBusy] = useState(false)
  const [scheduledIds, setScheduledIds] = useState(new Set())
  const [viewingCVId, setViewingCVId] = useState(null)

  // Tải file CV PDF đã đính kèm (route có bảo vệ bằng token nên phải fetch dạng blob,
  // không thể dùng thẻ <a href> trực tiếp vì trình duyệt không gửi kèm Authorization header)
  async function handleViewCVFile(appId) {
    setViewingCVId(appId)
    try {
      const res = await fetch(`/api/applications/${appId}/cv-file`, {
        headers: { Authorization: `Bearer ${token}` },
      })
      if (!res.ok) {
        const data = await res.json().catch(() => null)
        alert(data?.message || 'Không tải được file CV.')
        return
      }
      const blob = await res.blob()
      const url = URL.createObjectURL(blob)
      window.open(url, '_blank')
      setTimeout(() => URL.revokeObjectURL(url), 60000)
    } catch {
      alert('Không kết nối được máy chủ.')
    }
    setViewingCVId(null)
  }

  async function fetchAll() {
    setLoading(true); setError('')
    try {
      const res = await fetch('/api/applications/employer', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setApps(data.data)
      else setError(data.message || 'Không tải được danh sách ứng viên.')
    } catch {
      setError('Không kết nối được máy chủ.')
    }
    setLoading(false)
  }

  async function fetchScheduledInterviews() {
    try {
      const res = await fetch('/api/interviews/employer', { headers: { Authorization: `Bearer ${token}` } })
      const data = await res.json()
      if (data.success) setScheduledIds(new Set(data.data.map(i => i.application)))
    } catch {}
  }

  function openScheduleForm(appId) {
    setSchedulingId(appId)
    setInterviewForm({ scheduledAt: '', duration: 30, location: 'Phỏng vấn online', note: '' })
  }

  async function handleScheduleSubmit(appId) {
    if (!interviewForm.scheduledAt) return
    setScheduleBusy(true)
    try {
      const res = await fetch('/api/interviews', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ applicationId: appId, ...interviewForm }),
      })
      const data = await res.json()
      if (data.success) {
        setApps(prev => prev.map(a => a._id === appId ? { ...a, status: 'interview' } : a))
        setScheduledIds(prev => new Set(prev).add(appId))
        setSchedulingId(null)
      }
    } catch {}
    setScheduleBusy(false)
  }

  async function handleStatusChange(id, status) {
    setUpdating(id)
    try {
      const res = await fetch(`/api/applications/${id}/status`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify({ status }),
      })
      const data = await res.json()
      if (data.success) {
        setApps(prev => prev.map(a => a._id === id ? { ...a, status } : a))
      }
    } catch {}
    setUpdating(null)
  }

  useEffect(() => { fetchAll(); fetchScheduledInterviews() }, [])

  // Group by job
  const byJob = apps.reduce((acc, app) => {
    const jobId = app.job?._id || 'unknown'
    if (!acc[jobId]) acc[jobId] = { job: app.job, apps: [] }
    acc[jobId].apps.push(app)
    return acc
  }, {})

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.header}>
          <h1 className={styles.title}>Quản lý ứng viên</h1>
          <p className={styles.sub}>Xem và cập nhật trạng thái tất cả ứng viên đã nộp đơn</p>
        </div>

        {error && <div className={styles.errorBox}>⚠️ {error}</div>}

        {loading ? (
          <div className={styles.loading}>
            {[...Array(3)].map((_, i) => <div key={i} className={styles.skeleton} />)}
          </div>
        ) : apps.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>👤</div>
            <h3 className={styles.emptyTitle}>Chưa có ứng viên nào</h3>
            <p className={styles.emptyText}>Khi ứng viên nộp đơn, họ sẽ hiển thị ở đây.</p>
          </div>
        ) : (
          <div className={styles.content}>
            {/* Tổng quan */}
            <div className={styles.summary}>
              <StatBox label="Tổng ứng viên" value={apps.length} />
              <StatBox label="Chờ xem xét" value={apps.filter(a => a.status === 'applied').length} />
              <StatBox label="Đang phỏng vấn" value={apps.filter(a => a.status === 'interview').length} />
              <StatBox label="Đã chấp nhận" value={apps.filter(a => a.status === 'accepted').length} accent />
            </div>

            {/* Group theo tin */}
            {Object.values(byJob).map(({ job, apps: jobApps }) => (
              <div key={job?._id || 'unknown'} className={styles.jobGroup}>
                <div className={styles.jobGroupHeader}>
                  <h3 className={styles.jobGroupTitle}>{job?.title || 'Không rõ'}</h3>
                  <span className={styles.jobGroupCount}>{jobApps.length} ứng viên</span>
                </div>
                <div className={styles.appList}>
                  {jobApps.map(app => {
                    const st = STATUS_COLORS[app.status] || STATUS_COLORS.applied
                    return (
                      <div key={app._id} className={styles.appRowWrap}>
                      <div className={styles.appRow}>
                        <div className={styles.candidateAvatar}>
                          {(app.candidate?.name || 'U').charAt(0).toUpperCase()}
                        </div>
                        <div className={styles.appInfo}>
                          <div className={styles.candidateName}>{app.candidate?.name || '—'}</div>
                          <div className={styles.candidateEmail}>{app.candidate?.email || '—'}</div>
                          {app.coverLetter && (
                            <div className={styles.coverNote}>
                              💬 {app.coverLetter.slice(0, 80)}{app.coverLetter.length > 80 ? '...' : ''}
                            </div>
                          )}
                          {app.cvFile?.filename && (
                            <button
                              className={styles.viewCVBtn}
                              onClick={() => handleViewCVFile(app._id)}
                              disabled={viewingCVId === app._id}
                            >
                              📄 {viewingCVId === app._id ? 'Đang mở...' : `Xem file CV (${app.cvFile.originalName || 'PDF'})`}
                            </button>
                          )}
                        </div>
                        <div className={styles.appDate}>
                          {new Date(app.createdAt).toLocaleDateString('vi-VN')}
                        </div>
                        <div className={styles.appStatus}>
                          <select
                            className={styles.statusSelect}
                            style={{ background: st.bg, color: st.color, borderColor: st.color + '40' }}
                            value={app.status}
                            disabled={updating === app._id}
                            onChange={e => handleStatusChange(app._id, e.target.value)}
                          >
                            {STATUS_OPTIONS.map(o => (
                              <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                          </select>
                          <button
                            className={styles.scheduleBtn}
                            onClick={() => openScheduleForm(app._id)}
                          >
                            {scheduledIds.has(app._id) ? '📅 Đã đặt lịch PV' : '📅 Đặt lịch PV'}
                          </button>
                        </div>
                      </div>

                      {schedulingId === app._id && (
                        <div className={styles.interviewForm}>
                          <div className={styles.interviewFormRow}>
                            <label className={styles.interviewFormLabel}>
                              Thời gian
                              <input
                                type="datetime-local"
                                className={styles.interviewInput}
                                value={interviewForm.scheduledAt}
                                onChange={e => setInterviewForm(f => ({ ...f, scheduledAt: e.target.value }))}
                              />
                            </label>
                            <label className={styles.interviewFormLabel}>
                              Thời lượng (phút)
                              <input
                                type="number"
                                min={15}
                                step={15}
                                className={styles.interviewInput}
                                value={interviewForm.duration}
                                onChange={e => setInterviewForm(f => ({ ...f, duration: Number(e.target.value) }))}
                              />
                            </label>
                          </div>
                          <label className={styles.interviewFormLabel}>
                            Địa điểm / Link phỏng vấn
                            <input
                              className={styles.interviewInput}
                              placeholder="VD: Google Meet, Văn phòng công ty..."
                              value={interviewForm.location}
                              onChange={e => setInterviewForm(f => ({ ...f, location: e.target.value }))}
                            />
                          </label>
                          <label className={styles.interviewFormLabel}>
                            Ghi chú
                            <textarea
                              className={styles.interviewTextarea}
                              rows={2}
                              placeholder="Mang theo CV bản cứng, chuẩn bị portfolio..."
                              value={interviewForm.note}
                              onChange={e => setInterviewForm(f => ({ ...f, note: e.target.value }))}
                            />
                          </label>
                          <div className={styles.interviewFormActions}>
                            <button
                              className={styles.interviewSubmitBtn}
                              disabled={!interviewForm.scheduledAt || scheduleBusy}
                              onClick={() => handleScheduleSubmit(app._id)}
                            >
                              {scheduleBusy ? 'Đang gửi...' : 'Xác nhận đặt lịch'}
                            </button>
                            <button className={styles.interviewCancelBtn} onClick={() => setSchedulingId(null)}>
                              Hủy
                            </button>
                          </div>
                        </div>
                      )}
                      </div>
                    )
                  })}
                </div>
              </div>
            ))}
          </div>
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
