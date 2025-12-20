import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = [
    "banksGrid",
    "emptyState",
    "fabButton",
    "createModal",
    "addMoneyModal",
    "shareModal",
    "nameInput",
    "targetInput",
    "addAmountInput",
    "addMoneyBankName",
    "shareBankName",
    "shareLink",
    "qrCode",
    "copyFeedback"
  ]

  connect() {
    this.selectedIcon = "🐷"
    this.currentBankId = null
    this.loadBanks()
    this.render()
  }

  loadBanks() {
    const stored = localStorage.getItem('piggyBanks')
    this.banks = stored ? JSON.parse(stored) : []
  }

  saveBanks() {
    localStorage.setItem('piggyBanks', JSON.stringify(this.banks))
  }

  render() {
    if (this.banks.length === 0) {
      this.emptyStateTarget.classList.remove('hidden')
      this.fabButtonTarget.classList.add('hidden')
    } else {
      this.emptyStateTarget.classList.add('hidden')
      this.fabButtonTarget.classList.remove('hidden')
      this.renderBanks()
    }
  }

  renderBanks() {
    this.banksGridTarget.innerHTML = this.banks.map(bank => this.bankCardHTML(bank)).join('')
  }

  bankCardHTML(bank) {
    const progress = Math.min(100, (bank.current / bank.target) * 100)
    const isComplete = progress >= 100
    const fillHeight = progress

    return `
      <div class="bg-gradient-to-br from-white to-purple-50 rounded-3xl shadow-xl p-6 hover:shadow-2xl transition-all hover:scale-105" id="bank-${bank.id}">
        <!-- Header -->
        <div class="flex items-center justify-between mb-4">
          <div>
            <h3 class="text-2xl font-bold text-gray-900 flex items-center gap-2">
              <span>${bank.icon}</span>
              <span>${bank.name}</span>
            </h3>
            <p class="text-sm text-gray-500">Goal: ¥${bank.target.toLocaleString()}</p>
          </div>
          <button
            data-action="click->piggy-banks#deleteBank"
            data-id="${bank.id}"
            class="text-gray-400 hover:text-red-500 text-2xl transition-all hover:scale-125">
            🗑️
          </button>
        </div>

        <!-- Piggy Bank Visual -->
        <div class="relative mb-6 flex justify-center items-end" style="height: 200px;">
          <!-- Coin Drop Area -->
          <div id="coin-drop-${bank.id}" class="absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-full pointer-events-none"></div>

          <!-- Piggy Bank Container -->
          <div class="relative w-48 h-40">
            <!-- Fill Level (inside the pig) -->
            <div class="absolute bottom-0 left-0 right-0 overflow-hidden" style="height: 80%; border-radius: 50% 50% 45% 45%;">
              <div class="absolute bottom-0 left-0 right-0 transition-all duration-1000 ease-out ${isComplete ? 'bg-gradient-to-t from-yellow-400 via-yellow-300 to-yellow-200' : 'bg-gradient-to-t from-pink-400 via-pink-300 to-pink-200'}"
                   style="height: ${fillHeight}%; box-shadow: inset 0 -10px 20px rgba(255,255,255,0.3);">
                <!-- Liquid shine effect -->
                <div class="absolute top-0 left-0 right-0 h-3 bg-gradient-to-b from-white/40 to-transparent"></div>
              </div>
            </div>

            <!-- Piggy Bank Body -->
            <div class="absolute inset-0 flex items-center justify-center">
              <div class="relative">
                <!-- Main body -->
                <div class="w-32 h-24 bg-pink-200/30 rounded-full border-4 border-pink-400 relative backdrop-blur-sm">
                  <!-- Ear -->
                  <div class="absolute -top-2 right-8 w-8 h-12 bg-pink-200/30 border-4 border-pink-400 rounded-full transform rotate-12 backdrop-blur-sm"></div>
                  <!-- Snout -->
                  <div class="absolute right-0 top-1/2 transform translate-x-6 -translate-y-1/2 w-12 h-10 bg-pink-200/30 border-4 border-pink-400 rounded-full backdrop-blur-sm">
                    <div class="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                      <div class="w-2 h-2 bg-pink-500 rounded-full inline-block mr-1"></div>
                      <div class="w-2 h-2 bg-pink-500 rounded-full inline-block"></div>
                    </div>
                  </div>
                  <!-- Eye -->
                  <div class="absolute top-4 right-12 w-3 h-3 bg-gray-800 rounded-full"></div>
                  <!-- Coin slot -->
                  <div class="absolute top-1 left-1/2 transform -translate-x-1/2 w-12 h-1.5 bg-pink-600 rounded-sm"></div>
                  <!-- Legs -->
                  <div class="absolute -bottom-2 left-4 w-4 h-6 bg-pink-400 rounded-b-lg border-2 border-pink-400"></div>
                  <div class="absolute -bottom-2 left-12 w-4 h-6 bg-pink-400 rounded-b-lg border-2 border-pink-400"></div>
                  <div class="absolute -bottom-2 right-12 w-4 h-6 bg-pink-400 rounded-b-lg border-2 border-pink-400"></div>
                  <div class="absolute -bottom-2 right-4 w-4 h-6 bg-pink-400 rounded-b-lg border-2 border-pink-400"></div>
                  <!-- Tail -->
                  <div class="absolute top-1/2 left-0 transform -translate-x-2 -translate-y-1/2">
                    <div class="w-6 h-1 bg-pink-400 rounded-full transform rotate-45"></div>
                  </div>
                </div>
              </div>
            </div>

            <!-- Percentage Badge -->
            <div class="absolute -top-4 -right-4 ${isComplete ? 'bg-gradient-to-br from-yellow-400 to-yellow-500' : 'bg-gradient-to-br from-purple-500 to-pink-500'} text-white rounded-full w-16 h-16 flex flex-col items-center justify-center shadow-lg animate-bounce">
              <span class="text-2xl font-bold">${Math.round(progress)}%</span>
            </div>
          </div>
        </div>

        <!-- Amount Display -->
        <div class="text-center mb-4">
          <div class="text-3xl font-bold ${isComplete ? 'text-green-600' : 'text-purple-600'} mb-1">
            ¥${bank.current.toLocaleString()}
          </div>
          <div class="text-sm text-gray-500">
            ${isComplete ? 'Goal Reached! 🎉' : `¥${(bank.target - bank.current).toLocaleString()} to go`}
          </div>
        </div>

        <!-- Action Buttons -->
        ${isComplete ? `
          <div class="bg-gradient-to-r from-green-400 to-emerald-400 text-white rounded-2xl p-6 text-center shadow-lg mb-3">
            <div class="text-4xl mb-2 animate-bounce">🎉</div>
            <div class="text-xl font-bold">Goal Reached!</div>
            <div class="text-sm opacity-90">Time to get your ${bank.name}!</div>
          </div>
          <button
            data-action="click->piggy-banks#showShareModal"
            data-id="${bank.id}"
            class="w-full bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-lg py-4 rounded-2xl transition-all transform hover:scale-105 shadow-lg flex items-center justify-center gap-3">
            <span class="text-2xl">🔗</span>
            <span>Share</span>
          </button>
        ` : `
          <div class="flex gap-2 mb-3">
            <button
              data-action="click->piggy-banks#showAddMoneyModal"
              data-id="${bank.id}"
              class="flex-1 bg-gradient-to-r from-green-400 to-emerald-400 hover:from-green-500 hover:to-emerald-500 text-white font-bold text-lg py-4 rounded-2xl transition-all transform hover:scale-105 shadow-lg flex items-center justify-center gap-2">
              <span class="text-2xl">💰</span>
              <span>Add</span>
            </button>
            <button
              data-action="click->piggy-banks#showShareModal"
              data-id="${bank.id}"
              class="flex-1 bg-gradient-to-r from-purple-400 to-pink-400 hover:from-purple-500 hover:to-pink-500 text-white font-bold text-lg py-4 rounded-2xl transition-all transform hover:scale-105 shadow-lg flex items-center justify-center gap-2">
              <span class="text-2xl">🔗</span>
              <span>Share</span>
            </button>
          </div>
        `}
      </div>
    `
  }

  showCreateModal() {
    this.selectedIcon = "🐷"
    this.nameInputTarget.value = ""
    this.targetInputTarget.value = ""
    this.createModalTarget.classList.remove('hidden')
    this.updateIconSelection()
  }

  hideCreateModal() {
    this.createModalTarget.classList.add('hidden')
  }

  selectIcon(event) {
    this.selectedIcon = event.currentTarget.dataset.icon
    this.updateIconSelection()
  }

  updateIconSelection() {
    const buttons = this.createModalTarget.querySelectorAll('[data-action*="selectIcon"]')
    buttons.forEach(btn => {
      if (btn.dataset.icon === this.selectedIcon) {
        btn.classList.remove('border-gray-200')
        btn.classList.add('border-purple-500', 'bg-purple-50')
      } else {
        btn.classList.remove('border-purple-500', 'bg-purple-50')
        btn.classList.add('border-gray-200')
      }
    })
  }

  createBank() {
    const name = this.nameInputTarget.value.trim()
    const target = parseFloat(this.targetInputTarget.value)

    if (!name || !target || target <= 0) {
      alert('Please fill in all fields!')
      return
    }

    const newBank = {
      id: Date.now(),
      icon: this.selectedIcon,
      name: name,
      target: target,
      current: 0
    }

    this.banks.push(newBank)
    this.saveBanks()
    this.hideCreateModal()
    this.render()
  }

  showAddMoneyModal(event) {
    const id = parseInt(event.currentTarget.dataset.id)
    const bank = this.banks.find(b => b.id === id)

    if (bank) {
      this.currentBankId = id
      this.addMoneyBankNameTarget.textContent = `Add money to "${bank.name}"`
      this.addAmountInputTarget.value = ""
      this.addMoneyModalTarget.classList.remove('hidden')
    }
  }

  hideAddMoneyModal() {
    this.addMoneyModalTarget.classList.add('hidden')
    this.currentBankId = null
  }

  quickAdd(event) {
    const amount = parseInt(event.currentTarget.dataset.amount)
    this.addAmountInputTarget.value = amount
  }

  addMoney() {
    const amount = parseFloat(this.addAmountInputTarget.value)

    if (!amount || amount <= 0) {
      alert('Please enter a valid amount!')
      return
    }

    const bank = this.banks.find(b => b.id === this.currentBankId)
    if (bank) {
      const oldAmount = bank.current
      bank.current = Math.min(bank.current + amount, bank.target)
      this.saveBanks()
      this.hideAddMoneyModal()

      // Animate coin drop before re-rendering
      this.animateCoinDrop(this.currentBankId, () => {
        // Shake piggy bank
        this.shakePiggyBank(this.currentBankId)

        // Re-render to update fill level
        this.render()

        // Show celebration if goal reached
        if (bank.current >= bank.target && oldAmount < bank.target) {
          setTimeout(() => this.showCelebration(bank), 500)
        }
      })
    }
  }

  animateCoinDrop(bankId, callback) {
    const coinDropArea = document.getElementById(`coin-drop-${bankId}`)
    if (!coinDropArea) {
      callback()
      return
    }

    // Create multiple coins
    const coinCount = Math.floor(Math.random() * 3) + 3 // 3-5 coins
    let coinsDropped = 0

    for (let i = 0; i < coinCount; i++) {
      setTimeout(() => {
        const coin = document.createElement('div')
        coin.className = 'absolute text-4xl animate-coin-drop'
        coin.textContent = '💰'
        coin.style.left = `${40 + Math.random() * 20}%`
        coin.style.top = '-50px'
        coin.style.animation = 'coinDrop 0.8s ease-in forwards'

        coinDropArea.appendChild(coin)

        setTimeout(() => {
          coin.remove()
          coinsDropped++
          if (coinsDropped === coinCount) {
            callback()
          }
        }, 800)
      }, i * 150)
    }
  }

  shakePiggyBank(bankId) {
    const bankCard = document.getElementById(`bank-${bankId}`)
    if (bankCard) {
      bankCard.classList.add('animate-shake')
      setTimeout(() => {
        bankCard.classList.remove('animate-shake')
      }, 500)
    }
  }

  deleteBank(event) {
    const id = parseInt(event.currentTarget.dataset.id)
    const bank = this.banks.find(b => b.id === id)

    if (bank && confirm(`Delete "${bank.name}" piggy bank?`)) {
      this.banks = this.banks.filter(b => b.id !== id)
      this.saveBanks()
      this.render()
    }
  }

  showCelebration(bank) {
    setTimeout(() => {
      alert(`🎉 Congratulations! You reached your goal for "${bank.name}"!\n\nYou saved ¥${bank.current.toLocaleString()}!`)
    }, 300)
  }

  showShareModal(event) {
    const id = parseInt(event.currentTarget.dataset.id)
    const bank = this.banks.find(b => b.id === id)

    if (bank) {
      this.currentBankId = id
      this.shareBankNameTarget.textContent = `Share "${bank.name}" with family and friends!`

      // Generate share link
      const shareUrl = `${window.location.origin}/receive/${id}`
      this.shareLinkTarget.value = shareUrl

      // Generate QR code
      this.generateQRCode(shareUrl)

      this.shareModalTarget.classList.remove('hidden')
    }
  }

  hideShareModal() {
    this.shareModalTarget.classList.add('hidden')
    this.copyFeedbackTarget.classList.add('hidden')
  }

  generateQRCode(url) {
    // Simple QR code using Google Charts API
    const qrUrl = `https://api.qrserver.com/v1/create-qr-code/?size=200x200&data=${encodeURIComponent(url)}`
    this.qrCodeTarget.innerHTML = `<img src="${qrUrl}" alt="QR Code" class="w-48 h-48 mx-auto">`
  }

  copyLink() {
    this.shareLinkTarget.select()
    this.shareLinkTarget.setSelectionRange(0, 99999) // For mobile

    navigator.clipboard.writeText(this.shareLinkTarget.value).then(() => {
      this.copyFeedbackTarget.classList.remove('hidden')
      setTimeout(() => {
        this.copyFeedbackTarget.classList.add('hidden')
      }, 3000)
    }).catch(() => {
      alert('Failed to copy link. Please copy manually.')
    })
  }
}
