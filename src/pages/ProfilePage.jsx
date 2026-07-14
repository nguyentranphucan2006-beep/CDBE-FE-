import { useState, useEffect } from 'react'
import styles from './ProfilePage.module.css'

const ACTIVITY_ICONS = {
  new_application: '📄',
  application_status: '🔔',
  new_job_from_followed: '🏢',
  interview_scheduled: '📅',
  interview_confirmed: '✅',
  interview_cancelled: '❌',
}

export default function ProfilePage({ user, token, onLogout }) {
  const name = user.name || user.email || 'Người dùng'
  const initials = name.trim().split(/\s+/).map(w => w[0]).join('').toUpperCase().slice(0, 2)
  const createdAt = user.createdAt ? new Date(user.createdAt).toLocaleDateString('vi-VN', { year:'numeric', month:'long', day:'numeric' }) : 'Hôm nay'
  const isCandidate = user.role === 'candidate'
  const isEmployer = user.role === 'employer' || user.role === 'admin'

  const [stats, setStats] = useState(null)
  const [activity, setActivity] = useState([])
  const [loadingActivity, setLoadingActivity] = useState(true)

  useEffect(() => {
    async function loadStats() {
      try {
        if (isCandidate) {
          const [appsRes, savedRes] = await Promise.all([
            fetch('/api/applications/mine', { headers: { Authorization: `Bearer ${token}` } }),
            fetch('/api/saved-jobs/ids', { headers: { Authorization: `Bearer ${token}` } }),
          ])
          const appsData = await appsRes.json()
          const savedData = await savedRes.json()
          const apps = appsData.success ? appsData.data : []
          setStats({
            a: { label: 'Đã ứng tuyển', value: apps.length },
            b: { label: 'Đã lưu', value: savedData.success ? savedData.data.length : 0 },
            c: { label: 'Phỏng vấn', value: apps.filter(a => a.status === 'interview').length },
          })
        } else if (isEmployer) {
          const res = await fetch('/api/jobs/mine/stats', { headers: { Authorization: `Bearer ${token}` } })
          const data = await res.json()
          const s = data.success ? data.data.summary : { totalJobs: 0, totalApplications: 0, totalAccepted: 0 }
          setStats({
            a: { label: 'Tin đã đăng', value: s.totalJobs },
            b: { label: 'Ứng viên', value: s.totalApplications },
            c: { label: 'Đã tuyển', value: s.totalAccepted },
          })
        }
      } catch {
        setStats({ a: { label: '—', value: 0 }, b: { label: '—', value: 0 }, c: { label: '—', value: 0 } })
      }
    }
    loadStats()
  }, [token, isCandidate, isEmployer])

  useEffect(() => {
    fetch('/api/notifications/mine', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => { if (data.success) setActivity(data.data.slice(0, 5)) })
      .catch(() => {})
      .finally(() => setLoadingActivity(false))
  }, [token])

  function timeAgo(dateStr) {
    const mins = Math.floor((Date.now() - new Date(dateStr).getTime()) / 60000)
    if (mins < 1) return 'Vừa xong'
    if (mins < 60) return `${mins} phút trước`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours} giờ trước`
    return `${Math.floor(hours / 24)} ngày trước`
  }

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        {/* Left: profile card */}
        <div className={styles.left}>
          <div className={styles.profileCard}>
            <div className={styles.coverBg} />
            <div className={styles.avatarWrap}>
              <div className={styles.avatar}>{initials}</div>
            </div>
            <div className={styles.profileInfo}>
              <h2 className={styles.profileName}>{name}</h2>
              <div className={styles.profileEmail}>{user.email}</div>
              <div className={styles.roleBadge}>{user.role || 'user'}</div>
            </div>
            {stats && (
              <div className={styles.profileStats}>
                <div className={styles.statItem}>
                  <div className={styles.statNum}>{stats.a.value}</div>
                  <div className={styles.statLabel}>{stats.a.label}</div>
                </div>
                <div className={styles.statDivider} />
                <div className={styles.statItem}>
                  <div className={styles.statNum}>{stats.b.value}</div>
                  <div className={styles.statLabel}>{stats.b.label}</div>
                </div>
                <div className={styles.statDivider} />
                <div className={styles.statItem}>
                  <div className={styles.statNum}>{stats.c.value}</div>
                  <div className={styles.statLabel}>{stats.c.label}</div>
                </div>
              </div>
            )}
            <button className={styles.logoutBtn} onClick={onLogout}>
              <svg viewBox="0 0 16 16" fill="none" width="14" height="14">
                <path d="M6 2H3a1 1 0 00-1 1v10a1 1 0 001 1h3M10 11l3-3-3-3M13 8H6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" strokeLinejoin="round"/>
              </svg>
              Đăng xuất
            </button>
          </div>
        </div>

        {/* Right: details */}
        <div className={styles.right}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Thông tin tài khoản</h3>
            <div className={styles.infoGrid}>
              <InfoRow icon="👤" label="Họ và tên" value={user.name || '—'} />
              <InfoRow icon="📧" label="Địa chỉ email" value={user.email} />
              <InfoRow icon="🛡" label="Vai trò" value={user.role || 'user'} badge />
              {user.role === 'employer' && <InfoRow icon="🏢" label="Công ty" value={user.company || '—'} />}
              <InfoRow icon="📅" label="Ngày tham gia" value={createdAt} />
              <InfoRow icon="🔑" label="User ID" value={user.id || user._id} mono />
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Bảo mật</h3>
            <div className={styles.tokenBox}>
              <div className={styles.tokenLabel}>
                <span>🔐</span>
                <span>JWT Access Token</span>
                <span className={styles.tokenBadge}>Hợp lệ · 7 ngày</span>
              </div>
              <div className={styles.tokenValue}>{token}</div>
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Hoạt động gần đây</h3>
            {loadingActivity ? (
              <div className={styles.emptyActivity}><p>Đang tải...</p></div>
            ) : activity.length === 0 ? (
              <div className={styles.emptyActivity}>
                <span className={styles.emptyActivityIcon}>📂</span>
                <p>Bạn chưa có hoạt động nào. Hãy bắt đầu tìm kiếm việc làm!</p>
              </div>
            ) : (
              <div className={styles.activityList}>
                {activity.map(n => (
                  <div key={n._id} className={styles.activityItem}>
                    <span className={styles.activityIcon}>{ACTIVITY_ICONS[n.type] || '🔔'}</span>
                    <div className={styles.activityBody}>
                      <div className={styles.activityMsg}>{n.message}</div>
                      <div className={styles.activityTime}>{timeAgo(n.createdAt)}</div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

function InfoRow({ icon, label, value, mono, badge }) {
  return (
    <div className={styles.infoRow}>
      <div className={styles.infoLabel}><span>{icon}</span>{label}</div>
      {badge
        ? <span className={styles.infoBadge}>{value}</span>
        : <div className={`${styles.infoValue} ${mono ? styles.infoMono : ''}`}>{value}</div>
      }
    </div>
  )
}
