// Debit Card Application System for Infinity Bank
class DebitCardApplicationSystem {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 4;
        this.selectedCardType = null;
        this.cardData = {
            platinum: {
                name: 'Infinity Platinum Debit',
                minBalance: 100000,
                minIncome: 50000,
                withdrawalLimit: 200000,
                shoppingLimit: 500000,
                features: ['No withdrawal limits', 'Free ATM transactions worldwide', 'Airport lounge access', 'Concierge services']
            },
            classic: {
                name: 'Infinity Classic Debit',
                minBalance: 10000,
                minIncome: 15000,
                withdrawalLimit: 100000,
                shoppingLimit: 200000,
                features: ['Free ATM transactions (5 per month)', 'Online & mobile banking', 'Contactless payments', '24/7 customer support']
            }
        };
        this.init();
    }

    init() {
        this.bindEvents();
        this.initFormValidation();
    }

    bindEvents() {
        // Card type selection
        document.querySelectorAll('.card-select-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectCard(e));
        });

        // Step navigation
        document.querySelectorAll('.next-step').forEach(btn => {
            btn.addEventListener('click', () => this.nextStep());
        });

        document.querySelectorAll('.prev-step').forEach(btn => {
            btn.addEventListener('click', () => this.prevStep());
        });

        // Form submission
        const form = document.getElementById('debitCardForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleSubmission(e));
        }

        // Banking relationship change
        const bankRelationship = document.getElementById('bankRelationship');
        if (bankRelationship) {
            bankRelationship.addEventListener('change', (e) => this.toggleAccountNumber(e));
        }

        // Income eligibility check
        const monthlyIncome = document.getElementById('monthlyIncome');
        if (monthlyIncome) {
            monthlyIncome.addEventListener('blur', () => this.checkEligibility());
        }

        // Card type specific limit adjustments
        document.getElementById('withdrawalLimit').addEventListener('change', (e) => this.updateLimitOptions());
        document.getElementById('shoppingLimit').addEventListener('change', (e) => this.updateLimitOptions());
    }

    selectCard(e) {
        const cardOption = e.target.closest('.debit-card-option');
        const cardType = cardOption.dataset.cardType;
        
        // Update selected card
        this.selectedCardType = cardType;

        // Update UI
        document.querySelectorAll('.debit-card-option').forEach(option => {
            option.classList.remove('selected');
        });
        cardOption.classList.add('selected');

        // Update form title
        this.updateFormTitle(cardType);

        // Update form limits based on card type
        this.updateFormLimits(cardType);

        // Show application form
        document.getElementById('card-selection').style.display = 'none';
        document.getElementById('card-application').style.display = 'block';

        // Scroll to form
        document.getElementById('card-application').scrollIntoView({ behavior: 'smooth' });
    }

    updateFormTitle(cardType) {
        const cardName = this.cardData[cardType].name;
        document.getElementById('card-form-title').textContent = `${cardName} Application`;
        document.getElementById('card-form-description').textContent = `Complete your application for the ${cardName}`;
    }

    updateFormLimits(cardType) {
        const withdrawalLimit = document.getElementById('withdrawalLimit');
        const shoppingLimit = document.getElementById('shoppingLimit');
        
        // Update withdrawal limit options
        const withdrawalOptions = withdrawalLimit.querySelectorAll('option');
        withdrawalOptions.forEach(option => {
            if (option.value === '200000' && cardType !== 'platinum') {
                option.style.display = 'none';
                option.disabled = true;
            } else {
                option.style.display = 'block';
                option.disabled = false;
            }
        });

        // Update shopping limit options
        const shoppingOptions = shoppingLimit.querySelectorAll('option');
        shoppingOptions.forEach(option => {
            if (option.value === '500000' && cardType !== 'platinum') {
                option.style.display = 'none';
                option.disabled = true;
            } else {
                option.style.display = 'block';
                option.disabled = false;
            }
        });
    }

    updateLimitOptions() {
        if (!this.selectedCardType) return;

        const cardData = this.cardData[this.selectedCardType];
        const withdrawalLimit = document.getElementById('withdrawalLimit');
        const shoppingLimit = document.getElementById('shoppingLimit');

        // Ensure selected values don't exceed card limits
        if (parseInt(withdrawalLimit.value) > cardData.withdrawalLimit) {
            withdrawalLimit.value = '';
            this.showNotification(`Maximum withdrawal limit for ${cardData.name} is ₹${cardData.withdrawalLimit.toLocaleString()}`, 'warning');
        }

        if (parseInt(shoppingLimit.value) > cardData.shoppingLimit) {
            shoppingLimit.value = '';
            this.showNotification(`Maximum shopping limit for ${cardData.name} is ₹${cardData.shoppingLimit.toLocaleString()}`, 'warning');
        }
    }

    nextStep() {
        if (this.validateCurrentStep()) {
            if (this.currentStep < this.totalSteps) {
                // Hide current step
                document.getElementById(`step-${this.currentStep}`).classList.remove('active');
                
                // Update progress
                document.querySelectorAll('.progress-step')[this.currentStep - 1].classList.add('completed');
                document.querySelectorAll('.progress-step')[this.currentStep - 1].classList.remove('active');

                this.currentStep++;

                // Show next step
                document.getElementById(`step-${this.currentStep}`).classList.add('active');
                document.querySelectorAll('.progress-step')[this.currentStep - 1].classList.add('active');

                // Update review if it's the last step
                if (this.currentStep === this.totalSteps) {
                    this.updateReviewSection();
                }

                // Update navigation buttons
                this.updateNavigationButtons();

                // Scroll to top of form
                document.querySelector('.application-form').scrollIntoView({ behavior: 'smooth' });
            }
        }
    }

    prevStep() {
        if (this.currentStep > 1) {
            // Hide current step
            document.getElementById(`step-${this.currentStep}`).classList.remove('active');
            
            // Update progress
            document.querySelectorAll('.progress-step')[this.currentStep - 1].classList.remove('active');
            document.querySelectorAll('.progress-step')[this.currentStep - 1].classList.remove('completed');

            this.currentStep--;

            // Show previous step
            document.getElementById(`step-${this.currentStep}`).classList.add('active');
            document.querySelectorAll('.progress-step')[this.currentStep - 1].classList.add('active');
            document.querySelectorAll('.progress-step')[this.currentStep - 1].classList.remove('completed');

            // Update navigation buttons
            this.updateNavigationButtons();

            // Scroll to top of form
            document.querySelector('.application-form').scrollIntoView({ behavior: 'smooth' });
        }
    }

    updateNavigationButtons() {
        const prevBtn = document.querySelector('.prev-step');
        const nextBtn = document.querySelector('.next-step');
        const submitBtn = document.getElementById('submitApplication');

        if (this.currentStep === 1) {
            prevBtn.style.display = 'none';
        } else {
            prevBtn.style.display = 'flex';
        }

        if (this.currentStep === this.totalSteps) {
            nextBtn.style.display = 'none';
            submitBtn.style.display = 'flex';
        } else {
            nextBtn.style.display = 'flex';
            submitBtn.style.display = 'none';
        }
    }

    validateCurrentStep() {
        const stepElement = document.getElementById(`step-${this.currentStep}`);
        const requiredFields = stepElement.querySelectorAll('[required]');
        let isValid = true;

        requiredFields.forEach(field => {
            if (!this.validateField(field)) {
                isValid = false;
            }
        });

        return isValid;
    }

    validateField(field) {
        const value = field.value.trim();
        const fieldName = field.name;
        let isValid = true;
        let errorMessage = '';

        // Clear previous errors
        this.clearFieldError(fieldName);

        if (field.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = 'This field is required';
        } else if (value) {
            // Specific validations
            switch (fieldName) {
                case 'mobileNumber':
                    if (!/^[6-9]\d{9}$/.test(value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid 10-digit mobile number';
                    }
                    break;
                case 'emailAddress':
                    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid email address';
                    }
                    break;
                case 'panNumber':
                    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(value.toUpperCase())) {
                        isValid = false;
                        errorMessage = 'Please enter a valid PAN number (e.g., ABCDE1234F)';
                    }
                    break;
                case 'aadharNumber':
                    if (!/^[0-9]{12}$/.test(value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid 12-digit Aadhar number';
                    }
                    break;
                case 'pinCode':
                    if (!/^[1-9][0-9]{5}$/.test(value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid 6-digit PIN code';
                    }
                    break;
                case 'dateOfBirth':
                    const age = this.calculateAge(new Date(value));
                    const minAge = this.selectedCardType === 'classic' ? 18 : 21;
                    if (age < minAge || age > 65) {
                        isValid = false;
                        errorMessage = `Age must be between ${minAge} and 65 years for this card`;
                    }
                    break;
                case 'monthlyIncome':
                    const income = parseInt(value);
                    const minIncome = this.cardData[this.selectedCardType]?.minIncome || 15000;
                    if (income < minIncome) {
                        isValid = false;
                        errorMessage = `Minimum monthly income for ${this.cardData[this.selectedCardType].name} is ₹${minIncome.toLocaleString()}`;
                    }
                    break;
            }
        }

        if (!isValid) {
            this.showFieldError(fieldName, errorMessage);
        }

        return isValid;
    }

    calculateAge(birthDate) {
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        return age;
    }

    showFieldError(fieldName, message) {
        const errorElement = document.getElementById(`${fieldName}Error`);
        const fieldElement = document.getElementById(fieldName) || document.querySelector(`[name="${fieldName}"]`);
        
        if (errorElement) {
            errorElement.textContent = message;
            errorElement.style.display = 'block';
        }
        
        if (fieldElement) {
            fieldElement.classList.add('error');
        }
    }

    clearFieldError(fieldName) {
        const errorElement = document.getElementById(`${fieldName}Error`);
        const fieldElement = document.getElementById(fieldName) || document.querySelector(`[name="${fieldName}"]`);
        
        if (errorElement) {
            errorElement.textContent = '';
            errorElement.style.display = 'none';
        }
        
        if (fieldElement) {
            fieldElement.classList.remove('error');
        }
    }

    initFormValidation() {
        const formFields = document.querySelectorAll('input, select, textarea');
        formFields.forEach(field => {
            field.addEventListener('blur', () => this.validateField(field));
            field.addEventListener('input', () => this.clearFieldError(field.name));
        });
    }

    toggleAccountNumber(e) {
        const accountNumberGroup = document.getElementById('accountNumberGroup');
        const accountNumberField = document.getElementById('accountNumber');
        
        if (e.target.value === 'existing-customer') {
            accountNumberGroup.style.display = 'block';
            accountNumberField.required = true;
        } else {
            accountNumberGroup.style.display = 'none';
            accountNumberField.required = false;
            accountNumberField.value = '';
        }
    }

    checkEligibility() {
        const income = parseInt(document.getElementById('monthlyIncome').value);
        if (!income || !this.selectedCardType) return;

        const cardData = this.cardData[this.selectedCardType];
        
        if (income >= cardData.minIncome) {
            this.showNotification(`Great! You meet the income eligibility for ${cardData.name}`, 'success');
        } else {
            this.showNotification(`Your income doesn't meet the minimum requirement of ₹${cardData.minIncome.toLocaleString()} for ${cardData.name}`, 'warning');
        }
    }

    updateReviewSection() {
        // Collect form data
        const formData = new FormData(document.getElementById('debitCardForm'));
        
        // Update selected card preview
        this.displaySelectedCardPreview();

        // Update personal information
        document.getElementById('review-fullName').textContent = formData.get('fullName') || '-';
        document.getElementById('review-mobileNumber').textContent = formData.get('mobileNumber') || '-';
        document.getElementById('review-emailAddress').textContent = formData.get('emailAddress') || '-';
        document.getElementById('review-panNumber').textContent = formData.get('panNumber') || '-';

        // Update employment and financial details
        document.getElementById('review-employmentType').textContent = formData.get('employmentType') || '-';
        document.getElementById('review-companyName').textContent = formData.get('companyName') || '-';
        document.getElementById('review-monthlyIncome').textContent = formData.get('monthlyIncome') ? `₹${parseInt(formData.get('monthlyIncome')).toLocaleString()}` : '-';

        // Update card preferences
        const withdrawalLimit = formData.get('withdrawalLimit');
        const shoppingLimit = formData.get('shoppingLimit');
        document.getElementById('review-withdrawalLimit').textContent = withdrawalLimit ? `₹${parseInt(withdrawalLimit).toLocaleString()}` : '-';
        document.getElementById('review-shoppingLimit').textContent = shoppingLimit ? `₹${parseInt(shoppingLimit).toLocaleString()}` : '-';
    }

    displaySelectedCardPreview() {
        const preview = document.getElementById('selectedCardPreview');
        const cardData = this.cardData[this.selectedCardType];
        
        preview.innerHTML = `
            <div class="review-title">Selected Debit Card</div>
            <div class="selected-card-mini ${this.selectedCardType}-card">
                <div class="card-logo">
                    <i class="fas fa-university"></i>
                    <span>Infinity Bank</span>
                </div>
                <div class="card-name">${cardData.name}</div>
                <div class="card-features-mini">
                    ${cardData.features.slice(0, 2).map(feature => `<span class="feature-mini">• ${feature}</span>`).join('')}
                </div>
            </div>
        `;
    }

    async handleSubmission(e) {
        e.preventDefault();

        if (!this.validateCurrentStep()) {
            return;
        }

        // Check terms acceptance
        if (!document.getElementById('termsAccepted').checked) {
            this.showNotification('Please accept the terms and conditions to proceed', 'error');
            return;
        }

        this.showLoading(true);

        try {
            // Simulate API call
            await this.simulateDelay(2000);

            // Collect form data
            const formData = new FormData(document.getElementById('debitCardForm'));
            
            // Generate application reference
            const applicationRef = `INF-DB-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
            
            // Show success page
            document.getElementById('card-application').style.display = 'none';
            document.getElementById('application-success').style.display = 'block';
            
            // Update success page details
            document.getElementById('applicationRef').textContent = applicationRef;
            document.getElementById('successCardType').textContent = this.cardData[this.selectedCardType].name;

            // Scroll to success section
            document.getElementById('application-success').scrollIntoView({ behavior: 'smooth' });

            this.showNotification('Debit card application submitted successfully!', 'success');

        } catch (error) {
            this.showNotification('Failed to submit application. Please try again.', 'error');
        } finally {
            this.showLoading(false);
        }
    }

    showLoading(show) {
        const submitBtn = document.getElementById('submitApplication');
        const btnText = submitBtn.querySelector('.btn-text');
        const btnLoader = submitBtn.querySelector('.btn-loader');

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

        document.body.appendChild(notification);
        setTimeout(() => notification.classList.add('show'), 100);
        setTimeout(() => this.hideNotification(notification), 5000);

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

// Initialize debit card application system
document.addEventListener('DOMContentLoaded', () => {
    const debitCardApp = new DebitCardApplicationSystem();

    // Add 3D card effects
    document.querySelectorAll('.debit-card-visual').forEach(card => {
        card.addEventListener('mousemove', (e) => {
            const rect = card.getBoundingClientRect();
            const x = e.clientX - rect.left;
            const y = e.clientY - rect.top;
            
            const centerX = rect.width / 2;
            const centerY = rect.height / 2;
            
            const rotateX = (y - centerY) / 10;
            const rotateY = (centerX - x) / 10;
            
            card.style.transform = `perspective(1000px) rotateX(${rotateX}deg) rotateY(${rotateY}deg)`;
        });
        
        card.addEventListener('mouseleave', () => {
            card.style.transform = 'perspective(1000px) rotateX(0deg) rotateY(0deg)';
        });
    });

    // Card selection animations
    document.querySelectorAll('.debit-card-option').forEach(option => {
        option.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
            this.querySelector('.debit-card-visual').style.transform = 'scale(1.05)';
        });
        
        option.addEventListener('mouseleave', function() {
            if (!this.classList.contains('selected')) {
                this.style.transform = 'translateY(0)';
                this.querySelector('.debit-card-visual').style.transform = 'scale(1)';
            }
        });
    });

    // Form field animations
    document.querySelectorAll('input, select, textarea').forEach(field => {
        field.addEventListener('focus', function() {
            this.parentNode.classList.add('focused');
        });
        
        field.addEventListener('blur', function() {
            if (!this.value) {
                this.parentNode.classList.remove('focused');
            }
        });
    });

    // PAN number formatting
    const panInput = document.getElementById('panNumber');
    if (panInput) {
        panInput.addEventListener('input', function(e) {
            e.target.value = e.target.value.toUpperCase();
        });
    }

    // Aadhar number formatting
    const aadharInput = document.getElementById('aadharNumber');
    if (aadharInput) {
        aadharInput.addEventListener('input', function(e) {
            e.target.value = e.target.value.replace(/\D/g, '').substring(0, 12);
        });
    }

    // Income formatting
    const incomeInput = document.getElementById('monthlyIncome');
    if (incomeInput) {
        incomeInput.addEventListener('input', function(e) {
            const value = e.target.value.replace(/[^\d]/g, '');
            e.target.value = value;
        });
    }

    // Account balance validation based on card type
    const accountBalance = document.getElementById('monthlyIncome');
    if (accountBalance) {
        accountBalance.addEventListener('blur', function() {
            if (debitCardApp.selectedCardType) {
                const cardData = debitCardApp.cardData[debitCardApp.selectedCardType];
                const income = parseInt(this.value);
                
                if (income && income >= cardData.minIncome) {
                    const estimatedBalance = income * 3; // Rough estimate
                    if (estimatedBalance >= cardData.minBalance) {
                        debitCardApp.showNotification(
                            `Based on your income, you likely meet the minimum balance requirement of ₹${cardData.minBalance.toLocaleString()} for ${cardData.name}`, 
                            'success'
                        );
                    } else {
                        debitCardApp.showNotification(
                            `Please ensure you maintain minimum balance of ₹${cardData.minBalance.toLocaleString()} for ${cardData.name}`, 
                            'info'
                        );
                    }
                }
            }
        });
    }
});
