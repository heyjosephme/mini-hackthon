import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = [
    "feed",
    "emptyState",
    "totalReceived",
    "uniqueSenders",
    "unreadCount",
    "allTab",
    "receivedTab",
    "savedTab"
  ]

  connect() {
    this.currentFilter = "all"
    this.loadActivities()
    this.updateStats()
    this.renderFeed()
    this.markAllAsRead()
  }

  loadActivities() {
    const banks = this.getBanks()
    this.activities = []

    banks.forEach(bank => {
      // Add all transactions
      if (bank.transactions) {
        bank.transactions.forEach(tx => {
          this.activities.push({
            ...tx,
            bankId: bank.id,
            bankName: bank.name,
            bankIcon: bank.icon
          })
        })
      }

      // Add save activities (from self-saves)
      if (bank.saveDates) {
        bank.saveDates.forEach((date, index) => {
          // Check if this date has a corresponding transaction
          const dateStr = new Date(date).toISOString()
          const hasTransaction = bank.transactions?.some(tx =>
            Math.abs(new Date(tx.timestamp) - new Date(date)) < 5000 // Within 5 seconds
          )

          if (!hasTransaction) {
            this.activities.push({
              type: 'self_save',
              timestamp: date,
              bankId: bank.id,
              bankName: bank.name,
              bankIcon: bank.icon,
              read: true
            })
          }
        })
      }
    })

    // Sort by timestamp descending
    this.activities.sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
  }

  updateStats() {
    const banks = this.getBanks()
    let totalReceived = 0
    const senders = new Set()
    let unread = 0

    banks.forEach(bank => {
      if (bank.transactions) {
        bank.transactions.forEach(tx => {
          if (tx.type === 'received') {
            totalReceived += tx.amount || 0
            if (tx.sender) senders.add(tx.sender)
            if (!tx.read) unread++
          }
        })
      }
    })

    this.totalReceivedTarget.textContent = `¥${totalReceived.toLocaleString()}`
    this.uniqueSendersTarget.textContent = senders.size
    this.unreadCountTarget.textContent = unread
  }

  renderFeed() {
    const filtered = this.getFilteredActivities()

    if (filtered.length === 0) {
      this.feedTarget.classList.add('hidden')
      this.emptyStateTarget.classList.remove('hidden')
      return
    }

    this.feedTarget.classList.remove('hidden')
    this.emptyStateTarget.classList.add('hidden')

    this.feedTarget.innerHTML = filtered.map(activity => this.activityHTML(activity)).join('')
  }

  getFilteredActivities() {
    if (this.currentFilter === "all") {
      return this.activities
    } else if (this.currentFilter === "received") {
      return this.activities.filter(a => a.type === 'received')
    } else if (this.currentFilter === "saved") {
      return this.activities.filter(a => a.type === 'self_save')
    }
    return this.activities
  }

  activityHTML(activity) {
    const time = this.formatTime(activity.timestamp)
    const isUnread = !activity.read && activity.type === 'received'

    if (activity.type === 'received') {
      return `
        <div class="bg-white rounded-2xl p-6 shadow-lg ${isUnread ? 'ring-4 ring-orange-300 animate-pulse-slow' : ''} hover:shadow-xl transition-all">
          <div class="flex items-start gap-4">
            <div class="text-5xl">${activity.bankIcon}</div>
            <div class="flex-1">
              <div class="flex items-start justify-between mb-2">
                <div>
                  <div class="flex items-center gap-2">
                    <h3 class="text-xl font-bold text-gray-900">Money Received!</h3>
                    ${isUnread ? '<span class="bg-orange-500 text-white text-xs px-2 py-1 rounded-full font-semibold">NEW</span>' : ''}
                  </div>
                  <p class="text-sm text-gray-500">${time}</p>
                </div>
                <div class="text-right">
                  <div class="text-2xl font-bold text-green-600">+¥${activity.amount.toLocaleString()}</div>
                </div>
              </div>
              <div class="bg-gradient-to-r from-green-50 to-emerald-50 rounded-xl p-4 border-2 border-green-200">
                <div class="flex items-center gap-3 mb-2">
                  <div class="text-2xl">💝</div>
                  <div>
                    <div class="font-semibold text-green-900">From: ${activity.sender}</div>
                    <div class="text-sm text-green-700">For your ${activity.bankName}</div>
                  </div>
                </div>
                ${activity.message ? `
                  <div class="mt-3 bg-white rounded-lg p-3 border border-green-200">
                    <div class="text-xs text-green-600 font-semibold mb-1">Message:</div>
                    <div class="text-sm text-gray-700 italic">"${activity.message}"</div>
                  </div>
                ` : ''}
              </div>
            </div>
          </div>
        </div>
      `
    } else if (activity.type === 'self_save') {
      return `
        <div class="bg-white rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all">
          <div class="flex items-start gap-4">
            <div class="text-4xl">${activity.bankIcon}</div>
            <div class="flex-1">
              <div class="flex items-start justify-between">
                <div>
                  <h3 class="text-lg font-bold text-gray-900">You saved money</h3>
                  <p class="text-sm text-gray-500">${time}</p>
                </div>
                <div class="bg-purple-100 px-4 py-2 rounded-lg">
                  <div class="text-xs text-purple-600 font-semibold">Streak 🔥</div>
                </div>
              </div>
              <div class="mt-2 text-gray-600">
                Added to your <span class="font-semibold text-purple-600">${activity.bankName}</span> piggy bank
              </div>
            </div>
          </div>
        </div>
      `
    }
  }

  formatTime(timestamp) {
    const now = new Date()
    const then = new Date(timestamp)
    const diffMs = now - then
    const diffMins = Math.floor(diffMs / 60000)
    const diffHours = Math.floor(diffMs / 3600000)
    const diffDays = Math.floor(diffMs / 86400000)

    if (diffMins < 1) return "Just now"
    if (diffMins < 60) return `${diffMins}m ago`
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`

    return then.toLocaleDateString()
  }

  filterAll() {
    this.currentFilter = "all"
    this.updateTabs()
    this.renderFeed()
  }

  filterReceived() {
    this.currentFilter = "received"
    this.updateTabs()
    this.renderFeed()
  }

  filterSaved() {
    this.currentFilter = "saved"
    this.updateTabs()
    this.renderFeed()
  }

  updateTabs() {
    // Reset all tabs
    [this.allTabTarget, this.receivedTabTarget, this.savedTabTarget].forEach(tab => {
      tab.classList.remove('bg-purple-600', 'text-white')
      tab.classList.add('bg-gray-100', 'text-gray-700')
    })

    // Highlight active tab
    if (this.currentFilter === "all") {
      this.allTabTarget.classList.add('bg-purple-600', 'text-white')
      this.allTabTarget.classList.remove('bg-gray-100', 'text-gray-700')
    } else if (this.currentFilter === "received") {
      this.receivedTabTarget.classList.add('bg-purple-600', 'text-white')
      this.receivedTabTarget.classList.remove('bg-gray-100', 'text-gray-700')
    } else if (this.currentFilter === "saved") {
      this.savedTabTarget.classList.add('bg-purple-600', 'text-white')
      this.savedTabTarget.classList.remove('bg-gray-100', 'text-gray-700')
    }
  }

  markAllAsRead() {
    const banks = this.getBanks()
    let updated = false

    banks.forEach(bank => {
      if (bank.transactions) {
        bank.transactions.forEach(tx => {
          if (!tx.read) {
            tx.read = true
            updated = true
          }
        })
      }
    })

    if (updated) {
      this.saveBanks(banks)
    }
  }

  getBanks() {
    const stored = localStorage.getItem('piggyBanks')
    return stored ? JSON.parse(stored) : []
  }

  saveBanks(banks) {
    localStorage.setItem('piggyBanks', JSON.stringify(banks))
  }
}
