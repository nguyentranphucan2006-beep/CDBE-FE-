import { useState, useEffect } from 'react'
import Navbar from '../components/Navbar'
import JobCard from '../components/JobCard'
import styles from './HomePage.module.css'

const CATEGORIES = [
  'Công nghệ thông tin','Kinh doanh / Bán hàng','Marketing / Truyền thông',
  'Tài chính / Kế toán','Nhân sự','Thiết kế / Sáng tạo',
  'Kỹ thuật / Sản xuất','Y tế / Sức khỏe','Giáo dục / Đào tạo','Khác',
]
const LOCATIONS = ['Hà Nội','TP. Hồ Chí Minh','Đà Nẵng','Cần Thơ','Hải Phòng','Toàn quốc']
const JOB_TYPES = ['Toàn thời gian','Bán thời gian','Remote','Thực tập','Freelance']

const MOCK = [
  { _id:'1', title:'Senior Frontend Developer', company:'FPT Software', location:'Hà Nội', jobType:'Toàn thời gian', category:'Công nghệ thông tin', salaryMin:25000000, salaryMax:45000000, salaryUnit:'VND', skills:['React','TypeScript','Node.js'], createdAt: new Date(Date.now()-86400000*1).toISOString() },
  { _id:'2', title:'Product Manager', company:'VNG Corporation', location:'TP. Hồ Chí Minh', jobType:'Toàn thời gian', category:'Kinh doanh / Bán hàng', salaryMin:30000000, salaryMax:55000000, salaryUnit:'VND', skills:['Agile','Scrum','Product Strategy'], createdAt: new Date(Date.now()-86400000*2).toISOString() },
  { _id:'3', title:'UI/UX Designer', company:'Tiki', location:'TP. Hồ Chí Minh', jobType:'Toàn thời gian', category:'Thiết kế / Sáng tạo', salaryMin:15000000, salaryMax:30000000, salaryUnit:'VND', skills:['Figma','Prototyping','User Research'], createdAt: new Date(Date.now()-86400000*3).toISOString() },
  { _id:'4', title:'Data Analyst', company:'Grab Vietnam', location:'Hà Nội', jobType:'Remote', category:'Công nghệ thông tin', salaryMin:20000000, salaryMax:38000000, salaryUnit:'VND', skills:['Python','SQL','Power BI'], createdAt: new Date(Date.now()-86400000*4).toISOString() },
  { _id:'5', title:'Marketing Executive', company:'Shopee Vietnam', location:'TP. Hồ Chí Minh', jobType:'Toàn thời gian', category:'Marketing / Truyền thông', salaryMin:12000000, salaryMax:20000000, salaryUnit:'VND', skills:['Google Ads','Facebook Ads','Content'], createdAt: new Date(Date.now()-86400000*5).toISOString() },
  { _id:'6', title:'Kế toán tổng hợp', company:'Vingroup', location:'Hà Nội', jobType:'Toàn thời gian', category:'Tài chính / Kế toán', salaryMin:10000000, salaryMax:18000000, salaryUnit:'VND', skills:['Excel','MISA','Thuế'], createdAt: new Date(Date.now()-86400000*6).toISOString() },
  { _id:'7', title:'DevOps Engineer', company:'VPBank', location:'Hà Nội', jobType:'Toàn thời gian', category:'Công nghệ thông tin', salaryMin:30000000, salaryMax:60000000, salaryUnit:'VND', skills:['Docker','Kubernetes','AWS'], createdAt: new Date(Date.now()-86400000*1).toISOString() },
  { _id:'8', title:'Thực tập sinh Kinh doanh', company:'Momo', location:'TP. Hồ Chí Minh', jobType:'Thực tập', category:'Kinh doanh / Bán hàng', salaryNegotiable:true, skills:['Communication','Excel'], createdAt: new Date(Date.now()-86400000*0).toISOString() },
]

export default function HomePage({ user, token, onLogout, onGoAuth, onJobClick, onPostJob }) {
  const [jobs, setJobs] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [searchInput, setSearchInput] = useState('')
  const [category, setCategory] = useState('')
  const [location, setLocation] = useState('')
  const [jobType, setJobType] = useState('')
  const [total, setTotal] = useState(0)

  useEffect(() => { fetchJobs() }, [search, category, location, jobType])

  async function fetchJobs() {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (search) params.set('search', search)
      if (category) params.set('category', category)
      if (location) params.set('location', location)
      if (jobType) params.set('jobType', jobType)
      const res = await fetch(`/api/jobs?${params}`)
      if (!res.ok) throw new Error()
      const data = await res.json()
      if (data.success) { setJobs(data.data); setTotal(data.total) }
      else { setJobs(MOCK); setTotal(MOCK.length) }
    } catch { setJobs(MOCK); setTotal(MOCK.length) }
    setLoading(false)
  }

  function handleSearch(e) {
    e.preventDefault()
    setSearch(searchInput)
  }

  function clearFilters() {
    setSearch(''); setSearchInput(''); setCategory(''); setLocation(''); setJobType('')
  }

  const hasFilter = search || category || location || jobType

  return (
    <div className={styles.page}>
      <Navbar user={user} onLogout={onLogout} onGoAuth={onGoAuth} onPostJob={onPostJob} onHome={() => { clearFilters() }} />

      {/* HERO */}
      <section className={styles.hero}>
        <div className={styles.heroInner}>
          <div className={styles.heroBadge}>🚀 Nền tảng tuyển dụng hàng đầu Việt Nam</div>
          <h1 className={styles.heroTitle}>
            Tìm công việc<br />
            <span className={styles.heroAccent}>phù hợp với bạn</span>
          </h1>
          <p className={styles.heroSub}>Hàng nghìn cơ hội việc làm từ các công ty hàng đầu đang chờ bạn</p>

          <form className={styles.searchBar} onSubmit={handleSearch}>
            <div className={styles.searchMain}>
              <span className={styles.searchIcon}>🔍</span>
              <input
                className={styles.searchInput}
                placeholder="Tìm kiếm chức danh, công ty, kỹ năng..."
                value={searchInput}
                onChange={e => setSearchInput(e.target.value)}
              />
            </div>
            <select className={styles.searchSelect} value={location} onChange={e => setLocation(e.target.value)}>
              <option value="">📍 Tất cả địa điểm</option>
              {LOCATIONS.map(l => <option key={l} value={l}>{l}</option>)}
            </select>
            <button className={styles.searchBtn} type="submit">Tìm kiếm</button>
          </form>

          <div className={styles.heroStats}>
            <span>✅ <b>10,000+</b> việc làm</span>
            <span>🏢 <b>500+</b> công ty</span>
            <span>👤 <b>50,000+</b> ứng viên</span>
          </div>
        </div>
      </section>

      {/* CATEGORIES */}
      <section className={styles.catSection}>
        <div className={styles.inner}>
          <h2 className={styles.sectionTitle}>Tìm theo ngành nghề</h2>
          <div className={styles.catGrid}>
            {CATEGORIES.map(c => (
              <button
                key={c}
                className={`${styles.catChip} ${category === c ? styles.catChipActive : ''}`}
                onClick={() => setCategory(prev => prev === c ? '' : c)}
              >{c}</button>
            ))}
          </div>
        </div>
      </section>

      {/* JOB LISTINGS */}
      <section className={styles.listSection}>
        <div className={styles.inner}>
          <div className={styles.listHeader}>
            <div>
              <h2 className={styles.sectionTitle}>
                {hasFilter ? 'Kết quả tìm kiếm' : 'Việc làm mới nhất'}
              </h2>
              <p className={styles.sectionSub}>{total.toLocaleString()} vị trí đang tuyển</p>
            </div>
            <div className={styles.filterRow}>
              <select className={styles.filterSelect} value={jobType} onChange={e => setJobType(e.target.value)}>
                <option value="">Tất cả hình thức</option>
                {JOB_TYPES.map(t => <option key={t} value={t}>{t}</option>)}
              </select>
              {hasFilter && (
                <button className={styles.clearBtn} onClick={clearFilters}>✕ Xóa bộ lọc</button>
              )}
            </div>
          </div>

          {loading ? (
            <div className={styles.grid}>
              {[1,2,3,4,5,6].map(i => <div key={i} className={styles.skeleton} />)}
            </div>
          ) : jobs.length === 0 ? (
            <div className={styles.empty}>
              <div className={styles.emptyIcon}>🔍</div>
              <div className={styles.emptyTitle}>Không tìm thấy việc làm phù hợp</div>
              <div className={styles.emptySub}>Thử điều chỉnh bộ lọc hoặc từ khóa tìm kiếm</div>
              <button className={styles.clearBtn2} onClick={clearFilters}>Xóa bộ lọc</button>
            </div>
          ) : (
            <div className={styles.grid}>
              {jobs.map(job => <JobCard key={job._id} job={job} onClick={onJobClick} />)}
            </div>
          )}
        </div>
      </section>

      {/* CTA */}
      {!user && (
        <section className={styles.ctaSection}>
          <div className={styles.ctaInner}>
            <div className={styles.ctaLeft}>
              <h2>Bạn là nhà tuyển dụng?</h2>
              <p>Đăng tin tuyển dụng và tiếp cận hàng nghìn ứng viên chất lượng cao</p>
            </div>
            <button className={styles.ctaBtn} onClick={onGoAuth}>Đăng tin ngay →</button>
          </div>
        </section>
      )}

      <footer className={styles.footer}>
        <span className={styles.fBrand}><b>Top</b><span style={{color:'var(--accent)'}}>Job</span>.vn</span>
        <span className={styles.fText}> · Kết nối nhân tài — Tạo cơ hội · {new Date().getFullYear()}</span>
      </footer>
    </div>
  )
}
