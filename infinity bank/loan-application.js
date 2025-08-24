// Loan Application System for Infinity Bank
class LoanApplicationSystem {
    constructor() {
        this.currentStep = 1;
        this.totalSteps = 5;
        this.selectedLoanType = null;
        this.formData = {};
        this.init();
    }

    init() {
        this.bindEvents();
        this.initFileUploads();
        this.updateTenureOptions();
    }

    bindEvents() {
        // Loan type selection
        document.querySelectorAll('.loan-select-btn').forEach(btn => {
            btn.addEventListener('click', (e) => this.selectLoanType(e));
        });

        // Step navigation
        document.querySelectorAll('.next-step').forEach(btn => {
            btn.addEventListener('click', () => this.nextStep());
        });

        document.querySelectorAll('.prev-step').forEach(btn => {
            btn.addEventListener('click', () => this.prevStep());
        });

        // Form submission
        const form = document.getElementById('loanApplicationForm');
        if (form) {
            form.addEventListener('submit', (e) => this.handleSubmission(e));
        }

        // Real-time validation
        this.initFormValidation();

        // EMI calculation
        document.getElementById('loanAmount').addEventListener('input', () => this.calculateEMI());
        document.getElementById('loanTenure').addEventListener('change', () => this.calculateEMI());

        // Dynamic field visibility based on loan type
        this.initDynamicFields();
    }

    selectLoanType(e) {
        const card = e.target.closest('.loan-type-card');
        if (!card) {
            return;
        }
        
        const loanType = card.dataset.loanType;
        
        // Update selected loan type
        this.selectedLoanType = loanType;

        // Update UI
        document.querySelectorAll('.loan-type-card').forEach(c => c.classList.remove('selected'));
        card.classList.add('selected');

        // Update form titles
        this.updateFormTitles(loanType);

        // Show application form
        const loanSelection = document.getElementById('loan-selection');
        const loanApplication = document.getElementById('loan-application');
        
        if (loanSelection && loanApplication) {
            loanSelection.style.display = 'none';
            loanApplication.style.display = 'block';
        }

        // Show relevant loan-specific fields
        this.showLoanSpecificFields(loanType);

        // Scroll to form
        if (loanApplication) {
            loanApplication.scrollIntoView({ behavior: 'smooth' });
        }
    }

    updateFormTitles(loanType) {
        const titles = {
            car: { title: 'Car Loan Application', description: 'Apply for your dream car with competitive interest rates' },
            home: { title: 'Home Loan Application', description: 'Finance your dream home with flexible repayment options' },
            personal: { title: 'Personal Loan Application', description: 'Get instant personal loans for your needs' },
            health: { title: 'Health Loan Application', description: 'Medical emergency loans with quick approval' },
            business: { title: 'Business Loan Application', description: 'Fuel your business growth with our business loans' },
            education: { title: 'Education Loan Application', description: 'Invest in your future with our education loans' }
        };

        document.getElementById('loan-form-title').textContent = titles[loanType].title;
        document.getElementById('loan-form-description').textContent = titles[loanType].description;
        document.getElementById('loan-details-title').textContent = `${titles[loanType].title.split(' ')[0]} Loan Details`;
    }

    showLoanSpecificFields(loanType) {
        // Hide all loan-specific fields first
        document.querySelectorAll('.loan-fields').forEach(field => {
            field.style.display = 'none';
        });

        // Show relevant fields
        const fieldClass = `.${loanType}-loan-fields`;
        const fields = document.querySelector(fieldClass);
        if (fields) {
            fields.style.display = 'block';
        }

        // Update tenure options based on loan type
        this.updateTenureOptions(loanType);
    }

    updateTenureOptions(loanType = this.selectedLoanType) {
        const tenureSelect = document.getElementById('loanTenure');
        const options = tenureSelect.querySelectorAll('option');
        
        // Define max tenure for each loan type
        const maxTenures = {
            car: 7,
            home: 30,
            personal: 5,
            health: 5,
            business: 7,
            education: 15
        };

        const maxTenure = maxTenures[loanType] || 30;

        options.forEach(option => {
            if (option.value) {
                const tenure = parseInt(option.value);
                option.style.display = tenure <= maxTenure ? 'block' : 'none';
            }
        });
    }

    nextStep() {
        if (this.validateCurrentStep()) {
            if (this.currentStep < this.totalSteps) {
                // Hide current step
                document.getElementById(`step-${this.currentStep}`).classList.remove('active');
                
                this.currentStep++;

                // Show next step
                document.getElementById(`step-${this.currentStep}`).classList.add('active');

                // Update review if it's the last step
                if (this.currentStep === this.totalSteps) {
                    this.updateReviewSection();
                }

                // Scroll to top of form
                document.querySelector('.application-form').scrollIntoView({ behavior: 'smooth' });
            }
        }
    }

    prevStep() {
        if (this.currentStep > 1) {
            // Hide current step
            document.getElementById(`step-${this.currentStep}`).classList.remove('active');
            
            this.currentStep--;

            // Show previous step
            document.getElementById(`step-${this.currentStep}`).classList.add('active');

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
            // Specific validations based on field type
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
                case 'pinCode':
                    if (!/^[1-9][0-9]{5}$/.test(value)) {
                        isValid = false;
                        errorMessage = 'Please enter a valid 6-digit PIN code';
                    }
                    break;
                case 'dateOfBirth':
                    const age = this.calculateAge(new Date(value));
                    if (age < 18 || age > 70) {
                        isValid = false;
                        errorMessage = 'Age must be between 18 and 70 years';
                    }
                    break;
                case 'grossIncome':
                case 'netIncome':
                    if (parseInt(value) < 10000) {
                        isValid = false;
                        errorMessage = 'Minimum income should be ₹10,000';
                    }
                    break;
                case 'loanAmount':
                    const amount = parseInt(value);
                    if (amount < 50000) {
                        isValid = false;
                        errorMessage = 'Minimum loan amount is ₹50,000';
                    } else if (amount > this.getMaxLoanAmount()) {
                        isValid = false;
                        errorMessage = `Maximum loan amount for ${this.selectedLoanType} loan is ₹${this.getMaxLoanAmount().toLocaleString()}`;
                    }
                    break;
            }
        }

        if (!isValid) {
            this.showFieldError(fieldName, errorMessage);
        }

        return isValid;
    }

    getMaxLoanAmount() {
        const maxAmounts = {
            car: 5000000,      // 50 Lakhs
            home: 10000000,    // 1 Crore
            personal: 4000000, // 40 Lakhs
            health: 2000000,   // 20 Lakhs
            business: 10000000, // 1 Crore
            education: 5000000  // 50 Lakhs
        };
        return maxAmounts[this.selectedLoanType] || 5000000;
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
        // Add real-time validation to form fields
        const formFields = document.querySelectorAll('input, select, textarea');
        formFields.forEach(field => {
            field.addEventListener('blur', () => this.validateField(field));
            field.addEventListener('input', () => this.clearFieldError(field.name));
        });
    }

    initFileUploads() {
        const fileInputs = document.querySelectorAll('input[type="file"]');
        fileInputs.forEach(input => {
            input.addEventListener('change', (e) => this.handleFileUpload(e));
        });
    }

    handleFileUpload(e) {
        const file = e.target.files[0];
        const label = e.target.nextElementSibling;
        
        if (file) {
            // Validate file size (5MB limit)
            if (file.size > 5 * 1024 * 1024) {
                this.showNotification('File size should not exceed 5MB', 'error');
                e.target.value = '';
                return;
            }

            // Validate file type
            const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf'];
            if (!allowedTypes.includes(file.type)) {
                this.showNotification('Only JPG, PNG, and PDF files are allowed', 'error');
                e.target.value = '';
                return;
            }

            // Update label
            label.classList.add('file-selected');
            label.querySelector('span').textContent = `Selected: ${file.name}`;
            label.querySelector('i').className = 'fas fa-check-circle';
        } else {
            // Reset label
            label.classList.remove('file-selected');
            label.querySelector('span').textContent = 'Click to upload or drag and drop';
            label.querySelector('i').className = 'fas fa-cloud-upload-alt';
        }
    }

    calculateEMI() {
        const loanAmount = parseFloat(document.getElementById('loanAmount').value) || 0;
        const tenure = parseInt(document.getElementById('loanTenure').value) || 0;
        
        if (loanAmount && tenure) {
            const interestRates = {
                car: 7.5,
                home: 6.8,
                personal: 10.5,
                health: 9.5,
                business: 8.5,
                education: 8.0
            };

            const annualRate = interestRates[this.selectedLoanType] || 10;
            const monthlyRate = annualRate / 100 / 12;
            const totalMonths = tenure * 12;

            const emi = (loanAmount * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / 
                       (Math.pow(1 + monthlyRate, totalMonths) - 1);

            // Store calculated EMI for display in review
            this.calculatedEMI = Math.round(emi);
        }
    }

    updateReviewSection() {
        // Collect all form data
        const formData = new FormData(document.getElementById('loanApplicationForm'));
        
        // Update personal information
        document.getElementById('review-fullName').textContent = formData.get('fullName') || '-';
        document.getElementById('review-dateOfBirth').textContent = formData.get('dateOfBirth') || '-';
        document.getElementById('review-mobileNumber').textContent = formData.get('mobileNumber') || '-';
        document.getElementById('review-emailAddress').textContent = formData.get('emailAddress') || '-';

        // Update employment information
        document.getElementById('review-employmentType').textContent = formData.get('employmentType') || '-';
        document.getElementById('review-companyName').textContent = formData.get('companyName') || '-';
        document.getElementById('review-grossIncome').textContent = formData.get('grossIncome') ? `₹${parseInt(formData.get('grossIncome')).toLocaleString()}` : '-';
        document.getElementById('review-netIncome').textContent = formData.get('netIncome') ? `₹${parseInt(formData.get('netIncome')).toLocaleString()}` : '-';

        // Update loan information
        document.getElementById('review-loanType').textContent = this.selectedLoanType ? this.selectedLoanType.charAt(0).toUpperCase() + this.selectedLoanType.slice(1) + ' Loan' : '-';
        document.getElementById('review-loanAmount').textContent = formData.get('loanAmount') ? `₹${parseInt(formData.get('loanAmount')).toLocaleString()}` : '-';
        document.getElementById('review-loanTenure').textContent = formData.get('loanTenure') ? `${formData.get('loanTenure')} Year${formData.get('loanTenure') > 1 ? 's' : ''}` : '-';
        
        // Calculate and show EMI
        this.calculateEMI();
        document.getElementById('review-estimatedEMI').textContent = this.calculatedEMI ? `₹${this.calculatedEMI.toLocaleString()}` : '-';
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
            const formData = new FormData(document.getElementById('loanApplicationForm'));
            
            // Generate application reference
            const applicationRef = `INF-${this.selectedLoanType.toUpperCase()}-${new Date().getFullYear()}-${Math.random().toString(36).substr(2, 5).toUpperCase()}`;
            
            // Show success page
            document.getElementById('loan-application').style.display = 'none';
            document.getElementById('application-success').style.display = 'block';
            
            // Update success page details
            document.getElementById('applicationRef').textContent = applicationRef;
            document.getElementById('successLoanType').textContent = this.selectedLoanType.charAt(0).toUpperCase() + this.selectedLoanType.slice(1) + ' Loan';
            document.getElementById('successLoanAmount').textContent = `₹${parseInt(formData.get('loanAmount')).toLocaleString()}`;

            // Scroll to success section
            document.getElementById('application-success').scrollIntoView({ behavior: 'smooth' });

            this.showNotification('Loan application submitted successfully!', 'success');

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

    initDynamicFields() {
        // Employment type change handler
        document.getElementById('employmentType').addEventListener('change', (e) => {
            const companyLabel = document.querySelector('label[for="companyName"]');
            if (e.target.value === 'self-employed' || e.target.value === 'business') {
                companyLabel.textContent = 'Business/Organization Name *';
            } else {
                companyLabel.textContent = 'Company/Organization Name *';
            }
        });

        // Marital status change for dependent fields
        document.getElementById('maritalStatus').addEventListener('change', (e) => {
            // Could add spouse details section for married applicants
        });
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

// EMI Calculator utility
class EMICalculator {
    static calculate(principal, rate, tenure) {
        const monthlyRate = rate / 100 / 12;
        const totalMonths = tenure * 12;
        
        const emi = (principal * monthlyRate * Math.pow(1 + monthlyRate, totalMonths)) / 
                   (Math.pow(1 + monthlyRate, totalMonths) - 1);
        
        return {
            emi: Math.round(emi),
            totalInterest: Math.round((emi * totalMonths) - principal),
            totalAmount: Math.round(emi * totalMonths)
        };
    }
}

// Initialize loan application system when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    const loanApp = new LoanApplicationSystem();
    
    // Add ripple effect to buttons
    document.querySelectorAll('.btn').forEach(btn => {
        btn.addEventListener('click', function(e) {
            const ripple = document.createElement('div');
            const rect = this.getBoundingClientRect();
            const size = Math.max(rect.width, rect.height);
            const x = e.clientX - rect.left - size / 2;
            const y = e.clientY - rect.top - size / 2;
            
            ripple.style.width = ripple.style.height = size + 'px';
            ripple.style.left = x + 'px';
            ripple.style.top = y + 'px';
            ripple.classList.add('ripple-effect');
            
            this.appendChild(ripple);
            
            setTimeout(() => {
                if (ripple.parentNode) {
                    ripple.parentNode.removeChild(ripple);
                }
            }, 600);
        });
    });

    // Add hover effects to loan type cards
    document.querySelectorAll('.loan-type-card').forEach(card => {
        card.addEventListener('mouseenter', function() {
            this.style.transform = 'translateY(-10px) scale(1.02)';
        });
        
        card.addEventListener('mouseleave', function() {
            if (!this.classList.contains('selected')) {
                this.style.transform = 'translateY(0) scale(1)';
            }
        });
    });

    // Add form field focus animations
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

    // Progress bar animation
    const observer = new IntersectionObserver((entries) => {
        entries.forEach(entry => {
            if (entry.isIntersecting) {
                entry.target.style.opacity = '1';
                entry.target.style.transform = 'translateY(0)';
            }
        });
    });

    document.querySelectorAll('.form-step, .loan-type-card').forEach(el => {
        observer.observe(el);
    });
});
