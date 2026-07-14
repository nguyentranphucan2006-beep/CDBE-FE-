import { useState } from 'react'
import styles from './PostJobPage.module.css'

const TYPE_OPTIONS = [
  { value: 'full-time', label: 'Toàn thời gian' },
  { value: 'part-time', label: 'Bán thời gian' },
  { value: 'remote', label: 'Remote' },
  { value: 'internship', label: 'Thực tập' },
  { value: 'contract', label: 'Hợp đồng' },
]
const LEVEL_OPTIONS = [
  { value: 'intern', label: 'Intern' },
  { value: 'fresher', label: 'Fresher' },
  { value: 'junior', label: 'Junior' },
  { value: 'middle', label: 'Middle' },
  { value: 'senior', label: 'Senior' },
  { value: 'lead', label: 'Lead' },
]
const EDUCATION_OPTIONS = [
  { value: 'none', label: 'Không yêu cầu' },
  { value: 'highschool', label: 'Trung học phổ thông' },
  { value: 'intermediate', label: 'Trung cấp' },
  { value: 'college', label: 'Cao đẳng' },
  { value: 'university', label: 'Đại học' },
  { value: 'master', label: 'Thạc sĩ / Tiến sĩ' },
]

const EMPTY = {
  title: '', company: '', location: 'Hà Nội', salary: '', type: 'full-time',
  level: 'junior', education: 'none', category: 'Công nghệ', description: '',
  requirements: '', tags: '', deadline: '',
}

export default function PostJobPage({ token, user, onPosted, editJob }) {
  const isEdit = !!editJob

  function toFormShape(job) {
    return {
      title: job.title || '', company: job.company || '', location: job.location || 'Hà Nội',
      salary: job.salary || '', type: job.type || 'full-time', level: job.level || 'junior',
      education: job.education || 'none',
      category: job.category || 'Công nghệ', description: job.description || '',
      requirements: (job.requirements || []).join(', '),
      tags: (job.tags || []).join(', '),
      deadline: job.deadline ? new Date(job.deadline).toISOString().slice(0, 10) : '',
    }
  }

  const [form, setForm] = useState(isEdit ? toFormShape(editJob) : { ...EMPTY, company: user.company || '' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const [success, setSuccess] = useState('')

  function update(key, value) {
    setForm(p => ({ ...p, [key]: value }))
  }

  async function handleSubmit(e) {
    e.preventDefault()
    setError(''); setSuccess('')
    if (!form.title || !form.company || !form.salary) {
      return setError('Vui lòng điền tiêu đề, công ty và mức lương.')
    }
    setLoading(true)
    try {
      const payload = {
        ...form,
        requirements: form.requirements.split(',').map(s => s.trim()).filter(Boolean),
        tags: form.tags.split(',').map(s => s.trim()).filter(Boolean),
        deadline: form.deadline || null,
      }
      const res = await fetch(isEdit ? `/api/jobs/${editJob._id}` : '/api/jobs', {
        method: isEdit ? 'PUT' : 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (data.success) {
        setSuccess(isEdit ? 'Đã lưu thay đổi!' : 'Đăng tin thành công!')
        if (!isEdit) setForm({ ...EMPTY, company: user.company || '' })
        onPosted?.(data.data)
      } else {
        setError(data.message || (isEdit ? 'Lưu thay đổi thất bại.' : 'Đăng tin thất bại.'))
      }
    } catch {
      setError('Không kết nối được máy chủ.')
    }
    setLoading(false)
  }

  return (
    <div className={styles.page}>
      <div className={styles.inner}>
        <div className={styles.headerBlock}>
          <h1 className={styles.title}>{isEdit ? 'Chỉnh sửa tin tuyển dụng' : 'Đăng tin tuyển dụng'}</h1>
          <p className={styles.sub}>
            {isEdit ? 'Cập nhật thông tin tin tuyển dụng của bạn' : 'Điền thông tin chi tiết để thu hút ứng viên phù hợp nhất'}
          </p>
        </div>

        {error && <div className={styles.alert}>⚠️ {error}</div>}
        {success && <div className={`${styles.alert} ${styles.alertOk}`}>✅ {success}</div>}

        <form className={styles.form} onSubmit={handleSubmit}>
          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Thông tin cơ bản</h3>
            <div className={styles.row}>
              <Field label="Chức danh công việc" required>
                <input className={styles.input} placeholder="VD: Frontend Developer (React)"
                  value={form.title} onChange={e => update('title', e.target.value)} />
              </Field>
            </div>
            <div className={styles.row2}>
              <Field label="Tên công ty" required>
                <input className={styles.input} placeholder="Công ty TNHH ABC"
                  value={form.company} onChange={e => update('company', e.target.value)} />
              </Field>
              <Field label="Địa điểm">
                <input className={styles.input} placeholder="Hà Nội"
                  value={form.location} onChange={e => update('location', e.target.value)} />
              </Field>
            </div>
            <div className={styles.row2}>
              <Field label="Mức lương" required>
                <input className={styles.input} placeholder="VD: 15 - 25 triệu"
                  value={form.salary} onChange={e => update('salary', e.target.value)} />
              </Field>
              <Field label="Ngành / danh mục">
                <input className={styles.input} placeholder="Công nghệ"
                  value={form.category} onChange={e => update('category', e.target.value)} />
              </Field>
            </div>
            <div className={styles.row2}>
              <Field label="Loại hình">
                <select className={styles.input} value={form.type} onChange={e => update('type', e.target.value)}>
                  {TYPE_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </Field>
              <Field label="Cấp độ">
                <select className={styles.input} value={form.level} onChange={e => update('level', e.target.value)}>
                  {LEVEL_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </Field>
            </div>
            <div className={styles.row2}>
              <Field label="Yêu cầu bằng cấp">
                <select className={styles.input} value={form.education} onChange={e => update('education', e.target.value)}>
                  {EDUCATION_OPTIONS.map(o => <option key={o.value} value={o.value}>{o.label}</option>)}
                </select>
              </Field>
            </div>
          </div>

          <div className={styles.section}>
            <h3 className={styles.sectionTitle}>Chi tiết công việc</h3>
            <Field label="Mô tả công việc">
              <textarea className={styles.textarea} rows={4}
                placeholder="Mô tả nhiệm vụ chính, môi trường làm việc..."
                value={form.description} onChange={e => update('description', e.target.value)} />
            </Field>
            <Field label="Yêu cầu kỹ năng" hint="Cách nhau bằng dấu phẩy">
              <input className={styles.input} placeholder="React, TypeScript, Git"
                value={form.requirements} onChange={e => update('requirements', e.target.value)} />
            </Field>
            <Field label="Tags" hint="Cách nhau bằng dấu phẩy">
              <input className={styles.input} placeholder="React, Frontend, Remote"
                value={form.tags} onChange={e => update('tags', e.target.value)} />
            </Field>
            <Field label="Hạn nộp hồ sơ">
              <input className={styles.input} type="date"
                value={form.deadline} onChange={e => update('deadline', e.target.value)} />
            </Field>
          </div>

          <button className={styles.submitBtn} type="submit" disabled={loading}>
            {loading ? (isEdit ? 'Đang lưu...' : 'Đang đăng tin...') : (isEdit ? 'Lưu thay đổi' : 'Đăng tin tuyển dụng')}
          </button>
        </form>
      </div>
    </div>
  )
}

function Field({ label, required, hint, children }) {
  return (
    <div className={styles.field}>
      <label className={styles.label}>
        {label}{required && <span className={styles.req}> *</span>}
        {hint && <span className={styles.hint}> · {hint}</span>}
      </label>
      {children}
    </div>
  )
}
