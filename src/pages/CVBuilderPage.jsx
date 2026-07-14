import { useState, useEffect } from 'react'
import styles from './CVBuilderPage.module.css'

const emptyCV = {
  fullName: '', title: '', email: '', phone: '', address: '', summary: '',
  education: [], experience: [], skills: [], certificates: [], projects: [], references: [],
}

let uid = 0
function newId() { uid += 1; return `tmp_${uid}` }

export default function CVBuilderPage({ token, user }) {
  const [cv, setCV] = useState(emptyCV)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)
  const [savedAt, setSavedAt] = useState(null)
  const [skillInput, setSkillInput] = useState('')

  useEffect(() => {
    fetch('/api/cv/mine', { headers: { Authorization: `Bearer ${token}` } })
      .then(res => res.json())
      .then(data => {
        if (data.success && data.data) {
          setCV({
            ...emptyCV,
            ...data.data,
            fullName: data.data.fullName || user?.name || '',
            email: data.data.email || user?.email || '',
          })
        } else {
          setCV(prev => ({ ...prev, fullName: user?.name || '', email: user?.email || '' }))
        }
      })
      .catch(() => {})
      .finally(() => setLoading(false))
  }, [token])

  function update(field, value) {
    setCV(prev => ({ ...prev, [field]: value }))
  }

  function updateListItem(field, id, key, value) {
    setCV(prev => ({
      ...prev,
      [field]: prev[field].map(item => item._localId === id ? { ...item, [key]: value } : item),
    }))
  }

  function addListItem(field, template) {
    setCV(prev => ({ ...prev, [field]: [...prev[field], { ...template, _localId: newId() }] }))
  }

  function removeListItem(field, id) {
    setCV(prev => ({ ...prev, [field]: prev[field].filter(item => item._localId !== id) }))
  }

  function addSkill() {
    const s = skillInput.trim()
    if (!s || cv.skills.includes(s)) return
    setCV(prev => ({ ...prev, skills: [...prev.skills, s] }))
    setSkillInput('')
  }

  function removeSkill(s) {
    setCV(prev => ({ ...prev, skills: prev.skills.filter(x => x !== s) }))
  }

  async function handleSave() {
    setSaving(true)
    try {
      const payload = { ...cv }
      ;['education', 'experience', 'certificates', 'projects', 'references'].forEach(f => {
        payload[f] = payload[f].map(({ _localId, ...rest }) => rest)
      })
      const res = await fetch('/api/cv/mine', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
        body: JSON.stringify(payload),
      })
      const data = await res.json()
      if (data.success) setSavedAt(new Date())
    } catch {}
    setSaving(false)
  }

  function handleExportPDF() {
    window.print()
  }

  // Đảm bảo mỗi phần tử danh sách (kể cả lấy từ server) có _localId để React quản lý list ổn định
  useEffect(() => {
    setCV(prev => {
      const withIds = (arr) => arr.map(item => item._localId ? item : { ...item, _localId: newId() })
      return {
        ...prev,
        education: withIds(prev.education),
        experience: withIds(prev.experience),
        certificates: withIds(prev.certificates),
        projects: withIds(prev.projects),
        references: withIds(prev.references),
      }
    })
  }, [loading])

  if (loading) {
    return <div className={styles.page}><div className={styles.loadingBox}>Đang tải CV của bạn...</div></div>
  }

  return (
    <div className={styles.page}>
      <div id="cv-page-topbar" className={styles.topBar}>
        <div>
          <h1 className={styles.title}>Tạo CV trực tuyến</h1>
          <p className={styles.sub}>Điền thông tin bên trái, xem trước bên phải, rồi xuất ra PDF</p>
        </div>
        <div className={styles.topBarActions}>
          {savedAt && <span className={styles.savedNote}>✓ Đã lưu lúc {savedAt.toLocaleTimeString('vi-VN')}</span>}
          <button className={styles.saveBtn} onClick={handleSave} disabled={saving}>
            {saving ? 'Đang lưu...' : '💾 Lưu CV'}
          </button>
          <button className={styles.exportBtn} onClick={handleExportPDF}>🖨 Xuất PDF</button>
        </div>
      </div>

      <div id="cv-page-layout" className={styles.layout}>
        {/* FORM — ẩn khi in */}
        <div id="cv-page-formcol" className={styles.formCol}>
          <Section title="Thông tin cá nhân">
            <div className={styles.grid2}>
              <Field label="Họ và tên">
                <input className={styles.input} value={cv.fullName} onChange={e => update('fullName', e.target.value)} />
              </Field>
              <Field label="Vị trí mong muốn">
                <input className={styles.input} placeholder="VD: Frontend Developer" value={cv.title} onChange={e => update('title', e.target.value)} />
              </Field>
              <Field label="Email">
                <input className={styles.input} value={cv.email} onChange={e => update('email', e.target.value)} />
              </Field>
              <Field label="Số điện thoại">
                <input className={styles.input} value={cv.phone} onChange={e => update('phone', e.target.value)} />
              </Field>
            </div>
            <Field label="Địa chỉ">
              <input className={styles.input} value={cv.address} onChange={e => update('address', e.target.value)} />
            </Field>
            <Field label="Giới thiệu bản thân">
              <textarea className={styles.textarea} rows={3} value={cv.summary} onChange={e => update('summary', e.target.value)} />
            </Field>
          </Section>

          <Section title="Học vấn" onAdd={() => addListItem('education', { school: '', degree: '', year: '' })}>
            {cv.education.map(item => (
              <div key={item._localId} className={styles.listItem}>
                <div className={styles.grid2}>
                  <input className={styles.input} placeholder="Trường học" value={item.school} onChange={e => updateListItem('education', item._localId, 'school', e.target.value)} />
                  <input className={styles.input} placeholder="Bằng cấp / Chuyên ngành" value={item.degree} onChange={e => updateListItem('education', item._localId, 'degree', e.target.value)} />
                </div>
                <div className={styles.listItemRow}>
                  <input className={styles.input} placeholder="Năm (VD: 2021 - 2025)" value={item.year} onChange={e => updateListItem('education', item._localId, 'year', e.target.value)} />
                  <button className={styles.removeBtn} onClick={() => removeListItem('education', item._localId)}>✕</button>
                </div>
              </div>
            ))}
          </Section>

          <Section title="Kinh nghiệm làm việc" onAdd={() => addListItem('experience', { company: '', position: '', duration: '', description: '' })}>
            {cv.experience.map(item => (
              <div key={item._localId} className={styles.listItem}>
                <div className={styles.grid2}>
                  <input className={styles.input} placeholder="Công ty" value={item.company} onChange={e => updateListItem('experience', item._localId, 'company', e.target.value)} />
                  <input className={styles.input} placeholder="Vị trí" value={item.position} onChange={e => updateListItem('experience', item._localId, 'position', e.target.value)} />
                </div>
                <input className={styles.input} placeholder="Thời gian (VD: 06/2023 - Hiện tại)" value={item.duration} onChange={e => updateListItem('experience', item._localId, 'duration', e.target.value)} />
                <div className={styles.listItemRow}>
                  <textarea className={styles.textarea} rows={2} placeholder="Mô tả công việc" value={item.description} onChange={e => updateListItem('experience', item._localId, 'description', e.target.value)} />
                  <button className={styles.removeBtn} onClick={() => removeListItem('experience', item._localId)}>✕</button>
                </div>
              </div>
            ))}
          </Section>

          <Section title="Kỹ năng">
            <div className={styles.skillInputRow}>
              <input
                className={styles.input}
                placeholder="Nhập kỹ năng rồi bấm Enter"
                value={skillInput}
                onChange={e => setSkillInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addSkill() } }}
              />
              <button className={styles.addSkillBtn} onClick={addSkill}>+ Thêm</button>
            </div>
            <div className={styles.skillTags}>
              {cv.skills.map(s => (
                <span key={s} className={styles.skillTag}>
                  {s}
                  <button onClick={() => removeSkill(s)}>✕</button>
                </span>
              ))}
            </div>
          </Section>

          <Section title="Chứng chỉ" onAdd={() => addListItem('certificates', { name: '', year: '' })}>
            {cv.certificates.map(item => (
              <div key={item._localId} className={styles.listItemRow}>
                <input className={styles.input} placeholder="Tên chứng chỉ" value={item.name} onChange={e => updateListItem('certificates', item._localId, 'name', e.target.value)} />
                <input className={styles.input} style={{ maxWidth: 100 }} placeholder="Năm" value={item.year} onChange={e => updateListItem('certificates', item._localId, 'year', e.target.value)} />
                <button className={styles.removeBtn} onClick={() => removeListItem('certificates', item._localId)}>✕</button>
              </div>
            ))}
          </Section>

          <Section title="Dự án đã tham gia" onAdd={() => addListItem('projects', { name: '', description: '' })}>
            {cv.projects.map(item => (
              <div key={item._localId} className={styles.listItem}>
                <input className={styles.input} placeholder="Tên dự án" value={item.name} onChange={e => updateListItem('projects', item._localId, 'name', e.target.value)} />
                <div className={styles.listItemRow}>
                  <textarea className={styles.textarea} rows={2} placeholder="Mô tả dự án" value={item.description} onChange={e => updateListItem('projects', item._localId, 'description', e.target.value)} />
                  <button className={styles.removeBtn} onClick={() => removeListItem('projects', item._localId)}>✕</button>
                </div>
              </div>
            ))}
          </Section>

          <Section title="Người tham khảo" onAdd={() => addListItem('references', { name: '', contact: '' })}>
            {cv.references.map(item => (
              <div key={item._localId} className={styles.listItemRow}>
                <input className={styles.input} placeholder="Họ tên" value={item.name} onChange={e => updateListItem('references', item._localId, 'name', e.target.value)} />
                <input className={styles.input} placeholder="Liên hệ (SĐT/Email)" value={item.contact} onChange={e => updateListItem('references', item._localId, 'contact', e.target.value)} />
                <button className={styles.removeBtn} onClick={() => removeListItem('references', item._localId)}>✕</button>
              </div>
            ))}
          </Section>
        </div>

        {/* PREVIEW — đây là phần được in ra PDF */}
        <div className={styles.previewCol}>
          <div id="cv-page-previewsticky" className={styles.previewSticky}>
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
                <CVSection title="Giới thiệu bản thân">
                  <p className={styles.cvText}>{cv.summary}</p>
                </CVSection>
              )}

              {cv.experience.length > 0 && (
                <CVSection title="Kinh nghiệm làm việc">
                  {cv.experience.map(item => (
                    <div key={item._localId} className={styles.cvEntry}>
                      <div className={styles.cvEntryTop}>
                        <strong>{item.position || 'Vị trí'}</strong>
                        <span className={styles.cvEntryDuration}>{item.duration}</span>
                      </div>
                      <div className={styles.cvEntrySub}>{item.company}</div>
                      {item.description && <p className={styles.cvText}>{item.description}</p>}
                    </div>
                  ))}
                </CVSection>
              )}

              {cv.education.length > 0 && (
                <CVSection title="Học vấn">
                  {cv.education.map(item => (
                    <div key={item._localId} className={styles.cvEntry}>
                      <div className={styles.cvEntryTop}>
                        <strong>{item.school || 'Trường học'}</strong>
                        <span className={styles.cvEntryDuration}>{item.year}</span>
                      </div>
                      {item.degree && <div className={styles.cvEntrySub}>{item.degree}</div>}
                    </div>
                  ))}
                </CVSection>
              )}

              {cv.skills.length > 0 && (
                <CVSection title="Kỹ năng">
                  <div className={styles.cvSkillList}>
                    {cv.skills.map(s => <span key={s} className={styles.cvSkillPill}>{s}</span>)}
                  </div>
                </CVSection>
              )}

              {cv.projects.length > 0 && (
                <CVSection title="Dự án đã tham gia">
                  {cv.projects.map(item => (
                    <div key={item._localId} className={styles.cvEntry}>
                      <strong>{item.name || 'Dự án'}</strong>
                      {item.description && <p className={styles.cvText}>{item.description}</p>}
                    </div>
                  ))}
                </CVSection>
              )}

              {cv.certificates.length > 0 && (
                <CVSection title="Chứng chỉ">
                  {cv.certificates.map(item => (
                    <div key={item._localId} className={styles.cvEntryInline}>
                      <span>{item.name}</span>
                      <span className={styles.cvEntryDuration}>{item.year}</span>
                    </div>
                  ))}
                </CVSection>
              )}

              {cv.references.length > 0 && (
                <CVSection title="Người tham khảo">
                  {cv.references.map(item => (
                    <div key={item._localId} className={styles.cvEntryInline}>
                      <span>{item.name}</span>
                      <span className={styles.cvEntryDuration}>{item.contact}</span>
                    </div>
                  ))}
                </CVSection>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

function Section({ title, onAdd, children }) {
  return (
    <div className={styles.section}>
      <div className={styles.sectionHeader}>
        <h3 className={styles.sectionTitle}>{title}</h3>
        {onAdd && <button className={styles.addBtn} onClick={onAdd}>+ Thêm</button>}
      </div>
      <div className={styles.sectionBody}>{children}</div>
    </div>
  )
}

function Field({ label, children }) {
  return (
    <div className={styles.field}>
      <span className={styles.fieldLabel}>{label}</span>
      {children}
    </div>
  )
}

function CVSection({ title, children }) {
  return (
    <div className={styles.cvSection}>
      <h2 className={styles.cvSectionTitle}>{title}</h2>
      {children}
    </div>
  )
}
