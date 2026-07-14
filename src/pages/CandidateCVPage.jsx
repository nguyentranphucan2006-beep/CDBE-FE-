import { useState, useEffect } from 'react'
import styles from './CVBuilderPage.module.css'

export default function CandidateCVPage({ token, candidateId, candidateName, onBack }) {
  const [cv, setCV] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  useEffect(() => {
    setLoading(true); setError('')
    fetch(`/api/cv/candidate/${candidateId}`, { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => {
        if (data.success) setCV(data.data)
        else setError(data.message || 'Không tìm thấy CV.')
      })
      .catch(() => setError('Không kết nối được máy chủ.'))
      .finally(() => setLoading(false))
  }, [candidateId, token])

  return (
    <div className={styles.page}>
      <div id="cv-view-topbar" className={styles.topBar}>
        <div>
          <h1 className={styles.title}>CV của {candidateName || 'ứng viên'}</h1>
          <p className={styles.sub}>Xem hồ sơ chi tiết ứng viên đã đính kèm khi ứng tuyển</p>
        </div>
        <div className={styles.topBarActions}>
          <button className={styles.saveBtn} onClick={onBack}>← Quay lại</button>
          {cv && <button className={styles.exportBtn} onClick={() => window.print()}>🖨 Xuất PDF</button>}
        </div>
      </div>

      {loading ? (
        <div className={styles.loadingBox}>Đang tải CV...</div>
      ) : error ? (
        <div className={styles.loadingBox}>⚠️ {error}</div>
      ) : (
        <div className={styles.previewCol} style={{ maxWidth: 700, margin: '0 auto' }}>
          <div id="cv-print-area" className={styles.cvPaper}>
            <div className={styles.cvHeader}>
              <h1 className={styles.cvName}>{cv.fullName || 'Họ và tên'}</h1>
              {cv.title && <div className={styles.cvJobTitle}>{cv.title}</div>}
              <div className={styles.cvContact}>
                {cv.email && <span>✉ {cv.email}</span>}
                {cv.phone && <span>📞 {cv.phone}</span>}
                {cv.address && <span>📍 {cv.address}</span>}
              </div>
            </div>

            {cv.summary && (
              <div className={styles.cvSection}>
                <h2 className={styles.cvSectionTitle}>Giới thiệu bản thân</h2>
                <p className={styles.cvText}>{cv.summary}</p>
              </div>
            )}

            {cv.experience?.length > 0 && (
              <div className={styles.cvSection}>
                <h2 className={styles.cvSectionTitle}>Kinh nghiệm làm việc</h2>
                {cv.experience.map((item, i) => (
                  <div key={i} className={styles.cvEntry}>
                    <div className={styles.cvEntryTop}>
                      <strong>{item.position || 'Vị trí'}</strong>
                      <span className={styles.cvEntryDuration}>{item.duration}</span>
                    </div>
                    <div className={styles.cvEntrySub}>{item.company}</div>
                    {item.description && <p className={styles.cvText}>{item.description}</p>}
                  </div>
                ))}
              </div>
            )}

            {cv.education?.length > 0 && (
              <div className={styles.cvSection}>
                <h2 className={styles.cvSectionTitle}>Học vấn</h2>
                {cv.education.map((item, i) => (
                  <div key={i} className={styles.cvEntry}>
                    <div className={styles.cvEntryTop}>
                      <strong>{item.school || 'Trường học'}</strong>
                      <span className={styles.cvEntryDuration}>{item.year}</span>
                    </div>
                    {item.degree && <div className={styles.cvEntrySub}>{item.degree}</div>}
                  </div>
                ))}
              </div>
            )}

            {cv.skills?.length > 0 && (
              <div className={styles.cvSection}>
                <h2 className={styles.cvSectionTitle}>Kỹ năng</h2>
                <div className={styles.cvSkillList}>
                  {cv.skills.map(s => <span key={s} className={styles.cvSkillPill}>{s}</span>)}
                </div>
              </div>
            )}

            {cv.projects?.length > 0 && (
              <div className={styles.cvSection}>
                <h2 className={styles.cvSectionTitle}>Dự án đã tham gia</h2>
                {cv.projects.map((item, i) => (
                  <div key={i} className={styles.cvEntry}>
                    <strong>{item.name || 'Dự án'}</strong>
                    {item.description && <p className={styles.cvText}>{item.description}</p>}
                  </div>
                ))}
              </div>
            )}

            {cv.certificates?.length > 0 && (
              <div className={styles.cvSection}>
                <h2 className={styles.cvSectionTitle}>Chứng chỉ</h2>
                {cv.certificates.map((item, i) => (
                  <div key={i} className={styles.cvEntryInline}>
                    <span>{item.name}</span>
                    <span className={styles.cvEntryDuration}>{item.year}</span>
                  </div>
                ))}
              </div>
            )}

            {cv.references?.length > 0 && (
              <div className={styles.cvSection}>
                <h2 className={styles.cvSectionTitle}>Người tham khảo</h2>
                {cv.references.map((item, i) => (
                  <div key={i} className={styles.cvEntryInline}>
                    <span>{item.name}</span>
                    <span className={styles.cvEntryDuration}>{item.contact}</span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
