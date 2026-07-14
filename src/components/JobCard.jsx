import { TYPE_LABELS, LEVEL_LABELS, TYPE_COLORS, LEVEL_COLORS, CAT_ICONS } from '../constants/jobMeta'
import styles from './JobCard.module.css'

export default function JobCard({ job, onClick, onApplyClick }) {
  const typeColor = TYPE_COLORS[job.type] || '#2563EB'
  const levelColor = LEVEL_COLORS[job.level] || '#2563EB'
  const catIcon = CAT_ICONS[job.category] || '🏢'
  const daysAgo = job.createdAt
    ? Math.floor((Date.now() - new Date(job.createdAt)) / 86400000)
    : 0

  return (
    <div className={`card h-100 ${styles.card}`} onClick={onClick} role="button">
      <div className="card-body d-flex flex-column">
        <div className="d-flex align-items-start gap-2 mb-2">
          <div className={styles.logo}>{catIcon}</div>
          <div className="flex-grow-1 min-w-0">
            <h3 className={`card-title mb-0 ${styles.title}`}>{job.title}</h3>
            <div className={styles.company}>{job.company}</div>
          </div>
        </div>

        <div className={`mb-2 ${styles.salary}`}>{job.salary}</div>

        <div className={`d-flex flex-column gap-1 mb-3 ${styles.metaList}`}>
          <span className={styles.metaItem}>📍 {job.location}</span>
          <span className={styles.metaItem}>🕒 {daysAgo === 0 ? 'Đăng hôm nay' : `${daysAgo} ngày trước`}</span>
        </div>

        <div className="d-flex flex-wrap gap-1 mb-3">
          <span
            className={`badge rounded-pill ${styles.badge}`}
            style={{ background: typeColor + '15', color: typeColor, border: `1px solid ${typeColor}30` }}
          >
            {TYPE_LABELS[job.type] || job.type}
          </span>
          <span
            className={`badge rounded-pill ${styles.badge}`}
            style={{ background: levelColor + '15', color: levelColor, border: `1px solid ${levelColor}30` }}
          >
            {LEVEL_LABELS[job.level] || job.level}
          </span>
        </div>

        <button
          type="button"
          className={`btn btn-primary btn-sm mt-auto ${styles.applyBtn}`}
          onClick={(e) => { e.stopPropagation(); (onApplyClick || onClick)?.() }}
        >
          Ứng tuyển ngay
        </button>
      </div>
    </div>
  )
}
