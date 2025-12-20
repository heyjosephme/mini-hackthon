import { Controller } from "@hotwired/stimulus"

export default class extends Controller {
  static targets = [
    "targetAmount",
    "days",
    "dailySavings",
    "deadlineMode",
    "savingsMode",
    "deadlineTab",
    "savingsTab",
    "results",
    "resultText",
    "productName",
    "progressBar",
    "progressLabel",
    "tip"
  ]

  connect() {
    this.currentMode = "deadline"
    this.selectedProduct = null
  }

  selectProduct(event) {
    const button = event.currentTarget
    const product = button.dataset.product
    const price = parseInt(button.dataset.price)

    this.selectedProduct = product
    this.targetAmountTarget.value = price

    // Visual feedback
    this.element.querySelectorAll('[data-action*="selectProduct"]').forEach(btn => {
      btn.classList.remove('border-purple-500', 'bg-purple-50')
      btn.classList.add('border-gray-200')
    })
    button.classList.remove('border-gray-200')
    button.classList.add('border-purple-500', 'bg-purple-50')

    this.calculate()
  }

  switchMode(event) {
    const mode = event.currentTarget.dataset.mode
    this.currentMode = mode

    if (mode === "deadline") {
      this.deadlineTabTarget.classList.remove('bg-gray-200', 'text-gray-700')
      this.deadlineTabTarget.classList.add('bg-purple-600', 'text-white')
      this.savingsTabTarget.classList.remove('bg-purple-600', 'text-white')
      this.savingsTabTarget.classList.add('bg-gray-200', 'text-gray-700')

      this.deadlineModeTarget.classList.remove('hidden')
      this.savingsModeTarget.classList.add('hidden')
    } else {
      this.savingsTabTarget.classList.remove('bg-gray-200', 'text-gray-700')
      this.savingsTabTarget.classList.add('bg-purple-600', 'text-white')
      this.deadlineTabTarget.classList.remove('bg-purple-600', 'text-white')
      this.deadlineTabTarget.classList.add('bg-gray-200', 'text-gray-700')

      this.savingsModeTarget.classList.remove('hidden')
      this.deadlineModeTarget.classList.add('hidden')
    }

    this.calculate()
  }

  calculate() {
    const targetAmount = parseFloat(this.targetAmountTarget.value)

    if (!targetAmount || targetAmount <= 0) {
      this.resultsTarget.classList.add('hidden')
      return
    }

    if (this.currentMode === "deadline") {
      this.calculateDeadlineMode(targetAmount)
    } else {
      this.calculateSavingsMode(targetAmount)
    }
  }

  calculateDeadlineMode(targetAmount) {
    const days = parseInt(this.daysTarget.value)

    if (!days || days <= 0) {
      this.resultsTarget.classList.add('hidden')
      return
    }

    const dailyAmount = Math.ceil(targetAmount / days)

    this.resultTextTarget.textContent = `Save ¥${dailyAmount.toLocaleString()} per day`
    this.productNameTarget.textContent = this.selectedProduct
      ? `to buy your ${this.selectedProduct} in ${days} days!`
      : `to reach ¥${targetAmount.toLocaleString()} in ${days} days!`

    this.progressLabelTarget.textContent = `${days} days`
    this.progressBarTarget.style.width = "100%"

    this.showTip(dailyAmount, days, targetAmount)
    this.resultsTarget.classList.remove('hidden')
  }

  calculateSavingsMode(targetAmount) {
    const dailySavings = parseFloat(this.dailySavingsTarget.value)

    if (!dailySavings || dailySavings <= 0) {
      this.resultsTarget.classList.add('hidden')
      return
    }

    const days = Math.ceil(targetAmount / dailySavings)

    this.resultTextTarget.textContent = `You'll reach your goal in ${days} days`
    this.productNameTarget.textContent = this.selectedProduct
      ? `saving ¥${dailySavings.toLocaleString()}/day for your ${this.selectedProduct}!`
      : `saving ¥${dailySavings.toLocaleString()}/day to reach ¥${targetAmount.toLocaleString()}!`

    this.progressLabelTarget.textContent = `${days} days`
    this.progressBarTarget.style.width = "100%"

    this.showTip(dailySavings, days, targetAmount)
    this.resultsTarget.classList.remove('hidden')
  }

  showTip(dailyAmount, days, targetAmount) {
    const tips = [
      `That's about ${Math.ceil(days / 7)} weeks of saving. You can do it!`,
      `Try tracking your savings in a jar so you can see your progress!`,
      `Consider doing extra chores or tasks to earn money faster.`,
      `Remember: Every yen counts! Small savings add up to big goals.`,
      `You could reach your goal faster by saving a bit more each day!`
    ]

    if (dailyAmount < 500) {
      this.tipTarget.textContent = "Great plan! This small daily amount is very achievable."
    } else if (dailyAmount < 1000) {
      this.tipTarget.textContent = "That's like skipping one snack or drink per day. You've got this!"
    } else if (dailyAmount < 3000) {
      this.tipTarget.textContent = "Consider finding extra ways to earn money, like helping with chores!"
    } else {
      this.tipTarget.textContent = "This is ambitious! Maybe consider extending your timeline or finding ways to earn more."
    }
  }
}
