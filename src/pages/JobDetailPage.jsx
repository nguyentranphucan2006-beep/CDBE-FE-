import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import styles from './JobDetailPage.module.css'

const MOCK_DETAIL = {
  _id:'1', title:'Senior Frontend Developer', company:'FPT Software',
  location:'Hà Nội', jobType:'Toàn thời gian', category:'Công nghệ thông tin',
  salaryMin:25000000, salaryMax:45000000, salaryUnit:'VND',
  experience:'2-5 năm',
  description:`Chúng tôi đang tìm kiếm Senior Frontend Developer tài năng để gia nhập đội ngũ phát triển sản phẩm.

Bạn sẽ chịu trách nhiệm xây dựng và duy trì các ứng dụng web hiệu suất cao, làm việc chặt chẽ với đội ngũ design và backend để tạo ra trải nghiệm người dùng xuất sắc.`,
  requirements:`- Tối thiểu 3 năm kinh nghiệm với React/Vue/Angular
- Thành thạo TypeScript, HTML5, CSS3
- Kinh nghiệm với REST API và GraphQL
- Hiểu biết về CI/CD và Git workflow
- Kỹ năng giao tiếp tốt, tinh thần làm việc nhóm`,
  skills:['React','TypeScript','Node.js','Git','GraphQL'],
  deadline:'2025-08-31',
  views:142, applicants:23,
  createdAt: new Date(Date.now()-86400000).toISOString(),
  postedBy:{ name:'HR Team', email:'hr@fpt.com', companyName:'FPT Software' },
}

function fmtSalary(job) {
  if (job.salaryNegotiable || (!job.salaryMin && !job.salaryMax)) return 'Thỏa thuận'
  const fmt = n => job.salaryUnit === 'USD' ? `$${(n/1000000).toFixed(0)}k` : `${(n/1000000).toFixed(0)} triệu VNĐ`
  if (job.salaryMin && job.salaryMax) return `${fmt(job.salaryMin)} – ${fmt(job.salaryMax)}`
  if (job.salaryMax) return `Đến ${fmt(job.salaryMax)}`
  return `Từ ${fmt(job.salaryMin)}`
}

export default function JobDetailPage({ jobId, user, token, onBack, onGoAuth, onLogout, onPostJob }) {
  const [job, setJob] = useState(null)
  const [loading, setLoading] = useState(true)
  const [applied, setApplied] = useState(false)

  useEffect(() => {
    async function load() {
      setLoading(true)
      try {
        const res = await fetch(`/api/jobs/${jobId}`)
        const data = await res.json()
        if (data.success) setJob(data.data)
        else setJob(MOCK_DETAIL)
      } catch { setJob(MOCK_DETAIL) }
      setLoading(false)
    }
    load()
  }, [jobId])

  if (loading) return (
    <div className={styles.page}>
      <Navbar user={user} onLogout={onLogout} onGoAuth={onGoAuth} onPostJob={onPostJob} onHome={onBack} />
      <div className={styles.loading}>
        <div className={styles.loadingCard} />
        <div className={styles.loadingBody} />
      </div>
    </div>
  )

  if (!job) return null

  const deadline = job.deadline ? new Date(job.deadline).toLocaleDateString('vi-VN') : null

  return (
    <div className={styles.page}>
      <Navbar user={user} onLogout={onLogout} onGoAuth={onGoAuth} onPostJob={onPostJob} onHome={onBack} />

      <div className={styles.inner}>
        <button className={styles.backBtn} onClick={onBack}>← Quay lại danh sách</button>

        <div className={styles.layout}>
          {/* MAIN */}
          <div className={styles.main}>
            {/* Header card */}
            <div className={styles.headerCard}>
              <div className={styles.companyRow}>
                <div className={styles.logo}>
                  {job.companyLogo
                    ? <img src={job.companyLogo} alt={job.company} />
                    : <span>{(job.company||'?').slice(0,2).toUpperCase()}</span>}
                </div>
                <div>
                  <div className={styles.companyName}>{job.company}</div>
                  <div className={styles.postedInfo}>📍 {job.location} · {new Date(job.createdAt).toLocaleDateString('vi-VN')}</div>
                </div>
              </div>
              <h1 className={styles.jobTitle}>{job.title}</h1>
              <div className={styles.tagRow}>
                <span className={styles.tagBlue}>{job.jobType}</span>
                <span className={styles.tagGray}>{job.category}</span>
                <span className={styles.tagGray}>{job.experience}</span>
              </div>
            </div>

            {/* Description */}
            <div className={styles.section}>
              <h2 className={styles.secTitle}>Mô tả công việc</h2>
              <div className={styles.textBody}>
                {job.description.split('\n').map((p, i) => p.trim() ? <p key={i}>{p}</p> : <br key={i} />)}
              </div>
            </div>

            {/* Requirements */}
            {job.requirements && (
              <div className={styles.section}>
                <h2 className={styles.secTitle}>Yêu cầu ứng viên</h2>
                <div className={styles.textBody}>
                  {job.requirements.split('\n').map((line, i) => {
                    const t = line.trim()
                    if (!t) return null
                    if (t.startsWith('-')) return <div key={i} className={styles.reqLine}>✓ {t.slice(1).trim()}</div>
                    return <p key={i}>{t}</p>
                  })}
                </div>
              </div>
            )}

            {/* Skills */}
            {job.skills?.length > 0 && (
              <div className={styles.section}>
                <h2 className={styles.secTitle}>Kỹ năng yêu cầu</h2>
                <div className={styles.skillsRow}>
                  {job.skills.map(s => <span key={s} className={styles.skillTag}>{s}</span>)}
                </div>
              </div>
            )}
          </div>

          {/* SIDEBAR */}
          <div className={styles.sidebar}>
            {/* Salary + Apply */}
            <div className={styles.sideCard}>
              <div className={styles.salaryLabel}>Mức lương</div>
              <div className={styles.salaryValue}>{fmtSalary(job)}</div>

              {user ? (
                applied ? (
                  <div className={styles.appliedMsg}>✅ Đã ứng tuyển thành công!</div>
                ) : (
                  <button className={styles.applyBtn} onClick={() => setApplied(true)}>
                    Ứng tuyển ngay
                  </button>
                )
              ) : (
                <div>
                  <button className={styles.applyBtn} onClick={onGoAuth}>Đăng nhập để ứng tuyển</button>
                  <p className={styles.loginNote}>Bạn cần đăng nhập để ứng tuyển vị trí này</p>
                </div>
              )}
            </div>

            {/* Info */}
            <div className={styles.sideCard}>
              <h3 className={styles.sideTitle}>Thông tin tuyển dụng</h3>
              <div className={styles.infoRows}>
                <div className={styles.infoRow}><span className={styles.infoLabel}>Hình thức</span><span className={styles.infoVal}>{job.jobType}</span></div>
                <div className={styles.infoRow}><span className={styles.infoLabel}>Kinh nghiệm</span><span className={styles.infoVal}>{job.experience}</span></div>
                <div className={styles.infoRow}><span className={styles.infoLabel}>Địa điểm</span><span className={styles.infoVal}>{job.location}</span></div>
                {deadline && <div className={styles.infoRow}><span className={styles.infoLabel}>Hạn nộp hồ sơ</span><span className={styles.infoVal} style={{color:'var(--warn)'}}>{deadline}</span></div>}
                <div className={styles.infoRow}><span className={styles.infoLabel}>Lượt xem</span><span className={styles.infoVal}>{job.views}</span></div>
                <div className={styles.infoRow}><span className={styles.infoLabel}>Ứng tuyển</span><span className={styles.infoVal}>{job.applicants} người</span></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <footer className={styles.footer}>
        <span>© {new Date().getFullYear()} <b>Top</b><span style={{color:'var(--accent)'}}>Job</span>.vn</span>
      </footer>
    </div>
  )
}
