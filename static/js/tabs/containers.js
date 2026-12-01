export function containersData() {
  return {
    containers: [],
    containerStatusFilter: 'all',
    containerSearch: '',
    containerLogModal: null,
    containerLogsRefreshing: false,

    filteredContainers() {
      let list = this.containers
      if (this.containerStatusFilter === 'running') {
        list = list.filter(c => c.status === 'running')
      } else if (this.containerStatusFilter === 'stopped') {
        list = list.filter(c => c.status !== 'running')
      }
      const q = this.containerSearch.trim().toLowerCase()
      if (q) {
        list = list.filter(c =>
          (c.name || '').toLowerCase().includes(q) ||
          (c.image || '').toLowerCase().includes(q) ||
          (c.id || '').toLowerCase().includes(q)
        )
      }
      return list
    },

    runningContainersCount() {
      return this.containers.filter(c => c.status === 'running').length
    },

    stoppedContainersCount() {
      return this.containers.filter(c => c.status !== 'running').length
    },

    containerStatusLabel(status) {
      const key = 'cstatus_' + status
      const translated = this.t(key)
      return translated === key ? status : translated
    },

    async loadContainers() {
      const r = await this.apiFetch('/api/containers')
      if (r.ok) this.containers = await r.json()
    },

    async viewContainerLogs(c) {
      const r = await this.apiFetch(`/api/containers/${c.id}/logs`)
      if (!r.ok) { const e = await r.json(); this.showToast(e.detail); return }
      const { logs } = await r.json()
      this.containerLogModal = { id: c.id, name: c.name, logs: logs || this.t('no_container_logs') }
      this.scrollContainerLogToBottom()
    },

    async refreshContainerLogs() {
      if (!this.containerLogModal || this.containerLogsRefreshing) return
      this.containerLogsRefreshing = true
      try {
        const r = await this.apiFetch(`/api/containers/${this.containerLogModal.id}/logs`)
        if (!r.ok) { const e = await r.json(); this.showToast(e.detail); return }
        const { logs } = await r.json()
        this.containerLogModal = { ...this.containerLogModal, logs: logs || this.t('no_container_logs') }
        this.scrollContainerLogToBottom()
      } finally {
        this.containerLogsRefreshing = false
      }
    },

    scrollContainerLogToBottom() {
      this.$nextTick(() => requestAnimationFrame(() => {
        const box = this.$refs.containerLogScroll
        if (box) box.scrollTop = box.scrollHeight
      }))
    },

    async containerAction(id, action) {
      const toastMap = {
        start:   'toast_container_started',
        stop:    'toast_container_stopped',
        restart: 'toast_container_restarted',
        remove:  'toast_container_removed',
      }
      const doAction = async () => {
        const r = await this.apiFetch(`/api/containers/${id}/action`, {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ action }),
        })
        if (!r.ok) { const e = await r.json(); this.showToast(e.detail); return }
        if (toastMap[action]) this.showToast(this.t(toastMap[action]), 'success')
        await this.loadContainers()
      }
      if (action === 'remove') {
        this.showConfirm(this.t('confirm_remove_container'), doAction)
      } else {
        await doAction()
      }
    },
  }
}
