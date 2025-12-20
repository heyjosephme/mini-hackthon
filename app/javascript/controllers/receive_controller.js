import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = [
    "loading",
    "notFound",
    "form",
    "success",
    "icon",
    "name",
    "current",
    "target",
    "remaining",
    "progressBar",
    "percentage",
    "senderName",
    "amount",
    "message",
    "sentAmount"
  ]

  static values = {
    bankId: String
  }

  connect() {
    this.loadPiggyBank()
  }

  loadPiggyBank() {
    const banks = this.getBanks()
    const bankId = parseInt(this.bankIdValue)
    this.bank = banks.find(b => b.id === bankId)

    if (this.bank) {
      this.showForm()
    } else {
      this.showNotFound()
    }
  }

  showForm() {
    this.loadingTarget.classList.add('hidden')
    this.formTarget.classList.remove('hidden')

    // Display bank info
    this.iconTarget.textContent = this.bank.icon
    this.nameTarget.textContent = this.bank.name
    this.currentTarget.textContent = `¥${this.bank.current.toLocaleString()}`
    this.targetTarget.textContent = `¥${this.bank.target.toLocaleString()}`
    this.remainingTarget.textContent = `¥${(this.bank.target - this.bank.current).toLocaleString()}`

    const progress = Math.min(100, (this.bank.current / this.bank.target) * 100)
    this.progressBarTarget.style.width = `${progress}%`
    this.percentageTarget.textContent = `${Math.round(progress)}%`
  }

  showNotFound() {
    this.loadingTarget.classList.add('hidden')
    this.notFoundTarget.classList.remove('hidden')
  }

  quickAmount(event) {
    const amount = parseInt(event.currentTarget.dataset.amount)
    this.amountTarget.value = amount
  }

  sendMoney() {
    const senderName = this.senderNameTarget.value.trim()
    const amount = parseFloat(this.amountTarget.value)
    const message = this.messageTarget.value.trim()

    if (!senderName) {
      alert('Please enter your name!')
      return
    }

    if (!amount || amount <= 0) {
      alert('Please enter a valid amount!')
      return
    }

    // Update piggy bank
    const banks = this.getBanks()
    const bank = banks.find(b => b.id === this.bank.id)

    if (bank) {
      bank.current = Math.min(bank.current + amount, bank.target)

      // Add transaction
      if (!bank.transactions) {
        bank.transactions = []
      }
      bank.transactions.push({
        sender: senderName,
        amount: amount,
        message: message,
        timestamp: new Date().toISOString()
      })

      this.saveBanks(banks)

      // Show success
      this.sentAmountTarget.textContent = `¥${amount.toLocaleString()}`
      this.formTarget.classList.add('hidden')
      this.successTarget.classList.remove('hidden')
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
