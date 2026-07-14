import { useState, useEffect } from 'react'
import styles from './JobsPage.module.css'
import HeaderSearch from '../components/HeaderSearch'
import FilterSidebar from '../components/FilterSidebar'
import JobCard from '../components/JobCard'
import JobDetailModal from '../components/JobDetailModal'
import { TYPE_LABELS, LEVEL_LABELS, TYPE_COLORS, LEVEL_COLORS, CAT_ICONS, SORT_OPTIONS } from '../constants/jobMeta'

export default function JobsPage({ token, user, onRequireLogin, onViewCompany, onViewCV, preselectedJob }) {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [seeding, setSeeding] = useState(false)
  const [search, setSearch] = useState('')
  const [filterType, setFilterType] = useState('')
  const [filterLevel, setFilterLevel] = useState('')
  const [filterLocation, setFilterLocation] = useState('')
  const [filterCategory, setFilterCategory] = useState('')
  const [filterSalary, setFilterSalary] = useState('')
  const [sortBy, setSortBy] = useState('newest')
  const [selected, setSelected] = useState(preselectedJob || null)
  const [error, setError] = useState('')
  const [siteStats, setSiteStats] = useState({ total: 0, today: 0 })

  useEffect(() => {
    fetch('/api/jobs')
      .then(res => res.json())
      .then(data => {
        if (!data.success) return
        const today = data.data.filter(j => new Date(j.createdAt).toDateString() === new Date().toDateString()).length
        setSiteStats({ total: data.data.length, today })
      })
      .catch(() => {})
  }, [])

  // Nếu người dùng vừa chọn 1 tin từ trang công ty, tự động mở chi tiết tin đó
  useEffect(() => { if (preselectedJob) setSelected(preselectedJob) }, [preselectedJob])

  async function fetchJobs() {
    setLoading(true); setError('')
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (filterType) params.set('type', filterType)
      if (filterLevel) params.set('level', filterLevel)
      if (filterLocation) params.set('location', filterLocation)
      if (filterCategory) params.set('category', filterCategory)
      if (filterSalary) params.set('minSalary', filterSalary)
      if (sortBy) params.set('sort', sortBy)
      const res = await fetch(`/api/jobs?${params}`)
      const data = await res.json()
      if (data.success) setJobs(data.data)
      else setError('Không tải được danh sách việc làm.')
    } catch { setError('Không kết nối được máy chủ.') }
    setLoading(false)
  }

  async function handleSeed() {
    setSeeding(true)
    try {
      const res = await fetch('/api/jobs/seed', { method: 'POST' })
      const data = await res.json()
      if (data.success) fetchJobs()
    } catch {}
    setSeeding(false)
  }

  useEffect(() => { fetchJobs() }, [search, filterType, filterLevel, filterLocation, filterCategory, filterSalary, sortBy])

  const jobsToday = siteStats.today
  const todayLabel = new Date().toLocaleDateString('vi-VN')
  const hasActiveFilter = filterType || filterLevel || filterLocation || filterCategory || filterSalary

  return (
    <div className={styles.page}>
      <HeaderSearch
        search={search} setSearch={setSearch}
        filterLocation={filterLocation} setFilterLocation={setFilterLocation}
        onSearch={fetchJobs}
        totalJobs={siteStats.total} jobsToday={jobsToday} todayLabel={todayLabel}
      />

      <div className="container py-4">
        <div className="row g-4">
          {/* Sidebar lọc — Bootstrap col-lg-3 */}
          <div className="col-lg-3">
            <FilterSidebar
              filterCategory={filterCategory} setFilterCategory={setFilterCategory}
              filterSalary={filterSalary} setFilterSalary={setFilterSalary}
              filterType={filterType} setFilterType={setFilterType}
              filterLevel={filterLevel} setFilterLevel={setFilterLevel}
              filterLocation={filterLocation} setFilterLocation={setFilterLocation}
            />
          </div>

          {/* Danh sách việc làm — Bootstrap col-lg-9, lưới thẻ col-lg-4 */}
          <div className="col-lg-9">
            {error && <div className="alert alert-danger py-2 small">⚠️ {error}</div>}

            <div className="d-flex align-items-center justify-content-between mb-3 flex-wrap gap-2">
              <span className="text-muted small">
                {loading ? 'Đang tải...' : `${jobs.length} việc làm phù hợp`}
                {hasActiveFilter && !loading && ' (đã lọc)'}
              </span>
              <div className="d-flex align-items-center gap-2 ms-auto">
                {jobs.length === 0 && !loading && (
                  <button className="btn btn-sm btn-outline-secondary" onClick={handleSeed} disabled={seeding}>
                    {seeding ? 'Đang tạo...' : '+ Tạo dữ liệu mẫu'}
                  </button>
                )}
                <span className="text-muted small">Sắp xếp theo</span>
                <select className="form-select form-select-sm w-auto" value={sortBy} onChange={e => setSortBy(e.target.value)}>
                  {SORT_OPTIONS.map(opt => (
                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {loading ? (
              <div className="row g-3">
                {[...Array(6)].map((_, i) => (
                  <div className="col-lg-4 col-md-6" key={i}>
                    <div className={`card h-100 placeholder-glow ${styles.skeletonCard}`}>
                      <div className="card-body">
                        <span className="placeholder col-6 mb-2 d-block"></span>
                        <span className="placeholder col-8 mb-3 d-block"></span>
                        <span className="placeholder col-12" style={{ height: 32 }}></span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : jobs.length === 0 ? (
              <div className="text-center py-5">
                <div className="fs-1 mb-2">🔍</div>
                <h3 className="fs-6 fw-bold text-dark-emphasis">Không tìm thấy kết quả</h3>
                <p className="text-muted small">Thử thay đổi từ khóa hoặc xóa bộ lọc để xem thêm việc làm.</p>
              </div>
            ) : (
              <div className="row g-3">
                {jobs.map(job => (
                  <div className="col-lg-4 col-md-6" key={job._id}>
                    <JobCard job={job} onClick={() => setSelected(job)} />
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Modal chi tiết việc làm */}
      {selected && (
        <JobDetailModal onClose={() => setSelected(null)}>
          <JobDetail
            job={selected} onClose={() => setSelected(null)}
            token={token} user={user}
            onRequireLogin={onRequireLogin} onViewCompany={onViewCompany} onViewCV={onViewCV}
          />
        </JobDetailModal>
      )}
    </div>
  )
}

function JobDetail({ job, onClose, token, user, onRequireLogin, onViewCompany, onViewCV }) {
  const typeColor = TYPE_COLORS[job.type] || '#2563EB'
  const levelColor = LEVEL_COLORS[job.level] || '#2563EB'
  const catIcon = CAT_ICONS[job.category] || '🏢'
  const deadline = job.deadline ? new Date(job.deadline).toLocaleDateString('vi-VN') : null

  const [showForm, setShowForm] = useState(false)
  const [coverLetter, setCoverLetter] = useState('')
  const [cvFile, setCvFile] = useState(null)
  const [cvFileError, setCvFileError] = useState('')
  const [applying, setApplying] = useState(false)
  const [applyError, setApplyError] = useState('')
  const [applied, setApplied] = useState(false)
  const [saved, setSaved] = useState(false)
  const [savingJob, setSavingJob] = useState(false)
  const [following, setFollowing] = useState(false)
  const [followBusy, setFollowBusy] = useState(false)

  const isCandidate = user?.role === 'candidate'
  const isEmployer  = user?.role === 'employer' || user?.role === 'admin'

  function handleCvFileChange(e) {
    const file = e.target.files?.[0]
    setCvFileError('')
    if (!file) { setCvFile(null); return }
    if (file.type !== 'application/pdf') {
      setCvFileError('Chỉ chấp nhận file PDF.')
      setCvFile(null)
      e.target.value = ''
      return
    }
    if (file.size > 5 * 1024 * 1024) {
      setCvFileError('File tối đa 5MB.')
      setCvFile(null)
      e.target.value = ''
      return
    }
    setCvFile(file)
  }

  // Kiểm tra tin này đã được lưu chưa (chỉ áp dụng cho ứng viên đã đăng nhập)
  useEffect(() => {
    if (!isCandidate || !token) { setSaved(false); return }
    let cancelled = false
    fetch('/api/saved-jobs/ids', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => { if (!cancelled && data.success) setSaved(data.data.includes(job._id)) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [job._id, isCandidate, token])

  // Kiểm tra công ty đăng tin này đã được theo dõi chưa
  useEffect(() => {
    if (!isCandidate || !token || !job.postedBy) { setFollowing(false); return }
    let cancelled = false
    fetch('/api/follows/ids', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => { if (!cancelled && data.success) setFollowing(data.data.includes(job.postedBy)) })
      .catch(() => {})
    return () => { cancelled = true }
  }, [job.postedBy, isCandidate, token])

  async function handleToggleSave() {
    if (!isCandidate) return
    setSavingJob(true)
    try {
      if (saved) {
        const res = await fetch(`/api/saved-jobs/${job._id}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (data.success) setSaved(false)
      } else {
        const res = await fetch('/api/saved-jobs', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ jobId: job._id }),
        })
        const data = await res.json()
        if (data.success) setSaved(true)
      }
    } catch {}
    setSavingJob(false)
  }

  async function handleToggleFollow() {
    if (!isCandidate || !job.postedBy) return
    setFollowBusy(true)
    try {
      if (following) {
        const res = await fetch(`/api/follows/${job.postedBy}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${token}` },
        })
        const data = await res.json()
        if (data.success) setFollowing(false)
      } else {
        const res = await fetch('/api/follows', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
          body: JSON.stringify({ employerId: job.postedBy }),
        })
        const data = await res.json()
        if (data.success) setFollowing(true)
      }
    } catch {}
    setFollowBusy(false)
  }

  async function handleApply() {
    setApplying(true); setApplyError('')
    try {
      const formData = new FormData()
      formData.append('jobId', job._id)
      formData.append('coverLetter', coverLetter)
      if (cvFile) formData.append('cvFile', cvFile)

      const res = await fetch('/api/applications', {
        method: 'POST',
        headers: { Authorization: `Bearer ${token}` }, // KHÔNG set Content-Type — trình duyệt tự thêm boundary cho multipart
        body: formData,
      })
      const data = await res.json()
      if (data.success) {
        setApplied(true)
        setShowForm(false)
      } else {
        setApplyError(data.message || 'Ứng tuyển thất bại.')
      }
    } catch {
      setApplyError('Không kết nối được máy chủ.')
    }
    setApplying(false)
  }

  return (
    <div className={styles.detail}>
      <div className={styles.detailHeader}>
        <button className={styles.closeBtn} onClick={onClose}>✕</button>
      </div>
      <div className={styles.detailLogo}>{catIcon}</div>
      <h2 className={styles.detailTitle}>{job.title}</h2>
      <div className={styles.detailCompany}>
        {job.company}
        {job.postedBy && onViewCompany && (
          <button
            type="button"
            className={styles.viewCompanyLink}
            onClick={() => onViewCompany(job.postedBy)}
          >
            Xem trang công ty →
          </button>
        )}
      </div>

      <div className={styles.detailMeta}>
        <div className={styles.detailMetaItem}><span>📍</span>{job.location}</div>
        <div className={styles.detailMetaItem}><span>💰</span>{job.salary}</div>
        {deadline && <div className={styles.detailMetaItem}><span>⏳</span>Hạn: {deadline}</div>}
        <div className={styles.detailMetaItem}><span>🏷</span>{job.category}</div>
      </div>

      <div className={styles.detailTags}>
        <span className={styles.tagPill} style={{ background: typeColor + '15', color: typeColor, border: `1px solid ${typeColor}30` }}>
          {TYPE_LABELS[job.type]}
        </span>
        <span className={styles.tagPill} style={{ background: levelColor + '15', color: levelColor, border: `1px solid ${levelColor}30` }}>
          {LEVEL_LABELS[job.level]}
        </span>
      </div>

      {job.description && (
        <div className={styles.detailSection}>
          <h4 className={styles.detailSectionTitle}>Mô tả công việc</h4>
          <p className={styles.detailDesc}>{job.description}</p>
        </div>
      )}

      {job.requirements?.length > 0 && (
        <div className={styles.detailSection}>
          <h4 className={styles.detailSectionTitle}>Yêu cầu kỹ năng</h4>
          <div className={styles.reqGrid}>
            {job.requirements.map(r => (
              <div key={r} className={styles.reqItem}>
                <span className={styles.reqCheck}>✓</span>{r}
              </div>
            ))}
          </div>
        </div>
      )}

      {applyError && <div className={styles.applyError}>⚠️ {applyError}</div>}

      {applied ? (
        <div className={styles.appliedBox}>✅ Bạn đã ứng tuyển thành công vào vị trí này.</div>
      ) : !user ? (
        <button className={styles.applyBtn} onClick={onRequireLogin}>Đăng nhập để ứng tuyển</button>
      ) : !isCandidate ? (
        <div className={styles.applyHint}>Chỉ tài khoản ứng viên mới có thể ứng tuyển.</div>
      ) : showForm ? (
        <div className={styles.applyForm}>
          <textarea
            className={styles.coverTextarea}
            rows={4}
            placeholder="Viết vài dòng giới thiệu bản thân (không bắt buộc)..."
            value={coverLetter}
            onChange={e => setCoverLetter(e.target.value)}
          />

          <div className={styles.fileUploadRow}>
            <label className={styles.fileUploadLabel}>
              📄 Đính kèm CV (PDF, tối đa 5MB — không bắt buộc)
            </label>
            <input
              type="file"
              accept="application/pdf"
              className={styles.fileInput}
              onChange={handleCvFileChange}
            />
            {cvFile && <div className={styles.fileSelected}>✓ {cvFile.name} ({(cvFile.size / 1024 / 1024).toFixed(1)}MB)</div>}
            {cvFileError && <div className={styles.fileError}>⚠️ {cvFileError}</div>}
          </div>

          <button className={styles.applyBtn} onClick={handleApply} disabled={applying}>
            {applying ? 'Đang gửi...' : 'Gửi đơn ứng tuyển'}
          </button>
          <button className={styles.saveBtn} onClick={() => setShowForm(false)}>Hủy</button>
        </div>
      ) : (
        <button className={styles.applyBtn} onClick={() => setShowForm(true)}>Ứng tuyển ngay</button>
      )}

      {/* Lưu việc làm — độc lập với luồng ứng tuyển, khách bấm vào sẽ được mời đăng nhập */}
      {!isEmployer && !showForm && (
        <button
          className={styles.saveBtn}
          onClick={!user ? onRequireLogin : handleToggleSave}
          disabled={savingJob}
        >
          {saved ? '✓ Đã lưu' : savingJob ? 'Đang lưu...' : 'Lưu việc làm'}
        </button>
      )}

      {/* Theo dõi công ty đăng tin — chỉ hiện khi tin có employer thật (không áp dụng cho tin mẫu/seed) */}
      {!isEmployer && !showForm && job.postedBy && (
        <button
          className={styles.saveBtn}
          onClick={!user ? onRequireLogin : handleToggleFollow}
          disabled={followBusy}
        >
          {following ? '✓ Đang theo dõi công ty' : followBusy ? 'Đang xử lý...' : 'Theo dõi công ty'}
        </button>
      )}
    </div>
  )
}
