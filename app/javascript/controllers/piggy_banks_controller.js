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

    // Calculate milestone completion
    const milestones = [
      { percent: 0, label: 'Start', icon: '🚀', color: 'purple' },
      { percent: 25, label: '25%', icon: '⭐', color: 'blue' },
      { percent: 50, label: 'Halfway!', icon: '🎯', color: 'yellow' },
      { percent: 75, label: '75%', icon: '🔥', color: 'orange' },
      { percent: 100, label: 'Goal!', icon: '🏆', color: 'green' }
    ]

    const streak = this.calculateStreak(bank)
    const saveDatesSet = new Set((bank.saveDates || []).map(d => new Date(d).toDateString()))

    return `
      <div class="bg-gradient-to-br from-white to-purple-50 rounded-3xl shadow-xl p-6 hover:shadow-2xl transition-all hover:scale-105 relative overflow-hidden" id="bank-${bank.id}">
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

        <!-- Streak Display -->
        ${streak.current > 0 ? `
          <div class="mb-4 bg-gradient-to-r from-orange-400 to-red-400 rounded-2xl p-4 text-white shadow-lg">
            <div class="flex items-center justify-between">
              <div class="flex items-center gap-3">
                <div class="text-5xl animate-pulse-slow">🔥</div>
                <div>
                  <div class="text-3xl font-black">${streak.current} Day${streak.current > 1 ? 's' : ''}</div>
                  <div class="text-sm opacity-90">Current Streak!</div>
                </div>
              </div>
              <div class="text-center">
                <div class="text-xs opacity-75">Best</div>
                <div class="text-2xl font-bold">🏆 ${streak.longest}</div>
              </div>
            </div>
          </div>
        ` : `
          <div class="mb-4 bg-gray-100 rounded-2xl p-4 border-2 border-dashed border-gray-300">
            <div class="flex items-center gap-3">
              <div class="text-3xl opacity-50">🔥</div>
              <div class="text-sm text-gray-600">
                <div class="font-semibold">Start your streak today!</div>
                <div class="text-xs">Save money daily to build your streak</div>
              </div>
            </div>
          </div>
        `}

        <!-- Save Calendar (Last 30 Days) -->
        <div class="mb-4 bg-white rounded-xl p-4 shadow-inner">
          <div class="text-xs font-semibold text-gray-600 mb-2">Last 30 Days</div>
          <div class="grid grid-cols-10 gap-1">
            ${Array.from({ length: 30 }, (_, i) => {
              const date = new Date(Date.now() - (29 - i) * 86400000)
              const dateStr = date.toDateString()
              const saved = saveDatesSet.has(dateStr)
              const isToday = dateStr === new Date().toDateString()

              return `
                <div class="aspect-square rounded ${saved ? 'bg-gradient-to-br from-orange-400 to-red-400' : 'bg-gray-200'}
                            ${isToday ? 'ring-2 ring-purple-500' : ''}
                            flex items-center justify-center text-xs transition-all hover:scale-110"
                     title="${date.toLocaleDateString()}">
                  ${saved ? '🔥' : ''}
                </div>
              `
            }).join('')}
          </div>
          <div class="flex justify-between text-xs text-gray-500 mt-2">
            <span>30 days ago</span>
            <span>Today</span>
          </div>
        </div>

        <!-- Glass Piggy Bank Visual -->
        <div class="relative mb-6 flex flex-col items-center justify-center" style="height: 280px;">
          <!-- Coin Drop Area -->
          <div id="coin-drop-${bank.id}" class="absolute top-0 left-1/2 transform -translate-x-1/2 w-full h-full pointer-events-none z-30"></div>

          <!-- Glass Piggy Bank Container -->
          <div class="piggy-wrapper-${bank.id} relative" style="width: 200px; height: 200px;">
            <!-- Liquid Fill Container (Masked by Pig Shape) -->
            <div class="piggy-mask-${bank.id} w-full h-full relative overflow-hidden">
              <!-- The Liquid -->
              <div class="liquid-${bank.id} absolute bottom-0 left-0 w-full ${isComplete ? 'bg-gradient-to-t from-yellow-400 to-yellow-200' : 'bg-gradient-to-t from-purple-500 to-blue-400'} transition-all duration-1000 ease-in-out"
                   style="height: ${fillHeight}%; box-shadow: 0 0 20px rgba(147, 51, 234, 0.5);">
                <!-- Wave Effect -->
                <div class="wave-${bank.id} absolute left-0 w-full h-5 opacity-80"
                     style="top: -10px; background: url('data:image/svg+xml,%3Csvg xmlns=\\'http://www.w3.org/2000/svg\\' viewBox=\\'0 0 1440 320\\' preserveAspectRatio=\\'none\\'%3E%3Cpath fill=\\'%238B5CF6\\' fill-opacity=\\'1\\' d=\\'M0,192L48,197.3C96,203,192,213,288,229.3C384,245,480,267,576,250.7C672,235,768,181,864,181.3C960,181,1056,235,1152,234.7C1248,235,1344,181,1392,154.7L1440,128L1440,320L1392,320C1344,320,1248,320,1152,320C1056,320,960,320,864,320C768,320,672,320,576,320C480,320,384,320,288,320C192,320,96,320,48,320L0,320Z\\'/%3E%3C/svg%3E'); background-size: 50% 100%; animation: wave-move 3s linear infinite;"></div>
              </div>
            </div>

            <!-- Glass Overlay (Reflections and Outline) -->
            <div class="absolute inset-0 pointer-events-none z-10">
              <svg viewBox="0 0 200 200" class="w-full h-full drop-shadow-2xl">
                <defs>
                  <linearGradient id="glass-gradient-${bank.id}" x1="0%" y1="0%" x2="100%" y2="100%">
                    <stop offset="0%" style="stop-color: white; stop-opacity: 0.6"/>
                    <stop offset="50%" style="stop-color: white; stop-opacity: 0.1"/>
                    <stop offset="100%" style="stop-color: white; stop-opacity: 0.4"/>
                  </linearGradient>
                  <filter id="glow-${bank.id}">
                    <feGaussianBlur stdDeviation="2.5" result="coloredBlur"/>
                    <feMerge>
                      <feMergeNode in="coloredBlur"/>
                      <feMergeNode in="SourceGraphic"/>
                    </feMerge>
                  </filter>
                </defs>
                <!-- Main Body Stroke -->
                <path d="M155 62c0-12-9-22-19-22-3 0-6 1-9 3-3-9-12-16-25-16-9 0-17 5-22 12-12-3-25 0-34 9-16 16-19 41-19 59 0 22 9 41 28 47v12c0 5 4 9 9 9h19c5 0 9-4 9-9v-6h25v6c0 5 4 9 9 9h19c5 0 9-4 9-9v-12c22-3 34-25 34-50 0-16-6-28-16-38 6-3 9-9 9-16z"
                      fill="url(#glass-gradient-${bank.id})"
                      stroke="rgba(255,255,255,0.8)"
                      stroke-width="2"
                      style="mix-blend-mode: overlay"/>
                <!-- Highlights/Reflections -->
                <path d="M62 37c-6 6-12 19-12 37s6 31 19 37"
                      fill="none"
                      stroke="rgba(255,255,255,0.6)"
                      stroke-width="2"
                      stroke-linecap="round"
                      filter="url(#glow-${bank.id})"
                      opacity="0.6"/>
                <path d="M137 50c3 3 6 12 6 25"
                      fill="none"
                      stroke="rgba(255,255,255,0.4)"
                      stroke-width="1.5"
                      stroke-linecap="round"/>
              </svg>
            </div>

            <!-- Percentage Display -->
            <div class="absolute inset-0 flex items-center justify-center z-20 pointer-events-none">
              <span class="text-4xl font-bold ${fillHeight > 20 ? 'text-white' : 'text-purple-600'} drop-shadow-lg transition-all duration-300">
                ${Math.round(progress)}%
              </span>
            </div>
          </div>

          <!-- Shadow -->
          <div class="w-32 h-4 bg-black/10 rounded-full blur-md mt-2"></div>
        </div>

        <!-- Journey Roadmap -->
        <div class="mb-6 bg-white rounded-2xl p-6 shadow-inner">
          <div class="text-center mb-4">
            <div class="text-lg font-bold text-gray-700">Savings Journey</div>
            <div class="text-sm text-gray-500">
              ¥${bank.current.toLocaleString()} of ¥${bank.target.toLocaleString()}
            </div>
          </div>

          <!-- Milestone Path -->
          <div class="relative" style="height: 120px;">
            <!-- Background Path -->
            <svg class="absolute inset-0 w-full h-full" viewBox="0 0 400 120" preserveAspectRatio="none">
              <path d="M 20 60 Q 100 20, 200 60 T 380 60"
                    stroke="#E5E7EB"
                    stroke-width="8"
                    fill="none"
                    stroke-linecap="round"/>
              <!-- Animated Progress Path -->
              <path d="M 20 60 Q 100 20, 200 60 T 380 60"
                    stroke="url(#gradient-${bank.id})"
                    stroke-width="8"
                    fill="none"
                    stroke-linecap="round"
                    stroke-dasharray="1000"
                    stroke-dashoffset="${1000 - (progress * 10)}"
                    class="transition-all duration-1000"
                    style="filter: drop-shadow(0 0 8px rgba(147, 51, 234, 0.5))"/>
              <defs>
                <linearGradient id="gradient-${bank.id}" x1="0%" y1="0%" x2="100%" y2="0%">
                  <stop offset="0%" style="stop-color:#8B5CF6"/>
                  <stop offset="50%" style="stop-color:#EC4899"/>
                  <stop offset="100%" style="stop-color:#10B981"/>
                </linearGradient>
              </defs>
            </svg>

            <!-- Milestones -->
            ${milestones.map((milestone, index) => {
              const achieved = progress >= milestone.percent
              const xPos = 20 + (index * 90)
              const yPos = index % 2 === 0 ? 60 : 40

              return `
                <div class="absolute transform -translate-x-1/2 -translate-y-1/2 ${achieved ? 'animate-milestone-pop' : ''}"
                     style="left: ${(index * 25)}%; top: ${yPos}px;">
                  <div class="relative">
                    <!-- Milestone Circle -->
                    <div class="w-12 h-12 rounded-full ${achieved ? 'bg-gradient-to-br from-purple-500 to-pink-500 scale-110' : 'bg-gray-300'}
                                border-4 border-white shadow-lg flex items-center justify-center
                                transition-all duration-500 ${achieved ? 'animate-pulse-slow' : ''}">
                      <span class="text-2xl">${achieved ? milestone.icon : '🔒'}</span>
                    </div>
                    <!-- Milestone Label -->
                    <div class="absolute top-full mt-2 left-1/2 transform -translate-x-1/2 whitespace-nowrap">
                      <div class="text-xs font-bold ${achieved ? 'text-purple-600' : 'text-gray-400'}">
                        ${milestone.label}
                      </div>
                    </div>
                    <!-- Achievement Badge -->
                    ${achieved && milestone.percent > 0 ? `
                      <div class="absolute -top-2 -right-2 w-6 h-6 bg-yellow-400 rounded-full border-2 border-white flex items-center justify-center animate-bounce">
                        <span class="text-xs">✓</span>
                      </div>
                    ` : ''}
                  </div>
                </div>
              `
            }).join('')}

            <!-- Current Position Indicator -->
            ${!isComplete ? `
              <div class="absolute transform -translate-x-1/2 -translate-y-1/2 animate-bounce-slow"
                   style="left: ${progress}%; top: 60px;">
                <div class="text-4xl filter drop-shadow-lg">
                  ${bank.icon}
                </div>
              </div>
            ` : ''}
          </div>

          <!-- Progress Stats -->
          <div class="mt-6 grid grid-cols-3 gap-2 text-center">
            <div class="bg-purple-50 rounded-lg p-2">
              <div class="text-xs text-purple-600 font-semibold">Current</div>
              <div class="text-lg font-bold text-purple-900">¥${bank.current.toLocaleString()}</div>
            </div>
            <div class="bg-pink-50 rounded-lg p-2">
              <div class="text-xs text-pink-600 font-semibold">Progress</div>
              <div class="text-lg font-bold text-pink-900">${Math.round(progress)}%</div>
            </div>
            <div class="bg-green-50 rounded-lg p-2">
              <div class="text-xs text-green-600 font-semibold">Target</div>
              <div class="text-lg font-bold text-green-900">¥${bank.target.toLocaleString()}</div>
            </div>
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
      current: 0,
      transactions: [],
      saveDates: [] // Track dates when money was added
    }

    this.banks.push(newBank)
    this.saveBanks()
    this.hideCreateModal()
    this.render()
  }

  calculateStreak(bank) {
    if (!bank.saveDates || bank.saveDates.length === 0) {
      return { current: 0, longest: 0 }
    }

    // Sort dates in descending order
    const dates = bank.saveDates.map(d => new Date(d).toDateString()).sort((a, b) => new Date(b) - new Date(a))
    const uniqueDates = [...new Set(dates)]

    // Calculate current streak
    let currentStreak = 0
    const today = new Date().toDateString()
    const yesterday = new Date(Date.now() - 86400000).toDateString()

    // Check if saved today or yesterday
    if (uniqueDates[0] === today || uniqueDates[0] === yesterday) {
      currentStreak = 1
      let checkDate = new Date(uniqueDates[0])

      for (let i = 1; i < uniqueDates.length; i++) {
        const prevDate = new Date(checkDate.getTime() - 86400000).toDateString()
        if (uniqueDates[i] === prevDate) {
          currentStreak++
          checkDate = new Date(prevDate)
        } else {
          break
        }
      }
    }

    // Calculate longest streak
    let longestStreak = 0
    let tempStreak = 1

    for (let i = 0; i < uniqueDates.length - 1; i++) {
      const current = new Date(uniqueDates[i])
      const next = new Date(uniqueDates[i + 1])
      const diffDays = Math.floor((current - next) / 86400000)

      if (diffDays === 1) {
        tempStreak++
        longestStreak = Math.max(longestStreak, tempStreak)
      } else {
        tempStreak = 1
      }
    }
    longestStreak = Math.max(longestStreak, tempStreak)

    return { current: currentStreak, longest: longestStreak }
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
      const oldProgress = Math.min(100, (oldAmount / bank.target) * 100)
      const oldStreak = this.calculateStreak(bank)

      bank.current = Math.min(bank.current + amount, bank.target)
      const newProgress = Math.min(100, (bank.current / bank.target) * 100)

      // Track save date for streak
      if (!bank.saveDates) bank.saveDates = []
      bank.saveDates.push(new Date().toISOString())

      const newStreak = this.calculateStreak(bank)

      this.saveBanks()
      this.hideAddMoneyModal()

      // Animate coin drop before re-rendering
      this.animateCoinDrop(this.currentBankId, () => {
        // Shake piggy bank
        this.shakePiggyBank(this.currentBankId)

        // Re-render to update fill level
        this.render()

        // Check for milestone achievements
        const milestones = [25, 50, 75, 100]
        milestones.forEach(milestone => {
          if (oldProgress < milestone && newProgress >= milestone) {
            setTimeout(() => this.celebrateMilestone(this.currentBankId, milestone), 300)
          }
        })

        // Check for streak milestones
        const streakMilestones = [3, 7, 14, 30, 60, 100]
        streakMilestones.forEach(days => {
          if (oldStreak.current < days && newStreak.current >= days) {
            setTimeout(() => this.celebrateStreak(this.currentBankId, days), 800)
          }
        })

        // Show celebration if goal reached
        if (bank.current >= bank.target && oldAmount < bank.target) {
          setTimeout(() => this.showCelebration(bank), 500)
        }
      })
    }
  }

  celebrateStreak(bankId, days) {
    const bankCard = document.getElementById(`bank-${bankId}`)
    if (!bankCard) return

    // Trigger confetti
    this.createConfetti(bankCard)

    // Show streak notification
    const messages = {
      3: "3 Day Streak! 🔥",
      7: "Week Streak! 🔥🔥",
      14: "2 Week Streak! 🔥🔥🔥",
      30: "MONTH STREAK! 🔥🔥🔥🔥",
      60: "2 MONTHS! AMAZING! 🔥🔥🔥🔥🔥",
      100: "100 DAYS! LEGENDARY! 🏆🔥"
    }

    const notification = document.createElement('div')
    notification.className = 'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-orange-500 to-red-500 text-white px-8 py-6 rounded-2xl shadow-2xl z-50 text-2xl font-bold animate-milestone-pop'
    notification.innerHTML = `
      <div class="text-4xl mb-2">🔥</div>
      <div>${messages[days] || `${days} Day Streak!`}</div>
      <div class="text-sm opacity-90 mt-1">Keep it up!</div>
    `
    document.body.appendChild(notification)

    setTimeout(() => {
      notification.remove()
    }, 2500)
  }

  celebrateMilestone(bankId, milestone) {
    const bankCard = document.getElementById(`bank-${bankId}`)
    if (!bankCard) return

    // Trigger confetti
    this.createConfetti(bankCard)

    // Show milestone notification
    const messages = {
      25: "Great start! 🎉",
      50: "Halfway there! 🎯",
      75: "Almost there! 🔥",
      100: "Goal reached! 🏆"
    }

    const notification = document.createElement('div')
    notification.className = 'fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-gradient-to-r from-purple-500 to-pink-500 text-white px-8 py-6 rounded-2xl shadow-2xl z-50 text-2xl font-bold animate-milestone-pop'
    notification.textContent = messages[milestone] || "Milestone reached!"
    document.body.appendChild(notification)

    setTimeout(() => {
      notification.remove()
    }, 2000)
  }

  createConfetti(container) {
    const colors = ['#8B5CF6', '#EC4899', '#F59E0B', '#10B981', '#3B82F6', '#EF4444']
    const shapes = ['🎉', '⭐', '💫', '✨', '🎊', '🌟']

    for (let i = 0; i < 30; i++) {
      setTimeout(() => {
        const confetti = document.createElement('div')
        confetti.className = 'absolute text-2xl animate-confetti pointer-events-none'
        confetti.textContent = shapes[Math.floor(Math.random() * shapes.length)]
        confetti.style.left = `${Math.random() * 100}%`
        confetti.style.top = '-50px'
        confetti.style.animationDelay = `${Math.random() * 0.5}s`
        confetti.style.animationDuration = `${2 + Math.random() * 2}s`
        confetti.style.zIndex = '1000'

        container.appendChild(confetti)

        setTimeout(() => confetti.remove(), 4000)
      }, i * 50)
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
