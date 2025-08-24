// Credit Card Application System for Infinity Bank
class CreditCardApplicationSystem {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 4;
        this.selectedCardType = null;
        this.cardData = {
            platinum: {
                name: 'Infinity Platinum',
                minIncome: 50000,
                maxLimit: 1000000,
                annualFee: 5000,
                features: ['5% cashback on fuel', '2% reward points', 'Airport lounge access', 'No annual fee for 1st year']
            },
            gold: {
                name: 'Infinity Gold', 
                minIncome: 30000,
                maxLimit: 500000,
                annualFee: 2500,
                features: ['3% cashback on dining', '1.5% reward points', 'Movie discounts', 'Travel insurance']
            },
            classic: {
                name: 'Infinity Classic',
                minIncome: 15000,
                maxLimit: 200000,
                annualFee: 999,
                features: ['1% cashback', 'EMI conversion', 'Shopping discounts', 'Fraud protection']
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
        const form = document.getElementById('creditCardForm');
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
    }

    selectCard(e) {
        const cardOption = e.target.closest('.credit-card-option');
        const cardType = cardOption.dataset.cardType;
        
        // Update selected card
        this.selectedCardType = cardType;

        // Update UI
        document.querySelectorAll('.credit-card-option').forEach(option => {
            option.classList.remove('selected');
        });
        cardOption.classList.add('selected');

        // Update form title
        this.updateFormTitle(cardType);

        // Show application form
        document.getElementById('card-selection').style.display = 'none';
        document.getElementById('card-application').style.display = 'block';

        // Scroll to form
        document.getElementById('card-application').scrollIntoView({ behavior: 'smooth' });
    }

    updateFormTitle(cardType) {
        const cardName = this.cardData[cardType].name;
        document.getElementById('card-form-title').textContent = `${cardName} Application`;
        document.getElementById('card-form-description').textContent = `Complete your application for the ${cardName} credit card`;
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
                document.getElementById(`step-${this.currentStep}`).classList.add('block');
                document.querySelectorAll('.progress-step')[this.currentStep - 1].classList.add('active');

                // Update review if it's the last step
                if (this.currentStep === this.totalSteps) {
                    this.updateReviewSection();
                }

                updateFormTitle(cardType)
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

            // Scroll to top of form
            document.querySelector('.application-form').scrollIntoView({ behavior: 'smooth' });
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
        const formData = new FormData(document.getElementById('creditCardForm'));
        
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
        document.getElementById('review-preferredLimit').textContent = formData.get('preferredLimit') ? `₹${parseInt(formData.get('preferredLimit')).toLocaleString()}` : '-';
    }

    displaySelectedCardPreview() {
        const preview = document.getElementById('selectedCardPreview');
        const cardData = this.cardData[this.selectedCardType];
        
        preview.innerHTML = `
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
            const formData = new FormData(document.getElementById('creditCardForm'));
            
            // Generate application reference
            const applicationRef = `INF-CC-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 6).toUpperCase()}`;
            
            // Show success page
            document.getElementById('card-application').style.display = 'none';
            document.getElementById('application-success').style.display = 'block';
            
            // Update success page details
            document.getElementById('applicationRef').textContent = applicationRef;
            document.getElementById('successCardType').textContent = this.cardData[this.selectedCardType].name;
            document.getElementById('successCreditLimit').textContent = `₹${parseInt(formData.get('preferredLimit')).toLocaleString()}`;

            // Scroll to success section
            document.getElementById('application-success').scrollIntoView({ behavior: 'smooth' });

            this.showNotification('Credit card application submitted successfully!', 'success');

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

// Initialize credit card application system
document.addEventListener('DOMContentLoaded', () => {
    const cardApp = new CreditCardApplicationSystem();

    // Add 3D card effects
    document.querySelectorAll('.card-visual').forEach(card => {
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
    document.querySelectorAll('.credit-card-option').forEach(option => {
        option.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px)';
            this.querySelector('.card-visual').style.transform = 'scale(1.05)';
        });
        
        option.addEventListener('mouseleave', function() {
            if (!this.classList.contains('selected')) {
                this.style.transform = 'translateY(0)';
                this.querySelector('.card-visual').style.transform = 'scale(1)';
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
    const incomeInputs = ['monthlyIncome', 'otherIncome', 'existingLimit', 'monthlyEMI'];
    incomeInputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('input', function(e) {
                const value = e.target.value.replace(/[^\d]/g, '');
                e.target.value = value;
            });
        }
    });

    // Credit limit suggestions based on income
    const monthlyIncome = document.getElementById('monthlyIncome');
    const preferredLimit = document.getElementById('preferredLimit');
    
    if (monthlyIncome && preferredLimit) {
        monthlyIncome.addEventListener('blur', function() {
            const income = parseInt(this.value);
            if (income) {
                const suggestedLimit = Math.min(income * 3, 1000000);
                
                // Update limit options based on income
                const options = preferredLimit.querySelectorAll('option');
                options.forEach(option => {
                    if (option.value) {
                        const optionValue = parseInt(option.value);
                        if (optionValue > suggestedLimit) {
                            option.style.display = 'none';
                        } else {
                            option.style.display = 'block';
                        }
                    }
                });
            }
        });
    }
});
