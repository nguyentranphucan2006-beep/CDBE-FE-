import styles from './JobDetailModal.module.css'

export default function JobDetailModal({ onClose, children }) {
  function handleBackdrop(e) {
    if (e.target === e.currentTarget) onClose()
  }

  return (
    <div className={`modal-backdrop-custom ${styles.backdrop}`} onClick={handleBackdrop}>
      <div className={`modal-dialog-custom ${styles.dialog}`}>
        <div className={`card ${styles.card}`}>
          {children}
        </div>
      </div>
    </div>
  )
}
