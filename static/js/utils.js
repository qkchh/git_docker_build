export function utilsData() {
  return {
    formatDate(iso) {
      if (!iso) return ''
      const d = new Date(iso)
      if (Number.isNaN(d.getTime())) return iso
      return d.toLocaleString(this.lang === 'zh' ? 'zh-CN' : 'en-US', {
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
      })
    },

    formatSizeMB(mb) {
      const val = Number(mb) || 0
      if (val >= 1024) return `${(val / 1024).toFixed(2)} GB`
      return `${val.toFixed(val >= 100 ? 0 : 1)} MB`
    },

    async copyText(text) {
      if (!text) return
      try {
        await navigator.clipboard.writeText(text)
        this.showToast(this.t('copied'), 'success')
      } catch {
        this.showToast(this.t('copy_failed'), 'error')
      }
    },

    handleEscape() {
      if (this.confirmModal) { this.confirmCancel(); return }
      if (this.containerLogModal) { this.containerLogModal = null; return }
      if (this.logModal) { this.logModal = null; return }
      if (this.showAddRepo) { this.showAddRepo = false; this.resetNewRepo() }
    },

    // ================================================================
    // Confirm dialog
    // ================================================================
    confirmModal: null,

    showConfirm(message, onConfirm) {
      this.confirmModal = { message, onConfirm }
    },

    confirmOk() {
      if (this.confirmModal?.onConfirm) this.confirmModal.onConfirm()
      this.confirmModal = null
    },

    confirmCancel() {
      this.confirmModal = null
    },

    // ================================================================
    // Toast notification (error | success | info)
    // ================================================================
    toastMsg: '',
    toastType: 'error',
    _toastTimer: null,

    showToast(msg, type = 'error') {
      this.toastMsg = msg
      this.toastType = type
      clearTimeout(this._toastTimer)
      this._toastTimer = setTimeout(() => { this.toastMsg = '' }, 3600)
    },
  }
}
