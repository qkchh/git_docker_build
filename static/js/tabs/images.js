export function imagesData() {
  return {
    images: [],
    imageSearch: '',

    filteredImages() {
      const q = this.imageSearch.trim().toLowerCase()
      if (!q) return this.images
      return this.images.filter(img =>
        (img.id || '').toLowerCase().includes(q) ||
        (img.tags || []).some(tag => tag.toLowerCase().includes(q))
      )
    },

    totalImagesSizeMB() {
      return this.images.reduce((sum, img) => sum + (Number(img.size_mb) || 0), 0)
    },

    async loadImages() {
      const r = await this.apiFetch('/api/images')
      if (r.ok) this.images = await r.json()
    },

    async runImage(img) {
      const r = await this.apiFetch(`/api/images/${img.id}/run`, { method: 'POST' })
      if (!r.ok) { const e = await r.json(); this.showToast(e.detail); return }
      this.showToast(this.t('toast_image_started'), 'success')
      this.currentTab = 'containers'
      await this.loadContainers()
    },

    async deleteImage(id) {
      this.showConfirm(this.t('confirm_remove_image'), async () => {
        const r = await this.apiFetch(`/api/images/${id}`, { method: 'DELETE' })
        if (!r.ok) { const e = await r.json(); this.showToast(e.detail); return }
        this.showToast(this.t('toast_image_removed'), 'success')
        await this.loadImages()
      })
    },
  }
}
