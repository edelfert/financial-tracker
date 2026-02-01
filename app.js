// Financial Tracker Application
// Data structure and state management

const state = {
    profile: {
        age: null,
        retirementAge: 65,
        monthlyIncome: 0,
        houseTarget: 60000
    },
    assets: [],
    debts: [],
    investments: [],
    expenses: [],
    debtStrategy: 'avalanche' // 'avalanche' or 'snowball'
};

// Generate unique IDs
function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

// Format currency
function formatCurrency(amount) {
    return new Intl.NumberFormat('en-US', {
        style: 'currency',
        currency: 'USD',
        minimumFractionDigits: 0,
        maximumFractionDigits: 0
    }).format(amount);
}

// Format percentage
function formatPercent(value) {
    return `${value.toFixed(1)}%`;
}

// ============ LOCAL STORAGE ============

function saveToStorage() {
    localStorage.setItem('financialTrackerData', JSON.stringify(state));
}

function loadFromStorage() {
    const saved = localStorage.getItem('financialTrackerData');
    if (saved) {
        const data = JSON.parse(saved);
        Object.assign(state, data);

        // Update profile inputs
        document.getElementById('age').value = state.profile.age || '';
        document.getElementById('retirement-age').value = state.profile.retirementAge || 65;
        document.getElementById('monthly-income').value = state.profile.monthlyIncome || '';
        document.getElementById('house-target').value = state.profile.houseTarget || '';
    }
}

// ============ PROFILE MANAGEMENT ============

function setupProfileListeners() {
    document.getElementById('age').addEventListener('change', (e) => {
        state.profile.age = parseInt(e.target.value) || null;
        saveToStorage();
        updateAll();
    });

    document.getElementById('retirement-age').addEventListener('change', (e) => {
        state.profile.retirementAge = parseInt(e.target.value) || 65;
        saveToStorage();
        updateAll();
    });

    document.getElementById('monthly-income').addEventListener('change', (e) => {
        state.profile.monthlyIncome = parseFloat(e.target.value) || 0;
        saveToStorage();
        updateAll();
    });

    document.getElementById('house-target').addEventListener('change', (e) => {
        state.profile.houseTarget = parseFloat(e.target.value) || 0;
        saveToStorage();
        updateAll();
    });
}

// ============ MODAL MANAGEMENT ============

function showAddModal(type) {
    const modal = document.getElementById('add-modal');
    const form = document.getElementById('add-form');
    const title = document.getElementById('modal-title');

    form.reset();
    document.getElementById('item-type').value = type;
    document.getElementById('item-id').value = '';

    // Hide all optional fields first
    document.getElementById('category-group').style.display = 'none';
    document.getElementById('interest-group').style.display = 'none';
    document.getElementById('min-payment-group').style.display = 'none';
    document.getElementById('investment-type-group').style.display = 'none';
    document.getElementById('monthly-contribution-group').style.display = 'none';
    document.getElementById('expense-category-group').style.display = 'none';

    // Show relevant fields based on type
    switch (type) {
        case 'asset':
            title.textContent = 'Add Asset';
            document.getElementById('category-group').style.display = 'block';
            break;
        case 'debt':
            title.textContent = 'Add Debt';
            document.getElementById('interest-group').style.display = 'block';
            document.getElementById('min-payment-group').style.display = 'block';
            break;
        case 'investment':
            title.textContent = 'Add Investment';
            document.getElementById('investment-type-group').style.display = 'block';
            document.getElementById('monthly-contribution-group').style.display = 'block';
            break;
        case 'expense':
            title.textContent = 'Add Monthly Expense';
            document.getElementById('expense-category-group').style.display = 'block';
            break;
    }

    modal.classList.add('active');
}

function showEditModal(type, id) {
    showAddModal(type);
    document.getElementById('modal-title').textContent = 'Edit ' + type.charAt(0).toUpperCase() + type.slice(1);
    document.getElementById('item-id').value = id;

    let item;
    switch (type) {
        case 'asset':
            item = state.assets.find(a => a.id === id);
            document.getElementById('item-category').value = item.category || 'other';
            break;
        case 'debt':
            item = state.debts.find(d => d.id === id);
            document.getElementById('item-interest').value = item.interestRate || '';
            document.getElementById('item-min-payment').value = item.minPayment || '';
            break;
        case 'investment':
            item = state.investments.find(i => i.id === id);
            document.getElementById('item-investment-type').value = item.investmentType || 'other';
            document.getElementById('item-monthly-contribution').value = item.monthlyContribution || '';
            break;
        case 'expense':
            item = state.expenses.find(e => e.id === id);
            document.getElementById('item-expense-category').value = item.category || 'other';
            break;
    }

    if (item) {
        document.getElementById('item-name').value = item.name;
        document.getElementById('item-amount').value = item.amount;
    }
}

function closeModal() {
    document.getElementById('add-modal').classList.remove('active');
}

function handleFormSubmit(event) {
    event.preventDefault();

    const type = document.getElementById('item-type').value;
    const id = document.getElementById('item-id').value;
    const name = document.getElementById('item-name').value;
    const amount = parseFloat(document.getElementById('item-amount').value);

    let item = { name, amount };

    switch (type) {
        case 'asset':
            item.category = document.getElementById('item-category').value;
            if (id) {
                const index = state.assets.findIndex(a => a.id === id);
                state.assets[index] = { ...state.assets[index], ...item };
            } else {
                item.id = generateId();
                state.assets.push(item);
            }
            break;
        case 'debt':
            item.interestRate = parseFloat(document.getElementById('item-interest').value) || 0;
            item.minPayment = parseFloat(document.getElementById('item-min-payment').value) || 0;
            if (id) {
                const index = state.debts.findIndex(d => d.id === id);
                state.debts[index] = { ...state.debts[index], ...item };
            } else {
                item.id = generateId();
                state.debts.push(item);
            }
            break;
        case 'investment':
            item.investmentType = document.getElementById('item-investment-type').value;
            item.monthlyContribution = parseFloat(document.getElementById('item-monthly-contribution').value) || 0;
            if (id) {
                const index = state.investments.findIndex(i => i.id === id);
                state.investments[index] = { ...state.investments[index], ...item };
            } else {
                item.id = generateId();
                state.investments.push(item);
            }
            break;
        case 'expense':
            item.category = document.getElementById('item-expense-category').value;
            if (id) {
                const index = state.expenses.findIndex(e => e.id === id);
                state.expenses[index] = { ...state.expenses[index], ...item };
            } else {
                item.id = generateId();
                state.expenses.push(item);
            }
            break;
    }

    saveToStorage();
    closeModal();
    updateAll();
}

function deleteItem(type, id) {
    if (!confirm('Are you sure you want to delete this item?')) return;

    switch (type) {
        case 'asset':
            state.assets = state.assets.filter(a => a.id !== id);
            break;
        case 'debt':
            state.debts = state.debts.filter(d => d.id !== id);
            break;
        case 'investment':
            state.investments = state.investments.filter(i => i.id !== id);
            break;
        case 'expense':
            state.expenses = state.expenses.filter(e => e.id !== id);
            break;
    }

    saveToStorage();
    updateAll();
}

// ============ CALCULATIONS ============

function getTotalAssets() {
    return state.assets.reduce((sum, a) => sum + a.amount, 0);
}

function getTotalDebts() {
    return state.debts.reduce((sum, d) => sum + d.amount, 0);
}

function getTotalInvestments() {
    return state.investments.reduce((sum, i) => sum + i.amount, 0);
}

function getTotalExpenses() {
    return state.expenses.reduce((sum, e) => sum + e.amount, 0);
}

function getNetWorth() {
    return getTotalAssets() + getTotalInvestments() - getTotalDebts();
}

function getEmergencySavings() {
    return state.assets
        .filter(a => a.category === 'emergency_savings')
        .reduce((sum, a) => sum + a.amount, 0);
}

function getHouseDownPaymentSavings() {
    return state.assets
        .filter(a => a.category === 'house_downpayment')
        .reduce((sum, a) => sum + a.amount, 0);
}

function getRetirementSavings() {
    return state.investments
        .filter(i => i.investmentType?.startsWith('retirement'))
        .reduce((sum, i) => sum + i.amount, 0);
}

function getMonthlyRetirementContributions() {
    return state.investments
        .filter(i => i.investmentType?.startsWith('retirement'))
        .reduce((sum, i) => sum + (i.monthlyContribution || 0), 0);
}

function getCashFlow() {
    const income = state.profile.monthlyIncome || 0;
    const expenses = getTotalExpenses();
    const debtPayments = state.debts.reduce((sum, d) => sum + (d.minPayment || 0), 0);
    return income - expenses - debtPayments;
}

function getSavingsRate() {
    const income = state.profile.monthlyIncome || 0;
    if (income === 0) return 0;
    const cashFlow = getCashFlow();
    return (cashFlow / income) * 100;
}

// ============ RETIREMENT ANALYSIS ============

function analyzeRetirement() {
    const age = state.profile.age;
    const retirementAge = state.profile.retirementAge || 65;
    const currentSavings = getRetirementSavings();
    const monthlyContribution = getMonthlyRetirementContributions();

    if (!age) {
        return { status: 'unknown', message: 'Enter your age to see retirement analysis' };
    }

    const yearsToRetirement = retirementAge - age;
    if (yearsToRetirement <= 0) {
        return { status: 'retired', message: 'You\'ve reached retirement age!' };
    }

    // Simple retirement calculation assumptions:
    // - 7% average annual return
    // - Need 25x annual expenses for retirement (4% rule)
    const annualExpenses = getTotalExpenses() * 12;
    const targetRetirement = annualExpenses * 25;

    // Future value calculation with monthly contributions
    const monthlyRate = 0.07 / 12;
    const months = yearsToRetirement * 12;

    // FV = PV(1+r)^n + PMT * ((1+r)^n - 1) / r
    const futureValue = currentSavings * Math.pow(1 + monthlyRate, months) +
        monthlyContribution * (Math.pow(1 + monthlyRate, months) - 1) / monthlyRate;

    const progress = targetRetirement > 0 ? (futureValue / targetRetirement) * 100 : 0;

    // Calculate required monthly savings to reach target
    const requiredFV = targetRetirement;
    const currentFV = currentSavings * Math.pow(1 + monthlyRate, months);
    const neededFromContributions = requiredFV - currentFV;
    const requiredMonthly = neededFromContributions > 0
        ? neededFromContributions / ((Math.pow(1 + monthlyRate, months) - 1) / monthlyRate)
        : 0;

    let status, message;
    if (progress >= 100) {
        status = 'on_track';
        message = `On track to retire by ${retirementAge}! Projected: ${formatCurrency(futureValue)}`;
    } else if (progress >= 75) {
        status = 'close';
        message = `${formatPercent(progress)} to goal. Increase contributions by ${formatCurrency(requiredMonthly - monthlyContribution)}/mo`;
    } else {
        status = 'behind';
        message = `${formatPercent(progress)} to goal. Need ${formatCurrency(requiredMonthly)}/mo to retire by ${retirementAge}`;
    }

    return {
        status,
        message,
        progress: Math.min(progress, 100),
        futureValue,
        targetRetirement,
        requiredMonthly,
        currentContribution: monthlyContribution
    };
}

// ============ DEBT STRATEGY ============

function setDebtStrategy(strategy) {
    state.debtStrategy = strategy;
    saveToStorage();

    document.getElementById('avalanche-btn').classList.toggle('active', strategy === 'avalanche');
    document.getElementById('snowball-btn').classList.toggle('active', strategy === 'snowball');

    updateDebtStrategy();
}

function updateDebtStrategy() {
    const section = document.getElementById('debt-strategy-section');
    const list = document.getElementById('debt-payoff-order');

    if (state.debts.length === 0) {
        section.style.display = 'none';
        return;
    }

    section.style.display = 'block';

    let sortedDebts;
    if (state.debtStrategy === 'avalanche') {
        // Highest interest first
        sortedDebts = [...state.debts].sort((a, b) => (b.interestRate || 0) - (a.interestRate || 0));
    } else {
        // Smallest balance first
        sortedDebts = [...state.debts].sort((a, b) => a.amount - b.amount);
    }

    list.innerHTML = sortedDebts.map((debt, index) => `
        <div class="debt-order-item">
            <div class="debt-order-number">${index + 1}</div>
            <div class="debt-order-info">
                <div class="debt-order-name">${debt.name}</div>
                <div class="debt-order-details">
                    ${formatCurrency(debt.amount)} at ${debt.interestRate || 0}% APR
                </div>
            </div>
        </div>
    `).join('');
}

// ============ SUGGESTIONS ENGINE ============

function generateSuggestions() {
    const suggestions = [];
    const monthlyExpenses = getTotalExpenses();
    const emergencySavings = getEmergencySavings();
    const houseSavings = getHouseDownPaymentSavings();
    const cashFlow = getCashFlow();
    const income = state.profile.monthlyIncome || 0;
    const savingsRate = getSavingsRate();
    const totalDebts = getTotalDebts();
    const retirementAnalysis = analyzeRetirement();

    // High-interest debt warning
    const highInterestDebts = state.debts.filter(d => d.interestRate > 15);
    if (highInterestDebts.length > 0) {
        const highest = highInterestDebts.sort((a, b) => b.interestRate - a.interestRate)[0];
        suggestions.push({
            priority: 'high',
            icon: '🚨',
            title: 'High-Interest Debt Alert',
            description: `${highest.name} has ${highest.interestRate}% APR. Prioritize paying this off - high interest debt grows quickly and eats into your wealth.`
        });
    }

    // Emergency fund check
    if (monthlyExpenses > 0) {
        const monthsOfExpenses = emergencySavings / monthlyExpenses;
        if (monthsOfExpenses < 1) {
            suggestions.push({
                priority: 'high',
                icon: '⚠️',
                title: 'Build Emergency Fund',
                description: `You have ${monthsOfExpenses.toFixed(1)} months of expenses saved. Aim for at least 3 months (${formatCurrency(monthlyExpenses * 3)}) before investing heavily.`
            });
        } else if (monthsOfExpenses < 3) {
            suggestions.push({
                priority: 'medium',
                icon: '📊',
                title: 'Grow Emergency Fund',
                description: `You have ${monthsOfExpenses.toFixed(1)} months saved. ${formatCurrency((3 - monthsOfExpenses) * monthlyExpenses)} more to reach 3-month goal.`
            });
        } else if (monthsOfExpenses < 6) {
            suggestions.push({
                priority: 'low',
                icon: '✨',
                title: 'Emergency Fund Progress',
                description: `Great job! You have ${monthsOfExpenses.toFixed(1)} months saved. Consider building to 6 months (${formatCurrency(monthlyExpenses * 6)}) for extra security.`
            });
        }
    }

    // Savings rate check
    if (income > 0) {
        if (savingsRate < 0) {
            suggestions.push({
                priority: 'high',
                icon: '📉',
                title: 'Spending Exceeds Income',
                description: `You're spending ${formatCurrency(Math.abs(cashFlow))} more than you earn monthly. Review expenses or find ways to increase income.`
            });
        } else if (savingsRate < 10) {
            suggestions.push({
                priority: 'medium',
                icon: '💰',
                title: 'Increase Savings Rate',
                description: `Your savings rate is ${formatPercent(savingsRate)}. Financial experts recommend saving at least 15-20% of income for long-term wealth building.`
            });
        } else if (savingsRate >= 20) {
            suggestions.push({
                priority: 'low',
                icon: '🎯',
                title: 'Excellent Savings Rate',
                description: `You're saving ${formatPercent(savingsRate)} of your income. Keep it up! Consider maxing out tax-advantaged retirement accounts.`
            });
        }
    }

    // Debt-to-income ratio
    if (income > 0 && totalDebts > 0) {
        const monthlyDebtPayments = state.debts.reduce((sum, d) => sum + (d.minPayment || 0), 0);
        const dti = (monthlyDebtPayments / income) * 100;
        if (dti > 36) {
            suggestions.push({
                priority: 'high',
                icon: '⚖️',
                title: 'High Debt-to-Income Ratio',
                description: `${formatPercent(dti)} of your income goes to debt. Lenders prefer under 36%. Focus on debt paydown before taking on more.`
            });
        } else if (dti > 28) {
            suggestions.push({
                priority: 'medium',
                icon: '📋',
                title: 'Moderate Debt Load',
                description: `${formatPercent(dti)} of income goes to debt. Consider paying extra on highest-interest debts to reduce this.`
            });
        }
    }

    // Retirement suggestions
    if (retirementAnalysis.status === 'behind') {
        suggestions.push({
            priority: 'high',
            icon: '🏦',
            title: 'Boost Retirement Savings',
            description: retirementAnalysis.message
        });
    } else if (retirementAnalysis.status === 'close') {
        suggestions.push({
            priority: 'medium',
            icon: '📈',
            title: 'Retirement Progress',
            description: retirementAnalysis.message
        });
    } else if (retirementAnalysis.status === 'on_track') {
        suggestions.push({
            priority: 'low',
            icon: '✅',
            title: 'Retirement On Track',
            description: retirementAnalysis.message
        });
    }

    // House down payment progress
    if (state.profile.houseTarget > 0) {
        const progress = (houseSavings / state.profile.houseTarget) * 100;
        if (progress < 100 && progress > 0) {
            const remaining = state.profile.houseTarget - houseSavings;
            const monthsToGoal = cashFlow > 0 ? Math.ceil(remaining / cashFlow) : Infinity;
            suggestions.push({
                priority: progress < 50 ? 'medium' : 'low',
                icon: '🏠',
                title: 'House Down Payment Progress',
                description: `${formatPercent(progress)} saved (${formatCurrency(houseSavings)} of ${formatCurrency(state.profile.houseTarget)}). ${monthsToGoal < Infinity ? `${monthsToGoal} months to goal at current savings rate.` : ''}`
            });
        }
    }

    // Investment diversification check
    const retirementInvestments = getRetirementSavings();
    const totalInvestments = getTotalInvestments();
    if (totalInvestments > 0 && state.profile.age) {
        const stockAllocation = 110 - state.profile.age; // Rule of 110
        suggestions.push({
            priority: 'low',
            icon: '📊',
            title: 'Investment Allocation Tip',
            description: `At age ${state.profile.age}, a common guideline suggests ${stockAllocation}% stocks, ${100 - stockAllocation}% bonds. Review your allocation periodically.`
        });
    }

    // No income set
    if (!income || income === 0) {
        suggestions.push({
            priority: 'medium',
            icon: '💵',
            title: 'Set Your Income',
            description: 'Add your monthly income to get personalized savings rate and cash flow analysis.'
        });
    }

    // No expenses
    if (state.expenses.length === 0) {
        suggestions.push({
            priority: 'medium',
            icon: '📝',
            title: 'Track Your Expenses',
            description: 'Add your monthly expenses to see emergency fund goals and identify savings opportunities.'
        });
    }

    return suggestions.sort((a, b) => {
        const priorityOrder = { high: 0, medium: 1, low: 2 };
        return priorityOrder[a.priority] - priorityOrder[b.priority];
    });
}

// ============ UI UPDATES ============

function renderList(listId, items, type) {
    const list = document.getElementById(listId);

    if (items.length === 0) {
        list.innerHTML = '<p class="empty-state">No items added yet</p>';
        return;
    }

    list.innerHTML = items.map(item => {
        let details = '';
        let amountClass = '';

        switch (type) {
            case 'asset':
                const categoryLabels = {
                    emergency_savings: 'Emergency Savings',
                    house_downpayment: 'House Down Payment',
                    checking: 'Checking',
                    savings: 'Savings',
                    other: 'Other'
                };
                details = categoryLabels[item.category] || '';
                break;
            case 'debt':
                details = `${item.interestRate || 0}% APR • Min: ${formatCurrency(item.minPayment || 0)}/mo`;
                amountClass = 'debt';
                break;
            case 'investment':
                const typeLabels = {
                    retirement_401k: '401(k)',
                    retirement_ira: 'IRA',
                    retirement_roth: 'Roth IRA',
                    brokerage: 'Brokerage',
                    crypto: 'Crypto',
                    real_estate: 'Real Estate',
                    other: 'Other'
                };
                details = typeLabels[item.investmentType] || '';
                if (item.monthlyContribution > 0) {
                    details += ` • +${formatCurrency(item.monthlyContribution)}/mo`;
                }
                break;
            case 'expense':
                const expenseLabels = {
                    housing: 'Housing',
                    utilities: 'Utilities',
                    food: 'Food',
                    transportation: 'Transportation',
                    insurance: 'Insurance',
                    healthcare: 'Healthcare',
                    entertainment: 'Entertainment',
                    subscriptions: 'Subscriptions',
                    debt_payment: 'Debt Payment',
                    other: 'Other'
                };
                details = expenseLabels[item.category] || '';
                break;
        }

        return `
            <div class="item">
                <div class="item-info">
                    <div class="item-name">${item.name}</div>
                    ${details ? `<div class="item-details">${details}</div>` : ''}
                </div>
                <span class="item-amount ${amountClass}">${formatCurrency(item.amount)}</span>
                <div class="item-actions">
                    <button class="btn-icon" onclick="showEditModal('${type}', '${item.id}')" title="Edit">✏️</button>
                    <button class="btn-icon delete" onclick="deleteItem('${type}', '${item.id}')" title="Delete">🗑️</button>
                </div>
            </div>
        `;
    }).join('');
}

function updateDashboard() {
    const netWorth = getNetWorth();
    const totalExpenses = getTotalExpenses();
    const cashFlow = getCashFlow();
    const savingsRate = getSavingsRate();

    document.getElementById('net-worth').textContent = formatCurrency(netWorth);
    document.getElementById('net-worth').className = `stat-value ${netWorth >= 0 ? 'positive' : 'negative'}`;

    document.getElementById('total-expenses').textContent = formatCurrency(totalExpenses);

    document.getElementById('cash-flow').textContent = formatCurrency(cashFlow);
    document.getElementById('cash-flow').className = `stat-value ${cashFlow >= 0 ? 'positive' : 'negative'}`;

    document.getElementById('savings-rate').textContent = formatPercent(savingsRate);
    document.getElementById('savings-rate').className = `stat-value ${savingsRate >= 15 ? 'positive' : savingsRate < 0 ? 'negative' : ''}`;
}

function updateGoals() {
    const monthlyExpenses = getTotalExpenses();
    const emergencySavings = getEmergencySavings();
    const houseSavings = getHouseDownPaymentSavings();

    // Emergency Fund - 3 months
    const target3mo = monthlyExpenses * 3;
    const progress3mo = target3mo > 0 ? Math.min((emergencySavings / target3mo) * 100, 100) : 0;
    document.getElementById('emergency-3mo-progress').style.width = `${progress3mo}%`;
    document.getElementById('emergency-3mo-progress').className = `progress-fill ${progress3mo >= 100 ? 'complete' : ''}`;
    document.getElementById('emergency-3mo-status').textContent = `${formatCurrency(emergencySavings)} / ${formatCurrency(target3mo)}`;

    // Emergency Fund - 6 months
    const target6mo = monthlyExpenses * 6;
    const progress6mo = target6mo > 0 ? Math.min((emergencySavings / target6mo) * 100, 100) : 0;
    document.getElementById('emergency-6mo-progress').style.width = `${progress6mo}%`;
    document.getElementById('emergency-6mo-progress').className = `progress-fill ${progress6mo >= 100 ? 'complete' : ''}`;
    document.getElementById('emergency-6mo-status').textContent = `${formatCurrency(emergencySavings)} / ${formatCurrency(target6mo)}`;

    // House Down Payment
    const houseTarget = state.profile.houseTarget || 0;
    const houseProgress = houseTarget > 0 ? Math.min((houseSavings / houseTarget) * 100, 100) : 0;
    document.getElementById('house-progress').style.width = `${houseProgress}%`;
    document.getElementById('house-progress').className = `progress-fill ${houseProgress >= 100 ? 'complete' : ''}`;
    document.getElementById('house-status').textContent = `${formatCurrency(houseSavings)} / ${formatCurrency(houseTarget)}`;

    // Retirement
    const retirement = analyzeRetirement();
    const retirementProgress = retirement.progress || 0;
    document.getElementById('retirement-progress').style.width = `${retirementProgress}%`;
    document.getElementById('retirement-progress').className = `progress-fill ${
        retirement.status === 'on_track' ? 'complete' :
        retirement.status === 'close' ? 'warning' :
        retirement.status === 'behind' ? 'danger' : ''
    }`;
    document.getElementById('retirement-status').textContent = retirement.message;
}

function updateSuggestions() {
    const suggestions = generateSuggestions();
    const list = document.getElementById('suggestions-list');

    if (suggestions.length === 0) {
        list.innerHTML = '<p class="no-suggestions">Add your financial data to get personalized suggestions.</p>';
        return;
    }

    list.innerHTML = suggestions.map(s => `
        <div class="suggestion-item priority-${s.priority}">
            <span class="suggestion-icon">${s.icon}</span>
            <div class="suggestion-content">
                <div class="suggestion-title">${s.title}</div>
                <div class="suggestion-description">${s.description}</div>
            </div>
        </div>
    `).join('');
}

function updateTotals() {
    document.getElementById('assets-total').textContent = formatCurrency(getTotalAssets());
    document.getElementById('debts-total').textContent = formatCurrency(getTotalDebts());
    document.getElementById('investments-total').textContent = formatCurrency(getTotalInvestments());
    document.getElementById('expenses-total').textContent = formatCurrency(getTotalExpenses());
}

function updateAll() {
    renderList('assets-list', state.assets, 'asset');
    renderList('debts-list', state.debts, 'debt');
    renderList('investments-list', state.investments, 'investment');
    renderList('expenses-list', state.expenses, 'expense');

    updateTotals();
    updateDashboard();
    updateGoals();
    updateSuggestions();
    updateDebtStrategy();
}

// ============ INITIALIZATION ============

document.addEventListener('DOMContentLoaded', () => {
    loadFromStorage();
    setupProfileListeners();
    updateAll();

    // Close modal on backdrop click
    document.getElementById('add-modal').addEventListener('click', (e) => {
        if (e.target.id === 'add-modal') {
            closeModal();
        }
    });

    // Close modal on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            closeModal();
        }
    });
});
