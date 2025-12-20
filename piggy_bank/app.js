// State
const state = {
    currentAmount: 0,
    goalAmount: 5000,
    startDate: new Date().toISOString()
};

// DOM Elements
let elements = {};

// Global helper for inline HTML events
window.setAmount = function(amount) {
    if (elements.modalInput) {
        elements.modalInput.value = amount;
        elements.modalInput.focus();
    }
};

// Initialization
function init() {
    // Initialize elements inside init to ensure DOM is ready
    elements = {
        currentAmount: document.getElementById('current-amount'),
        goalAmount: document.getElementById('goal-amount'),
        progressBar: document.getElementById('progress-bar'),
        progressText: document.getElementById('progress-text'),
        percentageText: document.getElementById('percentage-text'),
        stream: document.getElementById('stream'),
        liquid: document.getElementById('liquid'),
        coinsContainer: document.getElementById('coins-container'),
        daysSaving: document.getElementById('days-saving'),
        
        // Buttons
        addBtn: document.getElementById('add-btn'),
        withdrawBtn: document.getElementById('withdraw-btn'),
        editGoalBtn: document.getElementById('edit-goal-btn'),
        
        // Modal
        modal: document.getElementById('input-modal'),
        modalTitle: document.getElementById('modal-title'),
        modalInput: document.getElementById('amount-input'),
        modalConfirm: document.getElementById('modal-confirm'),
        modalCancel: document.getElementById('modal-cancel'),
        quickAddContainer: document.getElementById('quick-add-container')
    };

    console.log('App initialized', elements);

    loadState();
    updateUI(false); // No animation on initial load
    setupEventListeners();
    spawnInitialCoins();
}

// State Management
function loadState() {
    try {
        const saved = localStorage.getItem('piggyBankState');
        if (saved) {
            const parsed = JSON.parse(saved);
            if (parsed && typeof parsed === 'object') {
                state.currentAmount = Number(parsed.currentAmount) || 0;
                state.goalAmount = Number(parsed.goalAmount) || 5000;
                state.startDate = parsed.startDate || new Date().toISOString();
            }
        }
    } catch (e) {
        console.error('Failed to load state', e);
        // Reset to default if corrupt
        state.currentAmount = 0;
        state.goalAmount = 5000;
        state.startDate = new Date().toISOString();
    }
}

function saveState() {
    localStorage.setItem('piggyBankState', JSON.stringify(state));
}

// UI Updates
function updateUI(animate = true) {
    const percentage = Math.min(100, Math.max(0, (state.currentAmount / state.goalAmount) * 100));
    
    // Update Text
    if (animate) {
        animateNumber(elements.currentAmount, parseFloat(elements.currentAmount.dataset.value || 0), state.currentAmount, '$');
        elements.currentAmount.dataset.value = state.currentAmount;
    } else {
        elements.currentAmount.textContent = formatMoney(state.currentAmount);
        elements.currentAmount.dataset.value = state.currentAmount;
    }
    
    elements.goalAmount.textContent = formatMoney(state.goalAmount);
    elements.progressText.textContent = `${percentage.toFixed(1)}%`;
    elements.percentageText.textContent = `${percentage.toFixed(0)}%`;
    
    // Update Progress Bar
    elements.progressBar.style.width = `${percentage}%`;
    
    // Update Liquid Height
    // We map 0-100% to a reasonable visual range (e.g., 10% to 90% of the container to avoid empty/overflow looking bad)
    // Actually, let's go 5% to 95%
    const visualPercentage = percentage === 0 ? 0 : 5 + (percentage * 0.9);
    elements.liquid.style.height = `${visualPercentage}%`;
    
    // Update Days Saving
    const start = new Date(state.startDate);
    const now = new Date();
    const diffTime = Math.abs(now - start);
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24)); 
    elements.daysSaving.textContent = `Days saving: ${diffDays}`;

    // Opacity for percentage text inside pig
    elements.percentageText.style.opacity = percentage > 10 ? 1 : 0;
    
    // Confetti if 100%
    if (percentage >= 100 && animate) {
        triggerConfetti();
    }
}

function formatMoney(amount) {
    return new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(amount);
}

function animateNumber(element, start, end, prefix = '') {
    const duration = 1000;
    const startTime = performance.now();
    
    function update(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Ease out quart
        const ease = 1 - Math.pow(1 - progress, 4);
        
        const current = start + (end - start) * ease;
        element.textContent = prefix + current.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 });
        
        if (progress < 1) {
            requestAnimationFrame(update);
        }
    }
    
    requestAnimationFrame(update);
}

// Interaction
let currentMode = 'add'; // 'add', 'withdraw', 'goal'

function setupEventListeners() {
    elements.addBtn.addEventListener('click', () => openModal('add'));
    elements.withdrawBtn.addEventListener('click', () => openModal('withdraw'));
    elements.editGoalBtn.addEventListener('click', () => openModal('goal'));
    
    elements.modalCancel.addEventListener('click', closeModal);
    elements.modalConfirm.addEventListener('click', handleConfirm);
    
    // Close modal on outside click
    elements.modal.addEventListener('click', (e) => {
        if (e.target === elements.modal) closeModal();
    });

    // Enter key in input
    elements.modalInput.addEventListener('keypress', (e) => {
        if (e.key === 'Enter') handleConfirm();
    });
}

function openModal(mode) {
    console.log('Opening modal', mode);
    currentMode = mode;
    
    // Explicitly handle display
    elements.modal.classList.remove('hidden');
    
    // Force reflow
    void elements.modal.offsetWidth;
    
    elements.modal.classList.remove('opacity-0');
    elements.modal.classList.add('modal-open');
    
    elements.modalInput.value = '';
    
    if (mode === 'add') {
        elements.modalTitle.textContent = 'Add Money';
        elements.modalConfirm.textContent = 'Add';
        elements.modalConfirm.className = 'px-4 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20';
        elements.quickAddContainer.classList.remove('hidden');
    } else if (mode === 'withdraw') {
        elements.modalTitle.textContent = 'Withdraw Money';
        elements.modalConfirm.textContent = 'Withdraw';
        elements.modalConfirm.className = 'px-4 py-3 rounded-xl bg-danger text-white font-semibold hover:bg-red-600 transition-colors shadow-lg shadow-red-500/20';
        elements.quickAddContainer.classList.add('hidden');
    } else if (mode === 'goal') {
        elements.modalTitle.textContent = 'Set Goal';
        elements.modalConfirm.textContent = 'Save Goal';
        elements.modalConfirm.className = 'px-4 py-3 rounded-xl bg-primary text-white font-semibold hover:bg-blue-600 transition-colors shadow-lg shadow-blue-500/20';
        elements.modalInput.value = state.goalAmount;
        elements.quickAddContainer.classList.add('hidden');
    }
    
    elements.modalInput.focus();
}

function closeModal() {
    elements.modal.classList.remove('modal-open');
    elements.modal.classList.add('opacity-0');
    setTimeout(() => {
        elements.modal.classList.add('hidden');
    }, 200);
}

function handleConfirm() {
    const value = parseFloat(elements.modalInput.value);
    
    if (isNaN(value) || value < 0) {
        alert('Please enter a valid amount');
        return;
    }
    
    const prevAmount = state.currentAmount;
    
    if (currentMode === 'add') {
        state.currentAmount += value;
        // Trigger pouring animation
        elements.stream.classList.remove('opacity-0');
        setTimeout(() => {
            elements.stream.classList.add('opacity-0');
        }, 1500);
        spawnCoins(5); // Spawn 5 coins on add
    } else if (currentMode === 'withdraw') {
        if (value > state.currentAmount) {
            alert('Insufficient funds');
            return;
        }
        state.currentAmount -= value;
    } else if (currentMode === 'goal') {
        state.goalAmount = value;
    }
    
    saveState();
    updateUI(true);
    closeModal();
}

// Coin Logic
function spawnCoins(count) {
    for (let i = 0; i < count; i++) {
        setTimeout(() => createCoin(), i * 100);
    }
}

function createCoin() {
    const coin = document.createElement('div');
    coin.className = 'coin';
    
    // Random position within the liquid
    // We want them to float around
    const left = Math.random() * 80 + 10; // 10% to 90%
    const animDuration = 3 + Math.random() * 4; // 3-7s
    
    coin.style.left = `${left}%`;
    coin.style.bottom = '-20px'; // Start from bottom
    coin.style.animation = `floatUp ${animDuration}s ease-out forwards`;
    
    // Dynamic keyframe for this coin to float up and stay? 
    // Actually, let's just make them float up and disappear for the "adding" effect, 
    // or stay if we want to represent density.
    // The brief says "suspended in the liquid".
    // Let's make them float up to a random height and then bob.
    
    // Simplified: Just add them and let CSS float handle the bobbing, but we need to position them randomly.
    coin.style.bottom = `${Math.random() * 80}%`;
    coin.style.animation = `float ${animDuration}s ease-in-out infinite`;
    coin.style.animationDelay = `${Math.random() * -5}s`;
    
    elements.coinsContainer.appendChild(coin);
    
    // Limit total coins
    if (elements.coinsContainer.children.length > 20) {
        elements.coinsContainer.removeChild(elements.coinsContainer.firstChild);
    }
}

function spawnInitialCoins() {
    // Spawn some coins based on percentage
    const percentage = (state.currentAmount / state.goalAmount) * 100;
    const count = Math.min(20, Math.floor(percentage / 5));
    for (let i = 0; i < count; i++) {
        createCoin();
    }
}

// Confetti
function triggerConfetti() {
    // Simple particle explosion
    const colors = ['#FFD700', '#FF3B30', '#34C759', '#0066FF'];
    const count = 100;
    
    for (let i = 0; i < count; i++) {
        const particle = document.createElement('div');
        particle.style.position = 'fixed';
        particle.style.width = '10px';
        particle.style.height = '10px';
        particle.style.backgroundColor = colors[Math.floor(Math.random() * colors.length)];
        particle.style.left = '50%';
        particle.style.top = '50%';
        particle.style.zIndex = '100';
        particle.style.borderRadius = Math.random() > 0.5 ? '50%' : '0';
        document.body.appendChild(particle);
        
        const angle = Math.random() * Math.PI * 2;
        const velocity = 5 + Math.random() * 10;
        const vx = Math.cos(angle) * velocity;
        const vy = Math.sin(angle) * velocity;
        
        let x = window.innerWidth / 2;
        let y = window.innerHeight / 2;
        let opacity = 1;
        
        const animate = () => {
            x += vx;
            y += vy;
            y += 0.5; // Gravity
            opacity -= 0.01;
            
            particle.style.left = `${x}px`;
            particle.style.top = `${y}px`;
            particle.style.opacity = opacity;
            
            if (opacity > 0) {
                requestAnimationFrame(animate);
            } else {
                particle.remove();
            }
        };
        
        requestAnimationFrame(animate);
    }
}

// Run
if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', init);
} else {
    init();
}
