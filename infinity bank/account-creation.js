// Account Creation Form JavaScript
(function() {
    'use strict';

    let currentStep = 1;
    let formData = {};

    // Initialize account creation functionality
    function init() {
        console.log('Initializing account creation...'); // Debug log
        setupAccountTypeSelection();
        setupStepNavigation();
        setupFileUploads();
        setupFormValidation();
        setupFormSubmission();
        console.log('Account creation initialized successfully'); // Debug log
    }

    // Account Type Selection
    function setupAccountTypeSelection() {
        const accountCards = document.querySelectorAll('.account-type-card');
        const selectButtons = document.querySelectorAll('.select-account-btn');
        
        selectButtons.forEach(button => {
            button.addEventListener('click', function() {
                const card = button.closest('.account-type-card');
                const accountType = card.getAttribute('data-account-type');
                
                // Remove active class from all cards
                accountCards.forEach(c => c.classList.remove('selected'));
                
                // Add active class to selected card
                card.classList.add('selected');
                
                // Set selected account type
                document.getElementById('selectedAccountType').value = accountType;
                
                // Show application form
                document.getElementById('applicationForm').style.display = 'block';
                
                // Scroll to form
                document.getElementById('applicationForm').scrollIntoView({
                    behavior: 'smooth'
                });
                
                // Show selection confirmation
                showNotification(`${card.querySelector('h3').textContent} selected successfully!`, 'success');
            });
        });
    }

    // Step Navigation
    function setupStepNavigation() {
        const nextButtons = document.querySelectorAll('.next-step');
        const prevButtons = document.querySelectorAll('.prev-step');
        
        nextButtons.forEach(button => {
            button.addEventListener('click', function() {
                console.log('Next button clicked, current step:', currentStep); // Debug log
                if (validateCurrentStep()) {
                    saveCurrentStepData();
                    goToNextStep();
                }
            });
        });
        
        prevButtons.forEach(button => {
            button.addEventListener('click', function() {
                console.log('Previous button clicked, current step:', currentStep); // Debug log
                goToPreviousStep();
            });
        });
    }

    // File Upload Handling
    function setupFileUploads() {
        const fileInputs = document.querySelectorAll('input[type="file"]');
        
        fileInputs.forEach(input => {
            input.addEventListener('change', function() {
                handleFileUpload(this);
            });
        });
    }

    function handleFileUpload(input) {
        const file = input.files[0];
        const label = document.querySelector(`label[for="${input.id}"]`);
        const statusDiv = label.querySelector('.upload-status') || createUploadStatus();
        
        if (!label.querySelector('.upload-status')) {
            label.appendChild(statusDiv);
        }
        
        if (file) {
            // Check file size (max 5MB)
            if (file.size > 5 * 1024 * 1024) {
                showNotification('File size should be less than 5MB', 'error');
                input.value = '';
                return;
            }
            
            // Check file type
            const allowedTypes = input.accept.split(',');
            const fileType = file.type;
            const isValidType = allowedTypes.some(type => {
                if (type.includes('*')) {
                    return fileType.startsWith(type.replace('*', ''));
                }
                return fileType === type;
            });
            
            if (!isValidType) {
                showNotification('Invalid file type. Please upload a valid document.', 'error');
                input.value = '';
                return;
            }
            
            // Update label
            label.classList.add('file-selected');
            const span = label.querySelector('span');
            span.textContent = file.name;
            
            // Show success status
            statusDiv.innerHTML = '<i class="fas fa-check-circle"></i> File uploaded successfully';
            statusDiv.className = 'upload-status success';
            
        } else {
            // Reset label
            label.classList.remove('file-selected');
            const span = label.querySelector('span');
            span.textContent = span.getAttribute('data-original-text') || 'Upload File';
            statusDiv.innerHTML = '';
            statusDiv.className = 'upload-status';
        }
    }

    function createUploadStatus() {
        const statusDiv = document.createElement('div');
        statusDiv.className = 'upload-status';
        return statusDiv;
    }

    // Form Validation
    function setupFormValidation() {
        const form = document.getElementById('accountApplicationForm');
        const inputs = form.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            input.addEventListener('blur', function() {
                validateField(this);
            });
            
            input.addEventListener('input', function() {
                clearFieldError(this);
            });
        });
    }

    function validateField(field) {
        const value = field.value.trim();
        let isValid = true;
        let errorMessage = '';

        // Required field validation
        if (field.hasAttribute('required') && !value) {
            isValid = false;
            errorMessage = 'This field is required';
        }
        
        // Specific field validations
        switch (field.type) {
            case 'email':
                if (value && !isValidEmail(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid email address';
                }
                break;
                
            case 'tel':
                if (value && !isValidPhone(value)) {
                    isValid = false;
                    errorMessage = 'Please enter a valid phone number';
                }
                break;
                
            case 'date':
                if (value && field.name === 'dateOfBirth') {
                    const age = calculateAge(new Date(value));
                    if (age < 18) {
                        isValid = false;
                        errorMessage = 'You must be at least 18 years old';
                    } else if (age > 100) {
                        isValid = false;
                        errorMessage = 'Please enter a valid date of birth';
                    }
                }
                break;
                
            case 'text':
                if (field.name === 'pincode' && value) {
                    if (!/^\d{6}$/.test(value)) {
                        isValid = false;
                        errorMessage = 'PIN code must be 6 digits';
                    }
                }
                break;
        }

        if (isValid) {
            showFieldSuccess(field);
        } else {
            showFieldError(field, errorMessage);
        }

        return isValid;
    }

    function validateCurrentStep() {
        console.log('Validating current step:', currentStep); // Debug log
        const currentStepElement = document.querySelector(`.form-step[data-step="${currentStep}"]`);
        
        if (!currentStepElement) {
            console.error('Current step element not found for step:', currentStep);
            return false;
        }
        
        const requiredFields = currentStepElement.querySelectorAll('[required]');
        console.log('Required fields found:', requiredFields.length); // Debug log
        
        let isValid = true;

        requiredFields.forEach(field => {
            if (!validateField(field)) {
                isValid = false;
            }
        });

        // Special validation for file uploads in step 3
        if (currentStep === 3) {
            const fileInputs = currentStepElement.querySelectorAll('input[type="file"][required]');
            fileInputs.forEach(input => {
                if (!input.files.length) {
                    showFieldError(input, 'Please upload the required document');
                    isValid = false;
                }
            });
        }

        console.log('Step validation result:', isValid); // Debug log
        
        if (!isValid) {
            showNotification('Please fill all required fields correctly', 'error');
        }

        return isValid;
    }

    // Step Navigation Functions
    function goToNextStep() {
        console.log('Going to next step from:', currentStep); // Debug log
        if (currentStep < 4) {
            currentStep++;
            console.log('New current step:', currentStep); // Debug log
            updateStepDisplay();
            updateProgressIndicator();
        }
    }

    function goToPreviousStep() {
        console.log('Going to previous step from:', currentStep); // Debug log
        if (currentStep > 1) {
            currentStep--;
            console.log('New current step:', currentStep); // Debug log
            updateStepDisplay();
            updateProgressIndicator();
        }
    }

    function updateStepDisplay() {
        // Hide all steps
        document.querySelectorAll('.form-step').forEach(step => {
            step.classList.remove('active');
        });
        
        // Show current step
        document.querySelector(`.form-step[data-step="${currentStep}"]`).classList.add('active');
        
        // Update review if on step 4
        if (currentStep === 4) {
            updateReviewSection();
        }
    }

    function updateProgressIndicator() {
        document.querySelectorAll('.progress-step').forEach(step => {
            const stepNumber = parseInt(step.getAttribute('data-step'));
            
            if (stepNumber < currentStep) {
                step.classList.add('completed');
                step.classList.remove('active');
            } else if (stepNumber === currentStep) {
                step.classList.add('active');
                step.classList.remove('completed');
            } else {
                step.classList.remove('active', 'completed');
            }
        });
    }

    // Save Step Data
    function saveCurrentStepData() {
        const currentStepElement = document.querySelector(`.form-step[data-step="${currentStep}"]`);
        const inputs = currentStepElement.querySelectorAll('input, select, textarea');
        
        inputs.forEach(input => {
            if (input.type === 'radio' || input.type === 'checkbox') {
                if (input.checked) {
                    formData[input.name] = input.value;
                }
            } else if (input.type === 'file') {
                if (input.files.length > 0) {
                    formData[input.name] = input.files[0].name;
                }
            } else {
                formData[input.name] = input.value;
            }
        });
    }

    // Update Review Section
    function updateReviewSection() {
        const reviewContainer = document.getElementById('applicationReview');
        const accountType = document.getElementById('selectedAccountType').value;
        
        const reviewHTML = `
            <div class="review-section">
                <h4>Account Type</h4>
                <p><strong>${getAccountTypeName(accountType)}</strong></p>
            </div>
            
            <div class="review-section">
                <h4>Personal Information</h4>
                <div class="review-grid">
                    <div class="review-item">
                        <span class="label">Name:</span>
                        <span class="value">${formData.firstName || ''} ${formData.lastName || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Date of Birth:</span>
                        <span class="value">${formatDate(formData.dateOfBirth) || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Gender:</span>
                        <span class="value">${formatGender(formData.gender) || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Father's Name:</span>
                        <span class="value">${formData.fatherName || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Mother's Name:</span>
                        <span class="value">${formData.motherName || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Occupation:</span>
                        <span class="value">${formatOccupation(formData.occupation) || ''}</span>
                    </div>
                </div>
            </div><br>
            
            <div class="review-section">
                <h4>Contact Information</h4>
                <div class="review-grid">
                    <div class="review-item">
                        <span class="label">Mobile:</span>
                        <span class="value">${formData.mobile || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Email:</span>
                        <span class="value">${formData.email || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Address:</span>
                        <span class="value">${formData.address || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">City:</span>
                        <span class="value">${formData.city || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">State:</span>
                        <span class="value">${formatState(formData.state) || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">PIN Code:</span>
                        <span class="value">${formData.pincode || ''}</span>
                    </div>
                </div>
            </div><br>
            
            <div class="review-section">
                <h4>Documents</h4>
                <div class="review-grid">
                    <div class="review-item">
                        <span class="label">Identity Proof:</span>
                        <span class="value">${formatDocumentType(formData.identityProof) || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Address Proof:</span>
                        <span class="value">${formatDocumentType(formData.addressProof) || ''}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Photograph:</span>
                        <span class="value">${formData.photoFile ? '✓ Uploaded' : 'Not uploaded'}</span>
                    </div>
                    <div class="review-item">
                        <span class="label">Signature:</span>
                        <span class="value">${formData.signatureFile ? '✓ Uploaded' : 'Not uploaded'}</span>
                    </div>
                </div>
            </div>
        `;
        
        reviewContainer.innerHTML = reviewHTML;
    }

    // Form Submission
    function setupFormSubmission() {
        const form = document.getElementById('accountApplicationForm');
        
        if (form) {
            // Add form submit event listener
            form.addEventListener('submit', function(e) {
                e.preventDefault();
                console.log('Form submission triggered'); // Debug log
                alert('Form submission event triggered!'); // Test alert
                
                // Validate the final step before submission
                if (validateCurrentStep()) {
                    handleFormSubmission();
                } else {
                    console.log('Validation failed, cannot submit'); // Debug log
                    showNotification('Please complete all required fields before submitting', 'error');
                }
            });
            
            // Also add direct click event listener to submit button as backup
            const submitButton = form.querySelector('button[type="submit"]');
            if (submitButton) {
                submitButton.addEventListener('click', function(e) {
                    e.preventDefault();
                    console.log('Submit button clicked directly'); // Debug log
                    alert('Submit button clicked!'); // Test alert
                    
                    // Validate the final step before submission
                    if (validateCurrentStep()) {
                        console.log('Validation passed, proceeding with submission'); // Debug log
                        handleFormSubmission();
                    } else {
                        console.log('Validation failed, cannot submit'); // Debug log
                        showNotification('Please complete all required fields before submitting', 'error');
                    }
                });
            } else {
                console.error('Submit button not found in form');
            }
        } else {
            console.error('Form not found: accountApplicationForm');
        }
    }

    function handleFormSubmission() {
        console.log('Handling form submission...'); // Debug log
        
        // Try multiple selectors to find the submit button
        let submitButton = document.querySelector('button[type="submit"]');
        if (!submitButton) {
            submitButton = document.querySelector('.btn-primary[type="submit"]');
        }
        if (!submitButton) {
            submitButton = document.querySelector('button.btn-primary');
        }
        
        if (!submitButton) {
            console.error('Submit button not found');
            showNotification('Error: Submit button not found', 'error');
            return;
        }
        
        console.log('Submit button found:', submitButton); // Debug log
        
        const originalText = submitButton.textContent;
        
        // Show loading state
        submitButton.textContent = 'Submitting Application...';
        submitButton.disabled = true;
        submitButton.classList.add('loading');
        
        // Save final step data
        saveCurrentStepData();
        
        // Simulate form submission
        setTimeout(() => {
            // Reset button
            submitButton.textContent = originalText;
            submitButton.disabled = false;
            submitButton.classList.remove('loading');
            
            // Show success message
            showSuccessMessage();
            
        }, 3000);
    }

    function showSuccessMessage() {
        const container = document.querySelector('.container');
        const successHTML = `
            <div class="application-success">
                <div class="success-icon">
                    <i class="fas fa-check-circle"></i>
                </div>
                <h2>Application Submitted Successfully!</h2>
                <p>Thank you for choosing Infinity Bank of India. Your account application has been submitted successfully.</p>
                <div class="application-details">
                    <p><strong>Application Reference Number:</strong> IBI${Date.now()}</p>
                    <p><strong>Expected Processing Time:</strong> 3-5 business days</p>
                    <p><strong>Next Steps:</strong> Our team will verify your documents and contact you within 24 hours.</p>
                </div>
                <div class="success-actions">
                    <button class="btn btn-primary" onclick="window.print()">Print Application</button>
                    <a href="index.html" class="btn btn-outline">Back to Home</a>
                </div>
            </div>
        `;
        
        container.innerHTML = successHTML;
        
        // Scroll to top
        window.scrollTo({
            top: 0,
            behavior: 'smooth'
        });
        
        // Show notification
        showNotification('Application submitted successfully! You will receive a confirmation message shortly.', 'success', 10000);
    }

    // Utility Functions
    function isValidEmail(email) {
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
        return emailRegex.test(email);
    }

    function isValidPhone(phone) {
        const phoneRegex = /^[6-9]\d{9}$/;
        return phoneRegex.test(phone.replace(/\D/g, ''));
    }

    function calculateAge(birthDate) {
        const today = new Date();
        let age = today.getFullYear() - birthDate.getFullYear();
        const monthDiff = today.getMonth() - birthDate.getMonth();
        
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birthDate.getDate())) {
            age--;
        }
        
        return age;
    }

    function formatDate(dateString) {
        if (!dateString) return '';
        const date = new Date(dateString);
        return date.toLocaleDateString('en-IN');
    }

    function formatGender(gender) {
        const genderMap = {
            'male': 'Male',
            'female': 'Female',
            'other': 'Other'
        };
        return genderMap[gender] || gender;
    }

    function formatOccupation(occupation) {
        const occupationMap = {
            'student': 'Student',
            'employed': 'Employed',
            'self-employed': 'Self Employed',
            'business': 'Business',
            'retired': 'Retired',
            'other': 'Other'
        };
        return occupationMap[occupation] || occupation;
    }

    function formatState(state) {
        const stateMap = {
            'andhra-pradesh': 'Andhra Pradesh',
            'assam': 'Assam',
            'bihar': 'Bihar',
            'gujarat': 'Gujarat',
            'haryana': 'Haryana',
            'karnataka': 'Karnataka',
            'kerala': 'Kerala',
            'madhya-pradesh': 'Madhya Pradesh',
            'maharashtra': 'Maharashtra',
            'rajasthan': 'Rajasthan',
            'tamil-nadu': 'Tamil Nadu',
            'telangana': 'Telangana',
            'uttar-pradesh': 'Uttar Pradesh',
            'west-bengal': 'West Bengal'
        };
        return stateMap[state] || state;
    }

    function formatDocumentType(docType) {
        const docTypeMap = {
            'aadhar': 'Aadhar Card',
            'passport': 'Passport',
            'voter-id': 'Voter ID',
            'driving-license': 'Driving License',
            'utility-bill': 'Utility Bill',
            'rent-agreement': 'Rent Agreement',
            'bank-statement': 'Bank Statement'
        };
        return docTypeMap[docType] || docType;
    }

    function getAccountTypeName(accountType) {
        const typeMap = {
            'savings': 'Savings Account',
            'current': 'Current Account',
            'student': 'Student Account'
        };
        return typeMap[accountType] || accountType;
    }

    function showFieldError(field, message) {
        clearFieldError(field);
        
        field.classList.add('field-error');
        
        const errorDiv = document.createElement('div');
        errorDiv.className = 'field-error-message';
        errorDiv.textContent = message;
        
        field.parentNode.appendChild(errorDiv);
    }

    function showFieldSuccess(field) {
        clearFieldError(field);
        field.classList.add('field-success');
    }

    function clearFieldError(field) {
        field.classList.remove('field-error', 'field-success');
        const errorMessage = field.parentNode.querySelector('.field-error-message');
        if (errorMessage) {
            errorMessage.remove();
        }
    }

    function showNotification(message, type = 'info', duration = 5000) {
        // Use the notification system from the main script
        if (window.InfinityBank && window.InfinityBank.notifications) {
            window.InfinityBank.notifications.show(message, type, duration);
        } else {
            // Fallback alert
            alert(message);
        }
    }

    // Initialize when DOM is ready
    document.addEventListener('DOMContentLoaded', init);

})();
