// Login System for Infinity Bank
class LoginSystem {
    constructor() {
        this.currentLoginType = 'general';
        this.init();
        this.initDemo();
    }

    init() {
        this.bindEvents();
        this.initFormValidation();
    }

    initDemo() {
        // Demo users for testing
        this.demoUsers = {
            general: [
                { userId: 'demo123', password: 'demo123', name: 'John Doe' },
                { userId: 'user001', password: 'pass123', name: 'Jane Smith' },
                { userId: 'test', password: 'test', name: 'Test User' }
            ],
            internetBanking: [
                { userId: 'IB123456', password: 'bank123', name: 'John Doe', accountNumber: '1234567890' },
                { userId: 'IB789012', password: 'secure456', name: 'Jane Smith', accountNumber: '9876543210' },
                { userId: 'IB456789', password: 'internet789', name: 'Robert Johnson', accountNumber: '5555666677' }
            ]
        };
    }

    bindEvents() {
        // Login type switcher
        const typeBtns = document.querySelectorAll('.login__type-btn');
        typeBtns.forEach(btn => {
            btn.addEventListener('click', (e) => this.switchLoginType(e));
        });

        // Password toggle
        const togglePassword = document.getElementById('togglePassword');
        if (togglePassword) {
            togglePassword.addEventListener('click', this.togglePasswordVisibility.bind(this));
        }

        // Form submission
        const loginForm = document.getElementById('loginForm');
        if (loginForm) {
            loginForm.addEventListener('submit', (e) => this.handleLogin(e));
        }

        // Check if redirected from a protected page
        this.checkRedirectReason();
    }

    switchLoginType(e) {
        const clickedBtn = e.target.closest('.login__type-btn');
        const loginType = clickedBtn.dataset.type;
        
        // Update active state
        document.querySelectorAll('.login__type-btn').forEach(btn => {
            btn.classList.remove('active');
        });
        clickedBtn.classList.add('active');
        
        this.currentLoginType = loginType;
        
        // Update form placeholder and labels based on type
        this.updateFormForType(loginType);
    }

    updateFormForType(type) {
        const userIdInput = document.getElementById('userId');
        const passwordInput = document.getElementById('password');
        const loginTitle = document.querySelector('.login__title');
        const loginDescription = document.querySelector('.login__description');
        
        if (type === 'internet-banking') {
            userIdInput.placeholder = 'Enter your Internet Banking ID (e.g., IB123456)';
            passwordInput.placeholder = 'Enter your Internet Banking password';
            loginTitle.textContent = 'Internet Banking Login';
            loginDescription.textContent = 'Access your complete banking dashboard';
        } else {
            userIdInput.placeholder = 'Enter your User ID';
            passwordInput.placeholder = 'Enter your password';
            loginTitle.textContent = 'Welcome Back';
            loginDescription.textContent = 'Please sign in to access your account';
        }
    }

    togglePasswordVisibility() {
        const passwordInput = document.getElementById('password');
        const toggleIcon = document.querySelector('#togglePassword i');
        
        if (passwordInput.type === 'password') {
            passwordInput.type = 'text';
            toggleIcon.className = 'fas fa-eye-slash';
        } else {
            passwordInput.type = 'password';
            toggleIcon.className = 'fas fa-eye';
        }
    }

    initFormValidation() {
        const userIdInput = document.getElementById('userId');
        const passwordInput = document.getElementById('password');

        if (userIdInput) {
            userIdInput.addEventListener('blur', () => this.validateUserId());
            userIdInput.addEventListener('input', () => this.clearError('userId'));
        }

        if (passwordInput) {
            passwordInput.addEventListener('blur', () => this.validatePassword());
            passwordInput.addEventListener('input', () => this.clearError('password'));
        }
    }

    validateUserId() {
        const userId = document.getElementById('userId').value.trim();
        const errorElement = document.getElementById('userIdError');
        
        if (!userId) {
            this.showError('userId', 'User ID is required');
            return false;
        }
        
        if (this.currentLoginType === 'internet-banking') {
            if (!userId.startsWith('IB') || userId.length < 6) {
                this.showError('userId', 'Internet Banking ID should start with IB and be at least 6 characters');
                return false;
            }
        } else {
            if (userId.length < 3) {
                this.showError('userId', 'User ID should be at least 3 characters');
                return false;
            }
        }
        
        return true;
    }

    validatePassword() {
        const password = document.getElementById('password').value;
        const errorElement = document.getElementById('passwordError');
        
        if (!password) {
            this.showError('password', 'Password is required');
            return false;
        }
        
        if (password.length < 4) {
            this.showError('password', 'Password should be at least 4 characters');
            return false;
        }
        
        return true;
    }

    showError(field, message) {
        const errorElement = document.getElementById(field + 'Error');
        const inputElement = document.getElementById(field);
        
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
        
        if (inputElement) {
            inputElement.classList.add('error');
        }
    }

    clearError(field) {
        const errorElement = document.getElementById(field + 'Error');
        const inputElement = document.getElementById(field);
        
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
        
        if (inputElement) {
            inputElement.classList.remove('error');
        }
    }

    async handleLogin(e) {
        e.preventDefault();
        
        // Clear previous errors
        this.clearError('userId');
        this.clearError('password');
        
        // Validate form
        const isUserIdValid = this.validateUserId();
        const isPasswordValid = this.validatePassword();
        
        if (!isUserIdValid || !isPasswordValid) {
            return;
        }
        
        // Show loading state
        this.showLoading(true);
        
        // Get form data
        const userId = document.getElementById('userId').value.trim();
        const password = document.getElementById('password').value;
        const rememberMe = document.getElementById('rememberMe').checked;
        
        try {
            // Simulate API call
            await this.simulateDelay(1500);
            
            // Authenticate user
            const user = this.authenticateUser(userId, password);
            
            if (user) {
                // Store user session
                this.storeUserSession(user, rememberMe);
                
                // Show success notification
                this.showNotification('Login successful! Redirecting...', 'success');
                
                // Redirect based on login type and return URL
                setTimeout(() => {
                    this.handleSuccessfulLogin();
                }, 1000);
                
            } else {
                throw new Error('Invalid credentials');
            }
            
        } catch (error) {
            this.showNotification(error.message || 'Login failed. Please try again.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    authenticateUser(userId, password) {
        const users = this.demoUsers[this.currentLoginType === 'internet-banking' ? 'internetBanking' : 'general'];
        return users.find(user => user.userId === userId && user.password === password);
    }

    storeUserSession(user, rememberMe) {
        const sessionData = {
            userId: user.userId,
            name: user.name,
            loginType: this.currentLoginType,
            loginTime: new Date().toISOString(),
            accountNumber: user.accountNumber || null
        };
        
        if (rememberMe) {
            localStorage.setItem('infinityBankSession', JSON.stringify(sessionData));
        } else {
            sessionStorage.setItem('infinityBankSession', JSON.stringify(sessionData));
        }
    }

    handleSuccessfulLogin() {
        const urlParams = new URLSearchParams(window.location.search);
        const returnUrl = urlParams.get('returnUrl');
        
        if (returnUrl) {
            // Redirect to the page user was trying to access
            window.location.href = decodeURIComponent(returnUrl);
        } else {
            // Default redirect based on login type
            if (this.currentLoginType === 'internet-banking') {
                window.location.href = 'internet-banking-dashboard.html';
            } else {
                window.location.href = 'user-dashboard.html';
            }
        }
    }

    checkRedirectReason() {
        const urlParams = new URLSearchParams(window.location.search);
        const reason = urlParams.get('reason');
        
        if (reason === 'transaction_access') {
            this.showNotification('Please login to access transaction features', 'info');
        } else if (reason === 'session_expired') {
            this.showNotification('Your session has expired. Please login again.', 'warning');
        }
    }

    showLoading(show) {
        const submitBtn = document.getElementById('loginSubmit');
        const btnText = submitBtn.querySelector('.btn__text');
        const btnLoader = submitBtn.querySelector('.btn__loader');
        
        if (show) {
            btnText.style.display = 'none';
            btnLoader.style.display = 'block';
            submitBtn.disabled = true;
        } else {
            btnText.style.display = 'block';
            btnLoader.style.display = 'none';
            submitBtn.disabled = false;
        }
    }

    showNotification(message, type = 'info') {
        // Create notification element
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
        
        // Add to page
        document.body.appendChild(notification);
        
        // Show notification
        setTimeout(() => notification.classList.add('show'), 100);
        
        // Auto hide after 5 seconds
        setTimeout(() => this.hideNotification(notification), 5000);
        
        // Close button
        notification.querySelector('.notification__close').addEventListener('click', () => {
            this.hideNotification(notification);
        });
    }

    hideNotification(notification) {
        notification.classList.remove('show');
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
}

// Authentication utilities
class AuthUtils {
    static isLoggedIn() {
        return this.getUserSession() !== null;
    }
    
    static getUserSession() {
        const sessionData = localStorage.getItem('infinityBankSession') || 
                           sessionStorage.getItem('infinityBankSession');
        return sessionData ? JSON.parse(sessionData) : null;
    }
    
    static requireAuth(redirectUrl = null) {
        if (!this.isLoggedIn()) {
            const currentUrl = redirectUrl || window.location.href;
            window.location.href = `login.html?returnUrl=${encodeURIComponent(currentUrl)}&reason=transaction_access`;
            return false;
        }
        return true;
    }
    
    static logout() {
        localStorage.removeItem('infinityBankSession');
        sessionStorage.removeItem('infinityBankSession');
        window.location.href = 'login.html';
    }
    
    static requireInternetBanking() {
        const session = this.getUserSession();
        if (!session || session.loginType !== 'internet-banking') {
            window.location.href = 'login.html?reason=internet_banking_required';
            return false;
        }
        return true;
    }
}

// Initialize login system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const loginSystem = new LoginSystem();
    
    // Make AuthUtils globally available
    window.AuthUtils = AuthUtils;
    
    // Demo login info display
    if (document.querySelector('.login__additional')) {
        const demoInfo = document.createElement('div');
        demoInfo.className = 'login__demo-info';
        demoInfo.innerHTML = `
            <div class="demo-info">
                <h4><i class="fas fa-info-circle"></i> Demo Login Credentials</h4>
                <div class="demo-credentials">
                    <div class="demo-section">
                        <h5>General Login:</h5>
                        <p>User ID: <strong>demo123</strong> | Password: <strong>demo123</strong></p>
                        <p>User ID: <strong>test</strong> | Password: <strong>test</strong></p>
                    </div>
                    <div class="demo-section">
                        <h5>Internet Banking:</h5>
                        <p>User ID: <strong>IB123456</strong> | Password: <strong>bank123</strong></p>
                        <p>User ID: <strong>IB789012</strong> | Password: <strong>secure456</strong></p>
                    </div>
                </div>
            </div>
        `;
        document.querySelector('.login__additional').appendChild(demoInfo);
    }
});
