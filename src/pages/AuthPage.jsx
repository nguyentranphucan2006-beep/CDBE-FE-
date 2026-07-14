import { useState } from 'react'
import styles from './AuthPage.module.css'

export default function AuthPage({ onLogin, onClose }) {
  const [tab, setTab] = useState('login')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')
  const [loginForm, setLoginForm] = useState({ email: '', password: '' })
  const [regForm, setRegForm] = useState({ name: '', email: '', password: '', role: 'candidate', company: '' })

  async function handleLogin(e) {
    e.preventDefault(); setError(''); setSuccess('')
    if (!loginForm.email || !loginForm.password) return setError('Vui lòng nhập đầy đủ thông tin.')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(loginForm)
      })
      const data = await res.json()
      if (data.success) onLogin(data.user, data.token)
      else setError(data.message || 'Sai email hoặc mật khẩu.')
    } catch { setError('Không kết nối được máy chủ.') }
    setLoading(false)
  }

  async function handleRegister(e) {
    e.preventDefault(); setError(''); setSuccess('')
    if (!regForm.name || !regForm.email || !regForm.password) return setError('Vui lòng điền đầy đủ thông tin.')
    if (regForm.password.length < 6) return setError('Mật khẩu phải ít nhất 6 ký tự.')
    if (regForm.role === 'employer' && !regForm.company) return setError('Vui lòng nhập tên công ty.')
    setLoading(true)
    try {
      const res = await fetch('/api/auth/register', {
        method: 'POST', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(regForm)
      })
      const data = await res.json()
      if (data.success) {
        setSuccess('Tạo tài khoản thành công! Đang đăng nhập...')
        setTimeout(() => onLogin(data.user, data.token), 900)
      } else setError(data.message || 'Đăng ký thất bại.')
    } catch { setError('Không kết nối được máy chủ.') }
    setLoading(false)
  }

  return (
    <div className={styles.page}>
      {/* Left panel */}
      <div className={styles.left}>
        <div className={styles.leftContent}>
          <div className={styles.brand}>
            <span className={styles.brandIcon}>💼</span>
            <span className={styles.brandName}>Job<span className={styles.brandAccent}>Board</span></span>
          </div>
          <h1 className={styles.headline}>Tìm việc làm<br/>mơ ước của bạn</h1>
          <p className={styles.sub}>Kết nối hàng nghìn nhà tuyển dụng uy tín với ứng viên tài năng trên toàn quốc.</p>
          <div className={styles.stats}>
            <div className={styles.stat}><span className={styles.statNum}>12+</span><span className={styles.statLabel}>Việc làm</span></div>
            <div className={styles.statDiv}/>
            <div className={styles.stat}><span className={styles.statNum}>50+</span><span className={styles.statLabel}>Công ty</span></div>
            <div className={styles.statDiv}/>
            <div className={styles.stat}><span className={styles.statNum}>100%</span><span className={styles.statLabel}>Miễn phí</span></div>
          </div>
          <div className={styles.badges}>
            {['React', 'Node.js', 'MongoDB', 'DevOps', 'AI/ML', 'UI/UX'].map(t => (
              <span key={t} className={styles.badge}>{t}</span>
            ))}
          </div>
        </div>
      </div>

      {/* Right panel — form */}
      <div className={styles.right}>
        <div className={styles.card}>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              style={{
                position: 'absolute', top: 16, right: 16, border: 'none',
                background: 'transparent', fontSize: 20, cursor: 'pointer',
                color: '#94A3B8', lineHeight: 1,
              }}
              aria-label="Đóng, quay lại xem việc làm"
            >
              ✕
            </button>
          )}
          <div className={styles.cardHeader}>
            <h2 className={styles.cardTitle}>
              {tab === 'login' ? 'Chào mừng trở lại' : 'Tạo tài khoản'}
            </h2>
            <p className={styles.cardSub}>
              {tab === 'login' ? 'Đăng nhập để tiếp tục tìm việc' : 'Miễn phí · Không cần thẻ tín dụng'}
            </p>
          </div>

          <div className={styles.tabs}>
            <button className={`${styles.tab} ${tab === 'login' ? styles.tabActive : ''}`}
              onClick={() => { setTab('login'); setError(''); setSuccess('') }}>
              Đăng nhập
            </button>
            <button className={`${styles.tab} ${tab === 'register' ? styles.tabActive : ''}`}
              onClick={() => { setTab('register'); setError(''); setSuccess('') }}>
              Đăng ký
            </button>
          </div>

          {error && (
            <div className={styles.alert}>
              <span className={styles.alertIcon}>⚠️</span> {error}
            </div>
          )}
          {success && (
            <div className={`${styles.alert} ${styles.alertSuccess}`}>
              <span className={styles.alertIcon}>✅</span> {success}
            </div>
          )}

          {tab === 'login' ? (
            <form onSubmit={handleLogin} className={styles.form}>
              <div className={styles.field}>
                <label className={styles.label}>Địa chỉ email</label>
                <input className={styles.input} type="email" placeholder="name@company.com"
                  value={loginForm.email} onChange={e => setLoginForm(p => ({ ...p, email: e.target.value }))} />
              </div>
              <div className={styles.field}>
                <div className={styles.labelRow}>
                  <label className={styles.label}>Mật khẩu</label>
                </div>
                <input className={styles.input} type="password" placeholder="••••••••"
                  value={loginForm.password} onChange={e => setLoginForm(p => ({ ...p, password: e.target.value }))} />
              </div>
              <button className={styles.btn} type="submit" disabled={loading}>
                {loading ? <span className={styles.btnSpinner} /> : null}
                {loading ? 'Đang xử lý...' : 'Đăng nhập'}
              </button>
            </form>
          ) : (
            <form onSubmit={handleRegister} className={styles.form}>
              <div className={styles.field}>
                <label className={styles.label}>Bạn là ai?</label>
                <div className={styles.roleSwitch}>
                  <button type="button"
                    className={`${styles.roleBtn} ${regForm.role === 'candidate' ? styles.roleBtnActive : ''}`}
                    onClick={() => setRegForm(p => ({ ...p, role: 'candidate' }))}>
                    🎓 Người tìm việc
                  </button>
                  <button type="button"
                    className={`${styles.roleBtn} ${regForm.role === 'employer' ? styles.roleBtnActive : ''}`}
                    onClick={() => setRegForm(p => ({ ...p, role: 'employer' }))}>
                    🏢 Nhà tuyển dụng
                  </button>
                </div>
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Họ và tên</label>
                <input className={styles.input} type="text" placeholder="Nguyễn Văn A"
                  value={regForm.name} onChange={e => setRegForm(p => ({ ...p, name: e.target.value }))} />
              </div>
              {regForm.role === 'employer' && (
                <div className={styles.field}>
                  <label className={styles.label}>Tên công ty</label>
                  <input className={styles.input} type="text" placeholder="Công ty TNHH ABC"
                    value={regForm.company} onChange={e => setRegForm(p => ({ ...p, company: e.target.value }))} />
                </div>
              )}
              <div className={styles.field}>
                <label className={styles.label}>Địa chỉ email</label>
                <input className={styles.input} type="email" placeholder="name@company.com"
                  value={regForm.email} onChange={e => setRegForm(p => ({ ...p, email: e.target.value }))} />
              </div>
              <div className={styles.field}>
                <label className={styles.label}>Mật khẩu <span className={styles.hint}>ít nhất 6 ký tự</span></label>
                <input className={styles.input} type="password" placeholder="••••••••"
                  value={regForm.password} onChange={e => setRegForm(p => ({ ...p, password: e.target.value }))} />
              </div>
              <button className={styles.btn} type="submit" disabled={loading}>
                {loading ? <span className={styles.btnSpinner} /> : null}
                {loading ? 'Đang tạo tài khoản...' : 'Tạo tài khoản miễn phí'}
              </button>
              <p className={styles.terms}>Bằng cách đăng ký, bạn đồng ý với <a href="#">Điều khoản dịch vụ</a> và <a href="#">Chính sách bảo mật</a> của chúng tôi.</p>
            </form>
          )}
        </div>
      </div>
    </div>
  )
}
