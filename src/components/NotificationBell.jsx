import { useState, useEffect, useRef } from 'react'
import styles from './NotificationBell.module.css'

const TYPE_ICONS = {
  new_application: '📄',
  application_status: '🔔',
  new_job_from_followed: '🏢',
  interview_scheduled: '📅',
  interview_confirmed: '✅',
  interview_cancelled: '❌',
}

export default function NotificationBell({ token }) {
  const [open, setOpen] = useState(false)
  const [notifications, setNotifications] = useState([])
  const [unreadCount, setUnreadCount] = useState(0)
  const [loaded, setLoaded] = useState(false)
  const wrapRef = useRef(null)

  async function fetchUnreadCount() {
    try {
      const res = await fetch('/api/notifications/unread-count', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setUnreadCount(data.count)
    } catch {}
  }

  async function fetchNotifications() {
    try {
      const res = await fetch('/api/notifications/mine', {
        headers: { Authorization: `Bearer ${token}` },
      })
      const data = await res.json()
      if (data.success) setNotifications(data.data)
    } catch {}
    setLoaded(true)
  }

  useEffect(() => {
    if (!token) return
    fetchUnreadCount()
    const interval = setInterval(fetchUnreadCount, 30000)
    return () => clearInterval(interval)
  }, [token])

  useEffect(() => {
    function handleClickOutside(e) {
      if (wrapRef.current && !wrapRef.current.contains(e.target)) setOpen(false)
    }
    document.addEventListener('mousedown', handleClickOutside)
    return () => document.removeEventListener('mousedown', handleClickOutside)
  }, [])

  function toggleOpen() {
    const next = !open
    setOpen(next)
    if (next && !loaded) fetchNotifications()
  }

  async function handleMarkOne(n) {
    if (n.read) return
    setNotifications(prev => prev.map(x => x._id === n._id ? { ...x, read: true } : x))
    setUnreadCount(c => Math.max(0, c - 1))
    try {
      await fetch(`/api/notifications/${n._id}/read`, {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      })
    } catch {}
  }

  async function handleMarkAll() {
    setNotifications(prev => prev.map(x => ({ ...x, read: true })))
    setUnreadCount(0)
    try {
      await fetch('/api/notifications/read-all', {
        method: 'PUT',
        headers: { Authorization: `Bearer ${token}` },
      })
    } catch {}
  }

  function timeAgo(dateStr) {
    const diffMs = Date.now() - new Date(dateStr).getTime()
    const mins = Math.floor(diffMs / 60000)
    if (mins < 1) return 'Vừa xong'
    if (mins < 60) return `${mins} phút trước`
    const hours = Math.floor(mins / 60)
    if (hours < 24) return `${hours} giờ trước`
    return `${Math.floor(hours / 24)} ngày trước`
  }

  return (
    <div className={styles.wrap} ref={wrapRef}>
      <button className={styles.bellBtn} onClick={toggleOpen} aria-label="Thông báo">
        🔔
        {unreadCount > 0 && <span className={styles.badge}>{unreadCount > 9 ? '9+' : unreadCount}</span>}
      </button>

      {open && (
        <div className={styles.dropdown}>
          <div className={styles.dropdownHeader}>
            <span>Thông báo</span>
            {unreadCount > 0 && (
              <button className={styles.markAllBtn} onClick={handleMarkAll}>Đánh dấu đã đọc tất cả</button>
            )}
          </div>

          <div className={styles.list}>
            {!loaded ? (
              <div className={styles.empty}>Đang tải...</div>
            ) : notifications.length === 0 ? (
              <div className={styles.empty}>Chưa có thông báo nào.</div>
            ) : (
              notifications.map(n => (
                <button
                  key={n._id}
                  className={`${styles.item} ${!n.read ? styles.itemUnread : ''}`}
                  onClick={() => handleMarkOne(n)}
                >
                  <span className={styles.itemIcon}>{TYPE_ICONS[n.type] || '🔔'}</span>
                  <span className={styles.itemBody}>
                    <span className={styles.itemMsg}>{n.message}</span>
                    <span className={styles.itemTime}>{timeAgo(n.createdAt)}</span>
                  </span>
                  {!n.read && <span className={styles.itemDot} />}
                </button>
              ))
            )}
          </div>
        </div>
      )}
    </div>
  )
}
