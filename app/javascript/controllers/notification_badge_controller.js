import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = ["badge"]

  connect() {
    this.updateBadge()
  }

  updateBadge() {
    const unreadCount = this.getUnreadCount()

    if (unreadCount > 0) {
      this.badgeTarget.textContent = unreadCount > 9 ? '9+' : unreadCount
      this.badgeTarget.classList.remove('hidden')
    } else {
      this.badgeTarget.classList.add('hidden')
    }
  }

  getUnreadCount() {
    const banks = this.getBanks()
    let unread = 0

    banks.forEach(bank => {
      if (bank.transactions) {
        bank.transactions.forEach(tx => {
          if (tx.type === 'received' && !tx.read) {
            unread++
          }
        })
      }
    })

    return unread
  }

  getBanks() {
    const stored = localStorage.getItem('piggyBanks')
    return stored ? JSON.parse(stored) : []
  }
}
