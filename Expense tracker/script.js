
const CATEGORIES = {
    expense: ['Food & Dining', 'Rent & Housing', 'Transportation', 'Utilities', 'Entertainment', 'Healthcare', 'Shopping', 'Other'],
    income: ['Salary', 'Freelance', 'Business', 'Investments', 'Gift / Bonus', 'Other']
};

// Initialize Demo Data
function initDemoData() {
    let users = JSON.parse(localStorage.getItem('pet_users') || '[]');

    if (!users.find(u => u.email === 'demo@tracker.com')) {
        const demoUser = {
            id: 'u_demo',
            name: 'Demo User',
            email: 'demo@tracker.com',
            password: 'demo123'
        };

        users.push(demoUser);
        localStorage.setItem('pet_users', JSON.stringify(users));

        const today = new Date().toISOString().split('T')[0];

        const sampleTx = [
            { id: 't1', userId: 'u_demo', type: 'income', amount: 4500, category: 'Salary', date: today, description: 'Monthly Software Salary' },
            { id: 't2', userId: 'u_demo', type: 'expense', amount: 1200, category: 'Rent & Housing', date: today, description: 'Apartment Monthly Rent' },
            { id: 't3', userId: 'u_demo', type: 'expense', amount: 340, category: 'Food & Dining', date: today, description: 'Weekly Supermarket Groceries' },
            { id: 't4', userId: 'u_demo', type: 'expense', amount: 110, category: 'Utilities', date: today, description: 'Electricity & Fiber Internet' },
            { id: 't5', userId: 'u_demo', type: 'income', amount: 600, category: 'Freelance', date: today, description: 'UI Design Consultation' }
        ];

        localStorage.setItem('pet_transactions', JSON.stringify(sampleTx));
    }
}

// Authentication
function switchAuthTab(tab) {
    const loginForm = document.getElementById('login-form');
    const regForm = document.getElementById('register-form');
    const tabLogin = document.getElementById('tab-login');
    const tabReg = document.getElementById('tab-register');

    document.getElementById('auth-alert').classList.add('hidden');

    if (tab === 'login') {
        loginForm.classList.remove('hidden');
        regForm.classList.add('hidden');
        tabLogin.classList.add('tab-active');
        tabLogin.classList.remove('text-slate-500');
        tabReg.classList.remove('tab-active');
        tabReg.classList.add('text-slate-500');
    } else {
        loginForm.classList.add('hidden');
        regForm.classList.remove('hidden');
        tabReg.classList.add('tab-active');
        tabReg.classList.remove('text-slate-500');
        tabLogin.classList.remove('tab-active');
        tabLogin.classList.add('text-slate-500');
    }
}

function showAuthAlert(msg, isError = true) {
    const el = document.getElementById('auth-alert');
    el.textContent = msg;

    el.className = `mb-4 p-3 rounded-lg text-sm ${
        isError
            ? 'bg-rose-50 text-rose-700 border border-rose-200'
            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
    }`;

    el.classList.remove('hidden');
}

function handleRegister(e) {
    e.preventDefault();

    const name = document.getElementById('reg-name').value.trim();
    const email = document.getElementById('reg-email').value.trim().toLowerCase();
    const password = document.getElementById('reg-password').value;

    const users = JSON.parse(localStorage.getItem('pet_users') || '[]');

    if (users.some(u => u.email === email)) {
        return showAuthAlert('An account with this email already exists.');
    }

    const newUser = {
        id: 'u_' + Date.now(),
        name,
        email,
        password
    };

    users.push(newUser);
    localStorage.setItem('pet_users', JSON.stringify(users));

    showAuthAlert('Account created successfully! Please log in.', false);

    e.target.reset();
    switchAuthTab('login');

    document.getElementById('login-email').value = email;
}

function handleLogin(e) {
    e.preventDefault();

    const email = document.getElementById('login-email').value.trim().toLowerCase();
    const password = document.getElementById('login-password').value;

    const users = JSON.parse(localStorage.getItem('pet_users') || '[]');

    const user = users.find(u => u.email === email && u.password === password);

    if (!user) {
        return showAuthAlert('Invalid email or password.');
    }

    sessionStorage.setItem('pet_current_user', JSON.stringify(user));
    enterApp();
}

function handleLogout() {
    sessionStorage.removeItem('pet_current_user');

    document.getElementById('app-view').classList.add('hidden');
    document.getElementById('auth-view').classList.remove('hidden');
    document.getElementById('login-form').reset();
}

function getCurrentUser() {
    return JSON.parse(sessionStorage.getItem('pet_current_user') || 'null');
}

// Profile Management
function openProfileModal() {
    const user = getCurrentUser();

    if (!user) return;

    document.getElementById('prof-name').value = user.name;
    document.getElementById('prof-email').value = user.email;
    document.getElementById('prof-password').value = '';

    document.getElementById('profile-modal').classList.remove('hidden');
}

function closeProfileModal() {
    document.getElementById('profile-modal').classList.add('hidden');
}

function handleUpdateProfile(e) {
    e.preventDefault();

    const user = getCurrentUser();

    const newName = document.getElementById('prof-name').value.trim();
    const newEmail = document.getElementById('prof-email').value.trim().toLowerCase();
    const newPass = document.getElementById('prof-password').value;

    let users = JSON.parse(localStorage.getItem('pet_users') || '[]');

    const idx = users.findIndex(u => u.id === user.id);

    if (idx !== -1) {
        users[idx].name = newName;
        users[idx].email = newEmail;

        if (newPass) {
            users[idx].password = newPass;
        }

        localStorage.setItem('pet_users', JSON.stringify(users));

        sessionStorage.setItem('pet_current_user', JSON.stringify(users[idx]));

        document.getElementById('nav-user-name').textContent = newName;
    }

    closeProfileModal();
}

// Transaction Category Options
function updateCategoryOptions(selectedCat = null) {
    const type = document.getElementById('tx-type').value;
    const select = document.getElementById('tx-category');

    select.innerHTML = CATEGORIES[type]
        .map(c => `<option value="${c}">${c}</option>`)
        .join('');

    if (selectedCat && CATEGORIES[type].includes(selectedCat)) {
        select.value = selectedCat;
    }
}

// Add and Update Transactions
function handleSaveTransaction(e) {
    e.preventDefault();

    const user = getCurrentUser();

    const id = document.getElementById('tx-id').value;
    const type = document.getElementById('tx-type').value;
    const amount = parseFloat(document.getElementById('tx-amount').value);
    const category = document.getElementById('tx-category').value;
    const date = document.getElementById('tx-date').value;
    const description = document.getElementById('tx-desc').value.trim();

    let allTx = JSON.parse(localStorage.getItem('pet_transactions') || '[]');

    if (id) {
        const idx = allTx.findIndex(t => t.id === id && t.userId === user.id);

        if (idx !== -1) {
            allTx[idx] = {
                ...allTx[idx],
                type,
                amount,
                category,
                date,
                description
            };
        }
    } else {
        allTx.unshift({
            id: 'tx_' + Date.now(),
            userId: user.id,
            type,
            amount,
            category,
            date,
            description
        });
    }

    localStorage.setItem('pet_transactions', JSON.stringify(allTx));

    resetTransactionForm();
    renderDashboard();
}

// Edit Transaction
function editTransaction(id) {
    const user = getCurrentUser();

    const allTx = JSON.parse(localStorage.getItem('pet_transactions') || '[]');

    const tx = allTx.find(t => t.id === id && t.userId === user.id);

    if (!tx) return;

    document.getElementById('tx-id').value = tx.id;
    document.getElementById('tx-type').value = tx.type;

    updateCategoryOptions(tx.category);

    document.getElementById('tx-amount').value = tx.amount;
    document.getElementById('tx-date').value = tx.date;
    document.getElementById('tx-desc').value = tx.description;

    document.getElementById('form-title').textContent = 'Edit Transaction';

    document.getElementById('tx-submit-btn').innerHTML =
        '<i class="fa-solid fa-check mr-1"></i> Update Transaction';

    document.getElementById('cancel-edit-btn').classList.remove('hidden');
}

// Delete Transaction
function deleteTransaction(id) {
    if (!confirm('Are you sure you want to delete this transaction?')) return;

    const user = getCurrentUser();

    let allTx = JSON.parse(localStorage.getItem('pet_transactions') || '[]');

    allTx = allTx.filter(t => !(t.id === id && t.userId === user.id));

    localStorage.setItem('pet_transactions', JSON.stringify(allTx));

    renderDashboard();
}

// Reset Transaction Form
function resetTransactionForm() {
    document.getElementById('transaction-form').reset();

    document.getElementById('tx-id').value = '';
    document.getElementById('tx-type').value = 'expense';

    updateCategoryOptions();

    document.getElementById('tx-date').value =
        new Date().toISOString().split('T')[0];

    document.getElementById('form-title').textContent = 'Add New Transaction';

    document.getElementById('tx-submit-btn').innerHTML =
        '<i class="fa-solid fa-plus mr-1"></i> Save Transaction';

    document.getElementById('cancel-edit-btn').classList.add('hidden');
}

// Clear Filters
function clearFilters() {
    document.getElementById('filter-search').value = '';
    document.getElementById('filter-start').value = '';
    document.getElementById('filter-end').value = '';

    renderDashboard();
}

// Render Dashboard
function renderDashboard() {
    const user = getCurrentUser();

    if (!user) return;

    const allTx = JSON.parse(localStorage.getItem('pet_transactions') || '[]');

    const userTx = allTx.filter(t => t.userId === user.id);

    // Calculate Totals
    const totalIncome = userTx
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);

    const totalExpense = userTx
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);

    const balance = totalIncome - totalExpense;

    document.getElementById('stat-income').textContent =
        `$${totalIncome.toFixed(2)}`;

    document.getElementById('stat-expense').textContent =
        `$${totalExpense.toFixed(2)}`;

    const balEl = document.getElementById('stat-balance');

    balEl.textContent =
        `${balance < 0 ? '-' : ''}$${Math.abs(balance).toFixed(2)}`;

    balEl.className =
        `text-3xl font-bold mt-1 ${balance < 0 ? 'text-rose-600' : 'text-slate-900'}`;

    // Category Summary
    const summaryContainer = document.getElementById('category-summary-list');

    const expensesOnly = userTx.filter(t => t.type === 'expense');

    if (expensesOnly.length === 0) {
        summaryContainer.innerHTML =
            `<p class="text-sm text-slate-400 text-center py-8">No expense records yet. Add an expense to see category insights.</p>`;
    } else {
        const catTotals = {};

        expensesOnly.forEach(t => {
            catTotals[t.category] = (catTotals[t.category] || 0) + t.amount;
        });

        const sortedCats = Object.entries(catTotals).sort((a, b) => b[1] - a[1]);

        summaryContainer.innerHTML = sortedCats.map(([cat, amt]) => {
            const pct = totalExpense > 0
                ? Math.round((amt / totalExpense) * 100)
                : 0;

            return `
                <div>
                    <div class="flex justify-between text-xs font-semibold mb-1">
                        <span class="text-slate-700">${cat}</span>
                        <span class="text-slate-600">$${amt.toFixed(2)} (${pct}%)</span>
                    </div>

                    <div class="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden">
                        <div class="bg-teal-600 h-2.5 rounded-full" style="width: ${pct}%"></div>
                    </div>
                </div>
            `;
        }).join('');
    }

    // Search and Date Filters
    const searchQ = document.getElementById('filter-search').value.trim().toLowerCase();

    const startDate = document.getElementById('filter-start').value;
    const endDate = document.getElementById('filter-end').value;

    const filteredTx = userTx.filter(t => {
        const matchesSearch =
            !searchQ ||
            t.description.toLowerCase().includes(searchQ) ||
            t.category.toLowerCase().includes(searchQ);

        const matchesStart = !startDate || t.date >= startDate;
        const matchesEnd = !endDate || t.date <= endDate;

        return matchesSearch && matchesStart && matchesEnd;
    }).sort((a, b) => b.date.localeCompare(a.date));

    const tbody = document.getElementById('transaction-table-body');

    if (filteredTx.length === 0) {
        tbody.innerHTML =
            `<tr><td colspan="6" class="py-8 text-center text-slate-400">No matching transactions found.</td></tr>`;
    } else {
        tbody.innerHTML = filteredTx.map(t => `
            <tr class="hover:bg-slate-50/80 transition">
                <td class="py-3.5 px-6 text-slate-600 whitespace-nowrap">${t.date}</td>

                <td class="py-3.5 px-6 font-medium text-slate-900">${t.description}</td>

                <td class="py-3.5 px-6">
                    <span class="inline-block bg-slate-100 text-slate-700 text-xs font-medium px-2.5 py-1 rounded-md">${t.category}</span>
                </td>

                <td class="py-3.5 px-6">
                    <span class="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-0.5 rounded-full ${t.type === 'income' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-700'}">
                        ${t.type === 'income' ? 'Income' : 'Expense'}
                    </span>
                </td>

                <td class="py-3.5 px-6 text-right font-bold ${t.type === 'income' ? 'text-emerald-600' : 'text-rose-600'}">
                    ${t.type === 'income' ? '+' : '-'}$${t.amount.toFixed(2)}
                </td>

                <td class="py-3.5 px-6 text-center whitespace-nowrap space-x-2">
                    <button onclick="editTransaction('${t.id}')" class="text-slate-400 hover:text-teal-600 p-1" title="Edit (US06)">
                        <i class="fa-solid fa-pen-to-square"></i>
                    </button>

                    <button onclick="deleteTransaction('${t.id}')" class="text-slate-400 hover:text-rose-600 p-1" title="Delete (US07)">
                        <i class="fa-solid fa-trash-can"></i>
                    </button>
                </td>
            </tr>
        `).join('');
    }
}

// Enter Application
function enterApp() {
    const user = getCurrentUser();

    if (!user) return;

    document.getElementById('nav-user-name').textContent = user.name;

    document.getElementById('auth-view').classList.add('hidden');
    document.getElementById('app-view').classList.remove('hidden');

    resetTransactionForm();
    renderDashboard();
}

// Application Startup
initDemoData();

if (getCurrentUser()) {
    enterApp();
}
