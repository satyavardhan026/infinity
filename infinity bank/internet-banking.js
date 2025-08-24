// Internet Banking Dashboard System for Infinity Bank
class InternetBankingDashboard {
    constructor() {
        this.currentUser = null;
        this.accountBalance = 245680.50;
        this.balanceVisible = true;
        this.currentSection = 'dashboard';
        this.sessionStartTime = new Date();
        
        // Sample data for demonstration
        this.sampleData = {
            accounts: [
                {
                    type: 'Savings Account',
                    number: '****1234',
                    balance: 245680.50,
                    status: 'Active'
                },
                {
                    type: 'Current Account',
                    number: '****5678',
                    balance: 89543.20,
                    status: 'Active'
                },
                {
                    type: 'Fixed Deposit',
                    number: '****9012',
                    balance: 500000.00,
                    status: 'Active'
                }
            ],
            transactions: [
                {
                    date: '2024-08-16',
                    description: 'Salary Credit',
                    type: 'credit',
                    amount: 75000.00,
                    balance: 245680.50
                },
                {
                    date: '2024-08-15',
                    description: 'Online Shopping - Amazon',
                    type: 'debit',
                    amount: 2500.00,
                    balance: 170680.50
                },
                {
                    date: '2024-08-14',
                    description: 'UPI Transfer to John Doe',
                    type: 'debit',
                    amount: 5000.00,
                    balance: 173180.50
                },
                {
                    date: '2024-08-13',
                    description: 'Dividend Credit',
                    type: 'credit',
                    amount: 3500.00,
                    balance: 178180.50
                },
                {
                    date: '2024-08-12',
                    description: 'Electricity Bill Payment',
                    type: 'debit',
                    amount: 2800.00,
                    balance: 174680.50
                },
                {
                    date: '2024-08-11',
                    description: 'ATM Cash Withdrawal',
                    type: 'debit',
                    amount: 10000.00,
                    balance: 177480.50
                },
                {
                    date: '2024-08-10',
                    description: 'Interest Credit',
                    type: 'credit',
                    amount: 1250.00,
                    balance: 187480.50
                }
            ],
            loans: [
                {
                    type: 'Home Loan',
                    accountNumber: 'HL****3456',
                    principal: 2500000.00,
                    outstanding: 1875000.00,
                    nextEMI: '2024-09-01',
                    emiAmount: 25000.00,
                    status: 'Active'
                },
                {
                    type: 'Personal Loan',
                    accountNumber: 'PL****7890',
                    principal: 500000.00,
                    outstanding: 285000.00,
                    nextEMI: '2024-09-05',
                    emiAmount: 15000.00,
                    status: 'Active'
                }
            ],
            creditCards: [
                {
                    type: 'Infinity Platinum',
                    number: '****2468',
                    limit: 500000.00,
                    outstanding: 45680.00,
                    availableLimit: 454320.00,
                    dueDate: '2024-09-10',
                    minDue: 4568.00,
                    status: 'Active'
                }
            ],
            debitCards: [
                {
                    type: 'Infinity Platinum Debit',
                    number: '****1357',
                    account: '****1234',
                    status: 'Active',
                    expiryDate: '12/2028'
                },
                {
                    type: 'Infinity Classic Debit',
                    number: '****9876',
                    account: '****5678',
                    status: 'Active',
                    expiryDate: '08/2027'
                }
            ]
        };

        this.init();
    }

    init() {
        this.checkAuthentication();
        this.initializeUserInfo();
        this.bindEvents();
        this.updateSessionInfo();
        this.loadDashboardData();
        this.setupAutoLogout();
    }

    checkAuthentication() {
        // Check session timeout
        const loginTime = parseInt(sessionStorage.getItem('loginTime'));
        const now = new Date().getTime();
        const sessionTimeout = 30 * 60 * 1000; // 30 minutes

        if (now - loginTime > sessionTimeout) {
            this.logout();
            return;
        }

        this.currentUser = sessionStorage.getItem('currentUserId');
    }

    initializeUserInfo() {
        if (this.currentUser) {
            document.getElementById('userName').textContent = `Welcome, ${this.currentUser}`;
            document.getElementById('userIdDisplay').textContent = `ID: ${this.currentUser}`;
        }
    }

    bindEvents() {
        // Sidebar navigation
        document.querySelectorAll('.nav-link').forEach(link => {
            link.addEventListener('click', (e) => this.handleNavigation(e));
        });

        // Sidebar toggle for mobile
        const sidebarToggle = document.getElementById('sidebarToggle');
        const sidebar = document.getElementById('sidebar');
        if (sidebarToggle && sidebar) {
            sidebarToggle.addEventListener('click', () => {
                sidebar.classList.toggle('open');
            });
        }

        // Logout button
        document.getElementById('logoutBtn').addEventListener('click', () => this.logout());

        // Balance visibility toggle
        document.getElementById('balanceVisibility').addEventListener('click', () => this.toggleBalanceVisibility());

        // Balance action buttons
        document.querySelectorAll('.balance-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.handleBalanceAction(e));
        });

        // Quick actions
        document.querySelectorAll('.quick-action').forEach(action => {
            if (action.hasAttribute('data-section')) {
                action.addEventListener('click', (e) => this.handleQuickAction(e));
            }
        });

        // Transaction filter
        const transactionFilter = document.getElementById('transactionFilter');
        if (transactionFilter) {
            transactionFilter.addEventListener('change', () => this.filterTransactions());
        }

        // Transfer form
        const transferForm = document.getElementById('transferForm');
        if (transferForm) {
            transferForm.addEventListener('submit', (e) => this.handleTransfer(e));
        }

        // Window events
        window.addEventListener('beforeunload', () => this.updateLastActiveTime());
        document.addEventListener('visibilitychange', () => this.handleVisibilityChange());
    }

    handleNavigation(e) {
        e.preventDefault();
        const sectionName = e.target.closest('.nav-link').dataset.section;
        
        if (sectionName) {
            this.showSection(sectionName);
            this.updateActiveNav(e.target.closest('.nav-link'));
        }
    }

    showSection(sectionName) {
        // Hide all sections
        document.querySelectorAll('.content-section').forEach(section => {
            section.classList.remove('active');
        });

        // Show target section
        const targetSection = document.getElementById(`${sectionName}-section`);
        if (targetSection) {
            targetSection.classList.add('active');
            this.currentSection = sectionName;
            
            // Update page title
            const titles = {
                dashboard: 'Dashboard',
                accounts: 'My Accounts',
                transactions: 'Transaction History',
                transfer: 'Transfer Money',
                bills: 'Pay Bills',
                loans: 'My Loans',
                cards: 'My Cards',
                investments: 'Investments',
                profile: 'Profile & Settings'
            };
            
            document.getElementById('pageTitle').textContent = titles[sectionName] || 'Dashboard';
            
            // Load section-specific data
            this.loadSectionData(sectionName);
        }
    }

    updateActiveNav(activeLink) {
        document.querySelectorAll('.nav-link').forEach(link => {
            link.classList.remove('active');
        });
        activeLink.classList.add('active');
    }

    handleBalanceAction(e) {
        const action = e.target.closest('.balance-btn').dataset.action;
        
        switch (action) {
            case 'transfer':
                this.showSection('transfer');
                this.updateActiveNav(document.querySelector('[data-section="transfer"]'));
                break;
            case 'bills':
                this.showSection('bills');
                this.updateActiveNav(document.querySelector('[data-section="bills"]'));
                break;
            case 'statement':
                this.downloadStatement();
                break;
        }
    }

    handleQuickAction(e) {
        e.preventDefault();
        const sectionName = e.currentTarget.dataset.section;
        if (sectionName) {
            this.showSection(sectionName);
            this.updateActiveNav(document.querySelector(`[data-section="${sectionName}"]`));
        }
    }

    toggleBalanceVisibility() {
        const balanceElement = document.getElementById('accountBalance');
        const visibilityIcon = document.getElementById('balanceVisibility');
        
        if (this.balanceVisible) {
            balanceElement.textContent = '₹ * * * * * *';
            visibilityIcon.className = 'fas fa-eye-slash';
            this.balanceVisible = false;
        } else {
            balanceElement.textContent = `₹${this.accountBalance.toLocaleString('en-IN', {minimumFractionDigits: 2})}`;
            visibilityIcon.className = 'fas fa-eye';
            this.balanceVisible = true;
        }
    }

    loadDashboardData() {
        this.loadRecentTransactions();
        this.updateAccountBalance();
    }

    loadSectionData(sectionName) {
        switch (sectionName) {
            case 'accounts':
                this.loadAccountsData();
                break;
            case 'transactions':
                this.loadTransactionsData();
                break;
            case 'loans':
                this.loadLoansData();
                break;
            case 'cards':
                this.loadCardsData();
                break;
        }
    }

    loadRecentTransactions() {
        const container = document.getElementById('recentTransactions');
        if (!container) return;

        const recentTransactions = this.sampleData.transactions.slice(0, 5);
        
        container.innerHTML = recentTransactions.map(transaction => `
            <div class="transaction-item">
                <div class="transaction-info">
                    <div class="transaction-icon ${transaction.type}">
                        <i class="fas fa-${transaction.type === 'credit' ? 'arrow-down' : 'arrow-up'}"></i>
                    </div>
                    <div class="transaction-details">
                        <h4>${transaction.description}</h4>
                        <p>${this.formatDate(transaction.date)}</p>
                    </div>
                </div>
                <div class="transaction-amount">
                    <div class="amount ${transaction.type}">
                        ${transaction.type === 'credit' ? '+' : '-'}₹${transaction.amount.toLocaleString('en-IN')}
                    </div>
                    <div class="transaction-date">${this.formatTime(transaction.date)}</div>
                </div>
            </div>
        `).join('');
    }

    loadAccountsData() {
        const container = document.getElementById('accountsTable');
        if (!container) return;

        container.innerHTML = this.sampleData.accounts.map(account => `
            <tr>
                <td>${account.type}</td>
                <td>${account.number}</td>
                <td>₹${account.balance.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
                <td><span class="text-success">${account.status}</span></td>
                <td>
                    <button class="btn btn-secondary btn-sm">View Details</button>
                    <button class="btn btn-secondary btn-sm">Statement</button>
                </td>
            </tr>
        `).join('');
    }

    loadTransactionsData() {
        const container = document.getElementById('transactionsTable');
        if (!container) return;

        this.renderTransactions(this.sampleData.transactions);
    }

    renderTransactions(transactions) {
        const container = document.getElementById('transactionsTable');
        if (!container) return;

        container.innerHTML = transactions.map(transaction => `
            <tr>
                <td>${this.formatDate(transaction.date)}</td>
                <td>${transaction.description}</td>
                <td>
                    <span class="text-${transaction.type === 'credit' ? 'success' : 'warning'}">
                        ${transaction.type.toUpperCase()}
                    </span>
                </td>
                <td class="text-${transaction.type === 'credit' ? 'success' : 'warning'}">
                    ${transaction.type === 'credit' ? '+' : '-'}₹${transaction.amount.toLocaleString('en-IN')}
                </td>
                <td>₹${transaction.balance.toLocaleString('en-IN', {minimumFractionDigits: 2})}</td>
            </tr>
        `).join('');
    }

    filterTransactions() {
        const filterValue = document.getElementById('transactionFilter').value;
        let filteredTransactions = this.sampleData.transactions;

        if (filterValue !== 'all') {
            filteredTransactions = this.sampleData.transactions.filter(t => t.type === filterValue);
        }

        this.renderTransactions(filteredTransactions);
    }

    loadLoansData() {
        const container = document.getElementById('loansTable');
        if (!container) return;

        if (this.sampleData.loans.length === 0) {
            container.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center">
                        <div class="empty-state">
                            <div class="empty-icon">
                                <i class="fas fa-hand-holding-usd"></i>
                            </div>
                            <h4>No Loans Found</h4>
                            <p>You don't have any active loans</p>
                        </div>
                    </td>
                </tr>
            `;
        } else {
            container.innerHTML = this.sampleData.loans.map(loan => `
                <tr>
                    <td>${loan.type}</td>
                    <td>${loan.accountNumber}</td>
                    <td>₹${loan.principal.toLocaleString('en-IN')}</td>
                    <td>₹${loan.outstanding.toLocaleString('en-IN')}</td>
                    <td>
                        <div>₹${loan.emiAmount.toLocaleString('en-IN')}</div>
                        <div class="text-muted" style="font-size: 12px;">${this.formatDate(loan.nextEMI)}</div>
                    </td>
                    <td><span class="text-success">${loan.status}</span></td>
                </tr>
            `).join('');
        }
    }

    loadCardsData() {
        this.loadCreditCards();
        this.loadDebitCards();
    }

    loadCreditCards() {
        const container = document.getElementById('creditCards');
        if (!container) return;

        if (this.sampleData.creditCards.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">
                        <i class="fas fa-credit-card"></i>
                    </div>
                    <h4>No Credit Cards</h4>
                    <p>You don't have any credit cards</p>
                </div>
            `;
        } else {
            container.innerHTML = this.sampleData.creditCards.map(card => `
                <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 15px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <h4>${card.type}</h4>
                        <span class="text-success">${card.status}</span>
                    </div>
                    <div style="margin-bottom: 10px;">
                        <strong>Card Number:</strong> ${card.number}
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                        <div>
                            <div class="text-muted">Credit Limit</div>
                            <div style="font-weight: 600;">₹${card.limit.toLocaleString('en-IN')}</div>
                        </div>
                        <div>
                            <div class="text-muted">Outstanding</div>
                            <div style="font-weight: 600; color: #ed8936;">₹${card.outstanding.toLocaleString('en-IN')}</div>
                        </div>
                        <div>
                            <div class="text-muted">Available Limit</div>
                            <div style="font-weight: 600; color: #48bb78;">₹${card.availableLimit.toLocaleString('en-IN')}</div>
                        </div>
                        <div>
                            <div class="text-muted">Next Due Date</div>
                            <div style="font-weight: 600;">${this.formatDate(card.dueDate)}</div>
                        </div>
                    </div>
                    <div style="margin-top: 15px;">
                        <button class="btn btn-secondary btn-sm">View Statement</button>
                        <button class="btn btn-secondary btn-sm">Pay Now</button>
                    </div>
                </div>
            `).join('');
        }
    }

    loadDebitCards() {
        const container = document.getElementById('debitCards');
        if (!container) return;

        if (this.sampleData.debitCards.length === 0) {
            container.innerHTML = `
                <div class="empty-state">
                    <div class="empty-icon">
                        <i class="fas fa-credit-card"></i>
                    </div>
                    <h4>No Debit Cards</h4>
                    <p>You don't have any debit cards</p>
                </div>
            `;
        } else {
            container.innerHTML = this.sampleData.debitCards.map(card => `
                <div style="border: 1px solid #e2e8f0; border-radius: 8px; padding: 15px; margin-bottom: 15px;">
                    <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 10px;">
                        <h4>${card.type}</h4>
                        <span class="text-success">${card.status}</span>
                    </div>
                    <div style="margin-bottom: 10px;">
                        <strong>Card Number:</strong> ${card.number}
                    </div>
                    <div style="display: grid; grid-template-columns: 1fr 1fr; gap: 15px;">
                        <div>
                            <div class="text-muted">Linked Account</div>
                            <div style="font-weight: 600;">${card.account}</div>
                        </div>
                        <div>
                            <div class="text-muted">Expiry Date</div>
                            <div style="font-weight: 600;">${card.expiryDate}</div>
                        </div>
                    </div>
                    <div style="margin-top: 15px;">
                        <button class="btn btn-secondary btn-sm">View Limits</button>
                        <button class="btn btn-secondary btn-sm">Block Card</button>
                    </div>
                </div>
            `).join('');
        }
    }

    async handleTransfer(e) {
        e.preventDefault();

        const formData = new FormData(e.target);
        const transferData = {
            type: formData.get('transferType') || document.getElementById('transferType').value,
            account: formData.get('beneficiaryAccount') || document.getElementById('beneficiaryAccount').value,
            name: formData.get('beneficiaryName') || document.getElementById('beneficiaryName').value,
            amount: parseFloat(formData.get('transferAmount') || document.getElementById('transferAmount').value),
            purpose: formData.get('transferPurpose') || document.getElementById('transferPurpose').value,
            password: formData.get('transactionPassword') || document.getElementById('transactionPassword').value
        };

        // Validate required fields
        if (!transferData.type || !transferData.account || !transferData.name || 
            !transferData.amount || !transferData.purpose || !transferData.password) {
            this.showNotification('Please fill in all required fields', 'error');
            return;
        }

        // Validate amount
        if (transferData.amount <= 0) {
            this.showNotification('Please enter a valid amount', 'error');
            return;
        }

        if (transferData.amount > this.accountBalance) {
            this.showNotification('Insufficient balance', 'error');
            return;
        }

        // Validate transaction password (demo validation)
        if (transferData.password !== '1234') {
            this.showNotification('Invalid transaction password', 'error');
            return;
        }

        this.showLoading(true);

        try {
            // Simulate transfer processing
            await this.simulateDelay(2000);

            // Update balance
            this.accountBalance -= transferData.amount;
            this.updateAccountBalance();

            // Add transaction record
            const newTransaction = {
                date: new Date().toISOString().split('T')[0],
                description: `Transfer to ${transferData.name}`,
                type: 'debit',
                amount: transferData.amount,
                balance: this.accountBalance
            };

            this.sampleData.transactions.unshift(newTransaction);
            this.loadRecentTransactions();

            // Clear form
            document.getElementById('transferForm').reset();

            // Show success message
            this.showNotification(
                `Transfer of ₹${transferData.amount.toLocaleString('en-IN')} to ${transferData.name} completed successfully!`,
                'success'
            );

        } catch (error) {
            this.showNotification('Transfer failed. Please try again.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    updateAccountBalance() {
        const balanceElement = document.getElementById('accountBalance');
        if (balanceElement && this.balanceVisible) {
            balanceElement.textContent = `₹${this.accountBalance.toLocaleString('en-IN', {minimumFractionDigits: 2})}`;
        }
    }

    updateSessionInfo() {
        const lastLoginElement = document.getElementById('lastLogin');
        const sessionTimeElement = document.getElementById('sessionTime');
        
        if (lastLoginElement) {
            const now = new Date();
            lastLoginElement.textContent = `Today, ${now.toLocaleTimeString('en-IN', {hour: '2-digit', minute: '2-digit'})}`;
        }

        // Update session timer
        setInterval(() => {
            if (sessionTimeElement) {
                const elapsed = Math.floor((new Date() - this.sessionStartTime) / 1000);
                const minutes = Math.floor(elapsed / 60);
                const seconds = elapsed % 60;
                sessionTimeElement.textContent = `${minutes}:${seconds.toString().padStart(2, '0')}`;
            }
        }, 1000);
    }

    setupAutoLogout() {
        let inactivityTimer;
        const inactivityTimeout = 15 * 60 * 1000; // 15 minutes

        const resetInactivityTimer = () => {
            clearTimeout(inactivityTimer);
            inactivityTimer = setTimeout(() => {
                this.showNotification('Session expired due to inactivity', 'warning');
                setTimeout(() => this.logout(), 2000);
            }, inactivityTimeout);
        };

        // Reset timer on user activity
        ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart', 'click'].forEach(event => {
            document.addEventListener(event, resetInactivityTimer, true);
        });

        resetInactivityTimer(); // Start the timer
    }

    handleVisibilityChange() {
        if (document.hidden) {
            this.updateLastActiveTime();
        }
    }

    updateLastActiveTime() {
        sessionStorage.setItem('lastActiveTime', new Date().getTime().toString());
    }

    downloadStatement() {
        this.showNotification('Statement download initiated. Please check your downloads.', 'info');
        
        // Simulate statement generation
        setTimeout(() => {
            const csv = this.generateStatementCSV();
            this.downloadCSV(csv, `account_statement_${new Date().toISOString().split('T')[0]}.csv`);
        }, 1000);
    }

    generateStatementCSV() {
        const headers = ['Date', 'Description', 'Type', 'Amount', 'Balance'];
        const rows = this.sampleData.transactions.map(t => [
            t.date,
            t.description,
            t.type.toUpperCase(),
            t.amount,
            t.balance
        ]);

        return [headers, ...rows].map(row => row.join(',')).join('\n');
    }

    downloadCSV(csv, filename) {
        const blob = new Blob([csv], { type: 'text/csv' });
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.setAttribute('hidden', '');
        a.setAttribute('href', url);
        a.setAttribute('download', filename);
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    }

    formatDate(dateString) {
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    formatTime(dateString) {
        const date = new Date(dateString);
        return date.toLocaleTimeString('en-IN', {
            hour: '2-digit',
            minute: '2-digit'
        });
    }

    showLoading(show) {
        // Add loading state to form submissions
        const submitButtons = document.querySelectorAll('button[type="submit"]');
        submitButtons.forEach(btn => {
            if (show) {
                btn.disabled = true;
                btn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Processing...';
            } else {
                btn.disabled = false;
                btn.innerHTML = btn.dataset.originalText || btn.textContent.replace('Processing...', '').trim();
            }
        });
    }

    showNotification(message, type = 'info') {
        const notification = document.createElement('div');
        notification.className = `notification notification--${type}`;
        notification.innerHTML = `
            <div class="notification__content">
                <i class="fas fa-${this.getNotificationIcon(type)}"></i>
                <span>${message}</span>
            </div>
            <button class="notification__close">
                <i class="fas fa-times"></i>
            </button>
        `;

        // Add styles
        notification.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            background: ${type === 'success' ? '#48bb78' : type === 'error' ? '#f56565' : type === 'warning' ? '#ed8936' : '#4299e1'};
            color: white;
            padding: 15px 20px;
            border-radius: 10px;
            box-shadow: 0 10px 25px rgba(0,0,0,0.2);
            z-index: 10000;
            transform: translateX(400px);
            transition: transform 0.3s ease;
            max-width: 400px;
            word-wrap: break-word;
            display: flex;
            align-items: center;
            gap: 15px;
        `;

        document.body.appendChild(notification);

        // Show notification
        setTimeout(() => {
            notification.style.transform = 'translateX(0)';
        }, 100);

        // Auto hide
        setTimeout(() => {
            this.hideNotification(notification);
        }, 5000);

        // Close button
        notification.querySelector('.notification__close').addEventListener('click', () => {
            this.hideNotification(notification);
        });
    }

    hideNotification(notification) {
        notification.style.transform = 'translateX(400px)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }

    getNotificationIcon(type) {
        const icons = {
            success: 'check-circle',
            error: 'exclamation-circle',
            warning: 'exclamation-triangle',
            info: 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    simulateDelay(ms) {
        return new Promise(resolve => setTimeout(resolve, ms));
    }

    logout() {
        // Clear session data
        sessionStorage.removeItem('isLoggedIn');
        sessionStorage.removeItem('currentUserId');
        sessionStorage.removeItem('loginTime');
        sessionStorage.removeItem('lastActiveTime');
        
        // Redirect to login
        window.location.href = 'internet-banking-login.html';
    }
}

// Initialize dashboard when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new InternetBankingDashboard();
});

// Handle page unload
window.addEventListener('beforeunload', () => {
    if (sessionStorage.getItem('isLoggedIn') === 'true') {
        sessionStorage.setItem('lastActiveTime', new Date().getTime().toString());
    }
});

// Security: Prevent right-click and common keyboard shortcuts in production
if (window.location.hostname !== 'localhost' && window.location.hostname !== '127.0.0.1') {
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('keydown', (e) => {
        if (e.key === 'F12' || 
            (e.ctrlKey && e.shiftKey && e.key === 'I') ||
            (e.ctrlKey && e.shiftKey && e.key === 'C') ||
            (e.ctrlKey && e.key === 'U')) {
            e.preventDefault();
        }
    });
}
