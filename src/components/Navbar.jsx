import NotificationBell from './NotificationBell'
import styles from './Navbar.module.css'

export default function Navbar({
  page, goTo, isCandidate, isEmployer, user, token,
  onLogout, onOpenAuth, onNewPost,
}) {
  return (
    <nav className={`navbar navbar-expand-lg sticky-top ${styles.navbar}`}>
      <div className="container-fluid px-4">
        <span className={`navbar-brand ${styles.brand}`}>
          <span className={styles.brandMark}>TJ</span>
          Top<span className={styles.brandAccent}>Job</span>.vn
        </span>

        <div className={`d-flex flex-wrap align-items-center gap-1 ${styles.navLinks}`}>
          <NavLink active={page === 'jobs'} onClick={() => goTo('jobs')}>Việc làm</NavLink>

          {isCandidate && (
            <>
              <NavLink active={page === 'myapps'} onClick={() => goTo('myapps')}>Đơn của tôi</NavLink>
              <NavLink active={page === 'saved'} onClick={() => goTo('saved')}>Việc đã lưu</NavLink>
              <NavLink active={page === 'follows'} onClick={() => goTo('follows')}>Công ty theo dõi</NavLink>
              <NavLink active={page === 'cv'} onClick={() => goTo('cv')}>Tạo CV</NavLink>
            </>
          )}

          {isEmployer && (
            <>
              <NavLink active={page === 'candidates'} onClick={() => goTo('candidates')}>Ứng viên</NavLink>
              <NavLink active={page === 'interviews'} onClick={() => goTo('interviews')}>Lịch phỏng vấn</NavLink>
              <NavLink active={page === 'myjobs'} onClick={() => goTo('myjobs')}>Tin đã đăng</NavLink>
              <NavLink active={page === 'post'} onClick={onNewPost}>+ Đăng tin</NavLink>
            </>
          )}

          {user && <NavLink active={page === 'profile'} onClick={() => goTo('profile')}>Hồ sơ</NavLink>}
        </div>

        <div className={`d-flex align-items-center gap-2 ms-auto ${styles.right}`}>
          {user ? (
            <>
              <NotificationBell token={token} />
              <div className={styles.userChip} onClick={() => goTo('profile')} role="button">
                <div className={styles.userAvatar}>{(user.name || user.email || 'U').charAt(0).toUpperCase()}</div>
                <span className={styles.userName}>{user.name || user.email}</span>
                {isEmployer && <span className={`badge rounded-pill ${styles.roleTag}`}>NTD</span>}
                {isCandidate && <span className={`badge rounded-pill ${styles.roleTagGreen}`}>UV</span>}
              </div>
              <button className={`btn btn-sm ${styles.logoutBtn}`} onClick={onLogout}>Đăng xuất</button>
            </>
          ) : (
            <>
              <button className={`btn btn-sm btn-outline-primary ${styles.pillBtn}`} onClick={onOpenAuth}>Đăng ký</button>
              <button className={`btn btn-sm btn-primary ${styles.pillBtn}`} onClick={onOpenAuth}>Đăng nhập</button>
            </>
          )}
        </div>
      </div>
    </nav>
  )
}

function NavLink({ active, onClick, children }) {
  return (
    <button className={`btn btn-sm ${styles.navBtn} ${active ? styles.navActive : ''}`} onClick={onClick}>
      {children}
    </button>
  )
}
