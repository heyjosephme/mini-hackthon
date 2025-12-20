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
    "sentAmount",
    "certificateSender",
    "certificateAmount",
    "certificateBankName",
    "certificateIcon",
    "certificateDate"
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
      const oldAmount = bank.current
      bank.current = Math.min(bank.current + amount, bank.target)

      // Track save date for streak (BUGFIX)
      if (!bank.saveDates) bank.saveDates = []
      bank.saveDates.push(new Date().toISOString())

      // Add transaction
      if (!bank.transactions) {
        bank.transactions = []
      }
      bank.transactions.push({
        sender: senderName,
        amount: amount,
        message: message,
        timestamp: new Date().toISOString(),
        type: 'received', // Mark as received from external
        read: false // For notifications
      })

      this.saveBanks(banks)

      // Show success
      this.sentAmountTarget.textContent = `¥${amount.toLocaleString()}`
      this.formTarget.classList.add('hidden')
      this.successTarget.classList.remove('hidden')

      // Populate certificate
      this.certificateSenderTarget.textContent = senderName
      this.certificateAmountTarget.textContent = `¥${amount.toLocaleString()}`
      this.certificateBankNameTarget.textContent = bank.name
      this.certificateIconTarget.textContent = bank.icon
      const date = new Date()
      this.certificateDateTarget.textContent = date.toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'long',
        day: 'numeric'
      })

      // Trigger browser notification if permission granted
      this.showBrowserNotification(senderName, amount, bank.name)
    }
  }

  shareProof() {
    const certificate = document.getElementById('certificate')

    // Try Web Share API first (for mobile)
    if (navigator.share) {
      // For devices with share capability, guide them to screenshot
      alert('📸 Please take a screenshot of the certificate above, then use your device\'s share button to send it!')
    } else {
      // Desktop: guide to screenshot
      alert('📸 Please take a screenshot (Ctrl+Shift+S or Cmd+Shift+4) of the certificate above to save and share it!')
    }

    // Highlight certificate briefly
    certificate.style.boxShadow = '0 0 30px rgba(147, 51, 234, 0.5)'
    setTimeout(() => {
      certificate.style.boxShadow = ''
    }, 2000)
  }

  showBrowserNotification(sender, amount, bankName) {
    if ("Notification" in window && Notification.permission === "granted") {
      new Notification("💰 Money Received!", {
        body: `${sender} sent you ¥${amount.toLocaleString()} for your ${bankName}!`,
        icon: "data:image/svg+xml,<svg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'><text y='0.9em' font-size='90'>🐷</text></svg>"
      })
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
