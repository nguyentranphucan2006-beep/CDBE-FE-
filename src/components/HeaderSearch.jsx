import { LOCATION_OPTIONS } from '../constants/jobMeta'
import styles from './HeaderSearch.module.css'

export default function HeaderSearch({
  search, setSearch,
  filterLocation, setFilterLocation,
  onSearch,
  totalJobs, jobsToday, todayLabel,
}) {
  return (
    <section className={styles.hero}>
      <div className="container">
        <div className="row">
          <div className="col-lg-8">
            <h1 className={styles.heroTitle}>TopJob.vn - Tạo CV, Tìm việc làm, Tuyển dụng hiệu quả</h1>
            <p className={styles.heroSub}>Hàng nghìn việc làm từ các công ty hàng đầu Việt Nam đang chờ bạn</p>
          </div>
        </div>

        <div className="row">
          <div className="col-lg-9">
            <div className={`input-group input-group-lg ${styles.searchGroup}`}>
              <span className={`input-group-text ${styles.searchIconWrap}`}>🔎</span>
              <input
                type="text"
                className={`form-control ${styles.searchInput}`}
                placeholder="Vị trí tuyển dụng, tên công ty..."
                value={search}
                onChange={e => setSearch(e.target.value)}
              />
              <select
                className={`form-select ${styles.locationSelect}`}
                value={filterLocation}
                onChange={e => setFilterLocation(e.target.value)}
              >
                <option value="">Địa điểm</option>
                {LOCATION_OPTIONS.map(loc => <option key={loc} value={loc}>{loc}</option>)}
              </select>
              <button className="btn btn-primary" type="button" onClick={onSearch}>
                Tìm kiếm
              </button>
            </div>
          </div>
        </div>
      </div>

      <div className={styles.statsStrip}>
        <div className="container">
          <div className="row align-items-center g-2">
            <div className="col-auto">
              <span className={styles.statsLabel}>💼 Thị trường việc làm hôm nay</span>
            </div>
            <div className="col-auto">
              <span className={styles.statsDate}>{todayLabel}</span>
            </div>
            <div className="col-auto ms-lg-auto">
              <span className={styles.statValue}>{totalJobs.toLocaleString('vi-VN')}</span>
              <span className={styles.statLabel}> việc làm đang tuyển</span>
            </div>
            <div className="col-auto">
              <span className={styles.divider}>|</span>
            </div>
            <div className="col-auto">
              <span className={styles.statValue}>{jobsToday.toLocaleString('vi-VN')}</span>
              <span className={styles.statLabel}> việc làm mới hôm nay</span>
            </div>
          </div>
        </div>
      </div>
    </section>
  )
}
