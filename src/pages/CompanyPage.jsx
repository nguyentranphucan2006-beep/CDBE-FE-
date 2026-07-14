import { useState, useEffect } from 'react'
import styles from './CompanyPage.module.css'

export default function CompanyPage({ employerId, user, token, onRequireLogin, onBack, onSelectJob }) {
  const [employer, setEmployer] = useState(null)
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [following, setFollowing] = useState(false)
  const [followBusy, setFollowBusy] = useState(false)

  const isCandidate = user?.role === 'candidate'

  useEffect(() => {
    setLoading(true); setError('')
    fetch(`/api/jobs/company/${employerId}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) { setEmployer(data.data.employer); setJobs(data.data.jobs) }
        else setError(data.message || 'Không tìm thấy công ty.')
      })
      .catch(() => setError('Không kết nối được máy chủ.'))
      .finally(() => setLoading(false))
  }, [employerId])

  useEffect(() => {
    if (!isCandidate || !token) { setFollowing(false); return }
    let cancelled = false
    fetch('/api/follows/ids', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => { if (!cancelled && data.success) setFollowing(data.data.includes(employerId)) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [employerId, isCandidate, token])

  async function handleToggleFollow() {
    if (!user) { onRequireLogin?.(); return }
    if (!isCandidate) return
    setFollowBusy(true)
    try {
      if (following) {
        const res = await fetch(`/api/follows/${employerId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (data.success) setFollowing(false)
      } else {
        const res = await fetch('/api/follows', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ employerId }),
        })
        const data = await res.json()
        if (data.success) setFollowing(true)
      }
    } catch {}
    setFollowBusy(false)
  }

  if (loading) {
    return (
      <div className={styles.page}>
        <div className={styles.inner}>
          <div className={styles.skeleton} />
        </div>
      </div>
    )
  }

  if (error || !employer) {
    return (
      <div className={styles.page}>
        <div className={styles.inner}>
          <button className={styles.backBtn} onClick={onBack}>← Quay lại việc làm</button>
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>🏢</div>
            <h3 className={styles.emptyTitle}>{error || 'Không tìm thấy công ty'}</h3>
          </div>
        </div>
      </div>
    )
  }

  const displayName = employer.company || employer.name

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <button className={styles.backBtn} onClick={onBack}>← Quay lại việc làm</button>

        <div className={styles.header}>
          <div className={styles.logo}>{displayName.charAt(0).toUpperCase()}</div>
          <div className={styles.headerInfo}>
            <h1 className={styles.name}>{displayName}</h1>
            {employer.company && employer.name && (
              <div className={styles.contact}>Người đại diện: {employer.name}</div>
            )}
            <div className={styles.stats}>{jobs.length} tin đang tuyển</div>
          </div>
          {!(user?.role === 'employer' || user?.role === 'admin') && (
            <button
              className={following ? styles.followingBtn : styles.followBtn}
              onClick={handleToggleFollow}
              disabled={followBusy}
            >
              {following ? '✓ Đang theo dõi' : followBusy ? 'Đang xử lý...' : '+ Theo dõi công ty'}
            </button>
          )}
        </div>

        <h2 className={styles.sectionTitle}>Việc làm đang tuyển</h2>

        {jobs.length === 0 ? (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>📭</div>
            <h3 className={styles.emptyTitle}>Công ty chưa có tin tuyển dụng nào</h3>
          </div>
        ) : (
          <div className={styles.jobList}>
            {jobs.map(job => (
              <button key={job._id} className={styles.jobCard} onClick={() => onSelectJob?.(job)}>
                <div className={styles.jobTitle}>{job.title}</div>
                <div className={styles.jobMeta}>
                  <span>📍 {job.location}</span>
                  <span>💰 {job.salary}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
