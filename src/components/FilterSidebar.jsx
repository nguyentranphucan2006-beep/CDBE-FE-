import { CAT_ICONS, TYPE_LABELS, LEVEL_LABELS, LOCATION_OPTIONS, SALARY_OPTIONS } from '../constants/jobMeta'
import styles from './FilterSidebar.module.css'

export default function FilterSidebar({
  filterCategory, setFilterCategory,
  filterSalary, setFilterSalary,
  filterType, setFilterType,
  filterLevel, setFilterLevel,
  filterLocation, setFilterLocation,
}) {
  const hasActiveFilter = filterCategory || filterSalary || filterType || filterLevel || filterLocation

  function clearAll() {
    setFilterCategory(''); setFilterSalary(''); setFilterType(''); setFilterLevel(''); setFilterLocation('')
  }

  return (
    <div className={`card ${styles.sidebar}`}>
      <div className="card-body">
        <FilterGroup title="Ngành nghề">
          {Object.keys(CAT_ICONS).map(cat => (
            <FilterOption
              key={cat}
              label={<>{CAT_ICONS[cat]} {cat}</>}
              active={filterCategory === cat}
              onClick={() => setFilterCategory(filterCategory === cat ? '' : cat)}
            />
          ))}
        </FilterGroup>

        <FilterGroup title="Mức lương">
          {SALARY_OPTIONS.filter(o => o.value).map(o => (
            <FilterOption
              key={o.value}
              label={o.label}
              active={filterSalary === o.value}
              onClick={() => setFilterSalary(filterSalary === o.value ? '' : o.value)}
            />
          ))}
        </FilterGroup>

        <FilterGroup title="Hình thức làm việc">
          {Object.entries(TYPE_LABELS).map(([value, label]) => (
            <FilterOption
              key={value}
              label={label}
              active={filterType === value}
              onClick={() => setFilterType(filterType === value ? '' : value)}
            />
          ))}
        </FilterGroup>

        <FilterGroup title="Cấp độ">
          {Object.entries(LEVEL_LABELS).map(([value, label]) => (
            <FilterOption
              key={value}
              label={label}
              active={filterLevel === value}
              onClick={() => setFilterLevel(filterLevel === value ? '' : value)}
            />
          ))}
        </FilterGroup>

        <FilterGroup title="Địa điểm" last>
          {LOCATION_OPTIONS.map(loc => (
            <FilterOption
              key={loc}
              label={loc}
              active={filterLocation === loc}
              onClick={() => setFilterLocation(filterLocation === loc ? '' : loc)}
            />
          ))}
        </FilterGroup>

        {hasActiveFilter && (
          <button type="button" className={`btn btn-outline-secondary btn-sm w-100 mt-2 ${styles.clearBtn}`} onClick={clearAll}>
            Xóa tất cả bộ lọc
          </button>
        )}
      </div>
    </div>
  )
}

function FilterGroup({ title, last, children }) {
  return (
    <div className={last ? '' : 'mb-3 pb-3 border-bottom'}>
      <div className={styles.groupTitle}>{title}</div>
      <div className="d-flex flex-column gap-1">{children}</div>
    </div>
  )
}

function FilterOption({ label, active, onClick }) {
  return (
    <button
      type="button"
      className={`btn btn-sm text-start ${styles.option} ${active ? styles.optionActive : ''}`}
      onClick={onClick}
    >
      {label}
    </button>
  )
}
