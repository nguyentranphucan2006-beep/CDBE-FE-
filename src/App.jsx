import { useState, useEffect } from 'react'
import AuthPage from './pages/AuthPage'
import ProfilePage from './pages/ProfilePage'
import JobsPage from './pages/JobsPage'
import PostJobPage from './pages/PostJobPage'
import MyJobsPage from './pages/MyJobsPage'
import MyApplicationsPage from './pages/MyApplicationsPage'
import SavedJobsPage from './pages/SavedJobsPage'
import FollowedCompaniesPage from './pages/FollowedCompaniesPage'
import CompanyPage from './pages/CompanyPage'
import CVBuilderPage from './pages/CVBuilderPage'
import InterviewsPage from './pages/InterviewsPage'
import CandidateCVPage from './pages/CandidateCVPage'
import CandidatesPage from './pages/CandidatesPage'
import Navbar from './components/Navbar'
import styles from './App.module.css'

// Các trang bắt buộc phải đăng nhập mới được vào
const GUARDED_PAGES = ['myapps', 'saved', 'follows', 'candidates', 'myjobs', 'post', 'profile', 'cv', 'interviews', 'candidateCV']

export default function App() {
  const [user, setUser] = useState(null)
  const [token, setToken] = useState(null)
  const [checkingSession, setCheckingSession] = useState(true)
  const [page, setPage] = useState('jobs')
  const [authOpen, setAuthOpen] = useState(false)
  const [viewingCompanyId, setViewingCompanyId] = useState(null)
  const [preselectedJob, setPreselectedJob] = useState(null)
  const [editingJob, setEditingJob] = useState(null)
  const [viewingCandidateCV, setViewingCandidateCV] = useState(null)

  const isEmployer  = user?.role === 'employer' || user?.role === 'admin'
  const isCandidate = user?.role === 'candidate'

  // Khôi phục đăng nhập khi F5 lại trang — dùng sessionStorage (KHÔNG dùng localStorage)
  // vì sessionStorage tách riêng theo từng TAB: F5 vẫn giữ đăng nhập trong tab đó,
  // nhưng mở tab mới thì tab mới có phiên riêng, đăng nhập tài khoản khác không bị đụng nhau.
  useEffect(() => {
    const savedToken = sessionStorage.getItem('token')
    if (!savedToken) { setCheckingSession(false); return }
    fetch('/api/auth/me', { headers: { Authorization: `Bearer ${savedToken}` } })
      .then(res => res.json())
      .then(data => {
        if (data.success) { setUser(data.user); setToken(savedToken) }
        else sessionStorage.removeItem('token') // token hết hạn/không hợp lệ
      })
      .catch(() => {})
      .finally(() => setCheckingSession(false))
  }, [])

  // Xem trang công ty — public, không cần đăng nhập
  function goToCompany(employerId) {
    setViewingCompanyId(employerId)
    setPage('company')
  }

  // Nhà tuyển dụng xem CV 1 ứng viên đã ứng tuyển
  function goToCandidateCV(candidateId, candidateName) {
    setViewingCandidateCV({ candidateId, candidateName })
    setPage('candidateCV')
  }

  // Từ trang công ty, chọn 1 tin để xem chi tiết -> quay lại trang việc làm với tin đó đã mở sẵn
  function goToJobFromCompany(job) {
    setPreselectedJob(job)
    setPage('jobs')
  }

  // Điều hướng có kiểm tra đăng nhập: nếu trang cần login mà chưa đăng nhập
  // thì mở màn hình đăng nhập thay vì chuyển trang luôn
  function goTo(target) {
    if (GUARDED_PAGES.includes(target) && !user) {
      setAuthOpen(true)
      return
    }
    setPage(target)
  }

  function handleLogin(userData, jwt) {
    setUser(userData); setToken(jwt)
    sessionStorage.setItem('token', jwt) // ghi nhớ trong TAB này — F5 không bị đăng xuất
    setAuthOpen(false)
    setPage(userData.role === 'employer' ? 'myjobs' : 'jobs')
  }
  function handleLogout() {
    setUser(null); setToken(null); setPage('jobs')
    sessionStorage.removeItem('token')
  }

  // Đang kiểm tra sessionStorage xem có phiên đăng nhập cũ không (chỉ diễn ra rất
  // ngắn lúc tải trang) — tránh nhấp nháy giao diện "khách" rồi mới nhảy vào đúng tài khoản
  if (checkingSession) {
    return (
      <div style={{ minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--muted)', fontSize: 14 }}>
        Đang tải...
      </div>
    )
  }

  // Chỉ hiện màn hình đăng nhập/đăng ký khi người dùng chủ động bấm vào
  // một hành động cần tài khoản (ứng tuyển, đăng tin, xem hồ sơ, ...)
  if (authOpen) {
    return <AuthPage onLogin={handleLogin} onClose={() => setAuthOpen(false)} />
  }

  return (
    <div className={styles.app}>
      <Navbar
        page={page}
        goTo={goTo}
        isCandidate={isCandidate}
        isEmployer={isEmployer}
        user={user}
        token={token}
        onLogout={handleLogout}
        onOpenAuth={() => setAuthOpen(true)}
        onNewPost={() => { setEditingJob(null); goTo('post') }}
      />

      <main className={styles.main}>
        {page === 'jobs'       && <JobsPage token={token} user={user} onRequireLogin={() => setAuthOpen(true)} onViewCompany={goToCompany} onViewCV={() => goTo('cv')} preselectedJob={preselectedJob} />}
        {page === 'company'    && <CompanyPage employerId={viewingCompanyId} user={user} token={token} onRequireLogin={() => setAuthOpen(true)} onBack={() => goTo('jobs')} onSelectJob={goToJobFromCompany} />}
        {page === 'myapps'     && isCandidate && <MyApplicationsPage token={token} />}
        {page === 'saved'      && isCandidate && <SavedJobsPage token={token} />}
        {page === 'follows'    && isCandidate && <FollowedCompaniesPage token={token} />}
        {page === 'cv'         && isCandidate && <CVBuilderPage token={token} user={user} />}
        {page === 'candidates' && isEmployer  && <CandidatesPage token={token} onViewCV={goToCandidateCV} />}
        {page === 'interviews' && isEmployer  && <InterviewsPage token={token} />}
        {page === 'candidateCV' && isEmployer && viewingCandidateCV && (
          <CandidateCVPage
            token={token}
            candidateId={viewingCandidateCV.candidateId}
            candidateName={viewingCandidateCV.candidateName}
            onBack={() => goTo('candidates')}
          />
        )}
        {page === 'myjobs'     && isEmployer  && (
          <MyJobsPage
            token={token}
            onGoPost={() => { setEditingJob(null); setPage('post') }}
            onEdit={(job) => { setEditingJob(job); setPage('post') }}
          />
        )}
        {page === 'post'       && isEmployer  && (
          <PostJobPage
            token={token}
            user={user}
            editJob={editingJob}
            onPosted={() => { setEditingJob(null); setPage('myjobs') }}
          />
        )}
        {page === 'profile'    && <ProfilePage user={user} token={token} onLogout={handleLogout} />}
      </main>

      <footer className={styles.footer}>
        <div className={styles.footerTop}>
          <div className={styles.footerInner}>
            <div className={styles.footerBrandCol}>
              <div className={styles.footerLogo}>
                <span className={styles.footerLogoMark}>TJ</span>
                <span className={styles.footerLogoText}>Top<span className={styles.footerLogoAccent}>Job</span>.vn</span>
              </div>
              <p className={styles.footerDesc}>
                Nền tảng kết nối người tìm việc và nhà tuyển dụng hàng đầu Việt Nam — nhanh chóng, hiệu quả, đáng tin cậy.
              </p>
              <div className={styles.footerSocial}>
                <a href="#" aria-label="Facebook" className={styles.socialBtn}>f</a>
                <a href="#" aria-label="LinkedIn" className={styles.socialBtn}>in</a>
                <a href="#" aria-label="YouTube" className={styles.socialBtn}>▶</a>
              </div>
            </div>

            <div className={styles.footerCol}>
              <h4 className={styles.footerColTitle}>Dành cho ứng viên</h4>
              <button className={styles.footerLink} onClick={() => goTo('jobs')}>Tìm việc làm</button>
              <button className={styles.footerLink} onClick={() => goTo('cv')}>Tạo CV trực tuyến</button>
              <button className={styles.footerLink} onClick={() => goTo('saved')}>Việc làm đã lưu</button>
              <button className={styles.footerLink} onClick={() => goTo('follows')}>Công ty theo dõi</button>
            </div>

            <div className={styles.footerCol}>
              <h4 className={styles.footerColTitle}>Dành cho nhà tuyển dụng</h4>
              <button className={styles.footerLink} onClick={() => goTo('post')}>Đăng tin tuyển dụng</button>
              <button className={styles.footerLink} onClick={() => goTo('candidates')}>Quản lý ứng viên</button>
              <button className={styles.footerLink} onClick={() => goTo('myjobs')}>Thống kê tuyển dụng</button>
            </div>

            <div className={styles.footerCol}>
              <h4 className={styles.footerColTitle}>Về chúng tôi</h4>
              <a className={styles.footerLink} href="#">Giới thiệu</a>
              <a className={styles.footerLink} href="#">Điều khoản sử dụng</a>
              <a className={styles.footerLink} href="#">Chính sách bảo mật</a>
              <a className={styles.footerLink} href="#">Liên hệ</a>
            </div>

            <div className={styles.footerCol}>
              <h4 className={styles.footerColTitle}>Liên hệ</h4>
              <div className={styles.footerContactItem}>📍 Gò Vấp, TP. Hồ Chí Minh</div>
              <div className={styles.footerContactItem}>✉ support@topjob.vn</div>
              <div className={styles.footerContactItem}>📞 1900 0000</div>
            </div>
          </div>
        </div>

        <div className={styles.footerBottom}>
          <div className={styles.footerBottomInner}>
            <span>© 2026 TopJob.vn — Đồ án tốt nghiệp, không phải sản phẩm thương mại thật.</span>
          </div>
        </div>
      </footer>
    </div>
  )
}
