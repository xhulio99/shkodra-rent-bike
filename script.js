// ==========================================
// API / EXCEL BOOKING TRACKING
// Add your tracking API URL to push details directly to Excel/Google Sheets
// ==========================================
const API_URL = 'YOUR_API_URL'; // REPLACE HERE

// ==========================================
// EMAILJS CONFIGURATION
// Create an account at emailjs.com to get these keys entirely for free.
// ==========================================
const EMAILJS_PUBLIC_KEY = 'YOUR_PUBLIC_KEY';    // Extract from Account > API Keys
const EMAILJS_SERVICE_ID = 'YOUR_SERVICE_ID';    // Extract from Email Services
const EMAILJS_TEMPLATE_USER = 'YOUR_USER_TEMPLATE_ID';    // Template for the Customer Email
const EMAILJS_TEMPLATE_OWNER = 'YOUR_OWNER_TEMPLATE_ID';  // Template for the Owner Email

// Force page to always load at the absolute top on reload
if (history.scrollRestoration) {
    history.scrollRestoration = 'manual';
}

document.addEventListener('DOMContentLoaded', () => {
    window.scrollTo(0, 0);
    // Initialize EmailJS
    if(typeof emailjs !== 'undefined') {
        // emailjs.init(EMAILJS_PUBLIC_KEY); // Uncomment when real key is provided
    }
    // 1. Sticky Navbar & Mobile Menu
    const navbar = document.getElementById('navbar');
    window.addEventListener('scroll', () => {
        if (window.scrollY > 50) {
            navbar.classList.add('scrolled');
        } else {
            navbar.classList.remove('scrolled');
        }
    });

    const mobileToggle = document.getElementById('mobile-toggle');
    const navMenu = document.getElementById('nav-menu');
    mobileToggle.addEventListener('click', () => {
        navMenu.classList.toggle('active');
        const icon = mobileToggle.querySelector('i');
        icon.classList.toggle('fa-bars');
        icon.classList.toggle('fa-times');
    });

    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            navMenu.classList.remove('active');
            mobileToggle.querySelector('i').className = 'fas fa-bars';
        });
    });

    // 2. Booking Tabs & Links Switching
    const tabBtns = document.querySelectorAll('.tab-btn');
    const formsArr = document.querySelectorAll('.booking-form');
    const ctaHooks = document.querySelectorAll('.cta-book');

    const switchTab = (tabId) => {
        tabBtns.forEach(btn => btn.classList.remove('active'));
        const activeBtn = document.querySelector(`.tab-btn[data-target="form-${tabId}"]`);
        if(activeBtn) activeBtn.classList.add('active');

        formsArr.forEach(form => form.classList.remove('active'));
        const activeForm = document.getElementById(`form-${tabId}`);
        if(activeForm) activeForm.classList.add('active');
    };

    tabBtns.forEach(btn => {
        btn.addEventListener('click', () => {
            switchTab(btn.getAttribute('data-target').replace('form-', ''));
        });
    });

    ctaHooks.forEach(cta => {
        cta.addEventListener('click', () => {
            const targetTab = cta.getAttribute('data-tab');
            if(targetTab) switchTab(targetTab);
        });
    });

    // 3. File Upload Preview & Handling
    const handleFileUpload = (inputId, labelId, previewId) => {
        const input = document.getElementById(inputId);
        const label = document.getElementById(labelId);
        const preview = document.getElementById(previewId);

        input.addEventListener('change', function(e) {
            const file = this.files[0];
            if(file) {
                label.innerHTML = `<i class="fas fa-check"></i> ${file.name}`;
                label.style.borderColor = 'var(--primary)';
                label.style.color = 'var(--black)';
                label.style.backgroundColor = 'rgba(246, 201, 14, 0.1)';

                // Image Preview if applicable
                if (file.type.startsWith('image/')) {
                    const reader = new FileReader();
                    reader.onload = function(e) {
                        preview.innerHTML = `<img src="${e.target.result}" alt="ID Preview">`;
                    }
                    reader.readAsDataURL(file);
                } else {
                    preview.innerHTML = `<span style="font-size:0.9rem; color:var(--gray);"><i class="fas fa-file-pdf"></i> PDF Attached</span>`;
                }
            } else {
                label.innerHTML = `<i class="fas fa-upload"></i> Choose File`;
                label.style.borderColor = '#ccc';
                preview.innerHTML = '';
            }
        });
    };

    handleFileUpload('bike-id', 'bike-id-label', 'bike-preview');
    handleFileUpload('lug-id', 'lug-id-label', 'lug-preview');

    // 4. Form Validation & Submission Logic
    const alertBox = document.getElementById('form-alert');

    const validateForm = (form) => {
        let isValid = true;
        const inputs = form.querySelectorAll('input[required]');
        
        inputs.forEach(input => {
            if(!input.value.trim()) {
                input.classList.add('is-invalid');
                isValid = false;
            } else {
                input.classList.remove('is-invalid');
            }
        });
        return isValid;
    };

    // Email logic handles
    const sendEmails = async (bookingData) => {
        // If keys are missing, gracefully mock the network send so the UI continues working for demo
        if(EMAILJS_PUBLIC_KEY === 'YOUR_PUBLIC_KEY') {
            return new Promise(resolve => setTimeout(resolve, 1500));
        }

        const templateParamsUser = {
            to_name: bookingData.firstName,
            to_email: bookingData.email,
            service: bookingData.service,
            date: bookingData.date,
            time: bookingData.time,
            quantity: bookingData.quantity
        };

        const templateParamsOwner = {
            to_email: 'owner@shkodrarentbike.com',
            service: bookingData.service,
            customer_name: `${bookingData.firstName} ${bookingData.lastName}`,
            customer_email: bookingData.email,
            customer_phone: bookingData.phone,
            quantity: bookingData.quantity,
            date: bookingData.date,
            time: bookingData.time
        };

        // Send both emails concurrently
        await Promise.all([
            emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_USER, templateParamsUser),
            emailjs.send(EMAILJS_SERVICE_ID, EMAILJS_TEMPLATE_OWNER, templateParamsOwner)
        ]);
    };

    const processFormSubmission = async (e, formIdPrefix) => {
        e.preventDefault();
        const form = e.target;
        const serviceName = form.getAttribute('data-type');
        
        if(!validateForm(form)) {
            alertBox.classList.remove('hidden', 'success');
            alertBox.classList.add('error');
            alertBox.innerHTML = '<i class="fas fa-exclamation-triangle"></i> Please fill in all required fields and upload your ID.';
            return;
        }

        alertBox.classList.add('hidden');
        
        const btnSubmit = form.querySelector('button[type="submit"]');
        const originalBtnHTML = btnSubmit.innerHTML;
        btnSubmit.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Sending...';
        btnSubmit.disabled = true;

        // Collect Data dynamically based on clean form wrapper ID bounds
        const prefix = formIdPrefix;
        const bookingData = {
            service: serviceName,
            firstName: document.getElementById(`${prefix}-fname`).value,
            lastName: document.getElementById(`${prefix}-lname`).value,
            email: document.getElementById(`${prefix}-email`).value,
            phone: document.getElementById(`${prefix}-phone`).value,
            quantity: document.getElementById(`${prefix}-qty`).value,
            date: document.getElementById(`${prefix}-date`).value,
            time: document.getElementById(`${prefix}-time`).value,
            createdAt: new Date().toISOString()
        };

        try {
            // Run HTTP POST array (Sheets) and Emails logic concurrently
            const tasks = [sendEmails(bookingData)];
            
            if(API_URL !== 'YOUR_API_URL') {
                tasks.push(
                    fetch(API_URL, {
                        method: "POST",
                        headers: { "Content-Type": "application/json" },
                        body: JSON.stringify(bookingData)
                    })
                );
            }

            // Await network requests
            await Promise.all(tasks);
            triggerSuccess(prefix, form, btnSubmit, originalBtnHTML);

        } catch (error) {
            alertBox.classList.remove('hidden', 'success');
            alertBox.classList.add('error');
            alertBox.innerHTML = '<i class="fas fa-times-circle"></i> Error sending booking. Please check your connection.';
            console.error(error);
            btnSubmit.innerHTML = originalBtnHTML;
            btnSubmit.disabled = false;
        }
    };

    const triggerSuccess = (prefix, form, btnSubmit, originalBtnHTML) => {
        alertBox.classList.remove('hidden', 'error');
        alertBox.classList.add('success');
        alertBox.innerHTML = '<i class="fas fa-check-circle"></i> Your booking request was sent successfully. Please check your email for confirmation.';

        btnSubmit.innerHTML = '<i class="fas fa-check"></i> Sent Successfully';
        btnSubmit.style.backgroundColor = 'var(--success-color)';
        btnSubmit.style.color = 'white';

        form.reset();
        document.getElementById(`${prefix}-preview`).innerHTML = '';
        const idLabel = document.getElementById(`${prefix}-id-label`);
        if(idLabel) {
            idLabel.innerHTML = `<i class="fas fa-upload"></i> Choose File`;
            idLabel.style.borderColor = '#ccc';
            idLabel.style.backgroundColor = 'var(--gray-light)';
        }

        setTimeout(() => {
            btnSubmit.innerHTML = originalBtnHTML;
            btnSubmit.disabled = false;
            btnSubmit.style = '';
            alertBox.classList.add('hidden');
        }, 5000);
    };

    document.getElementById('form-bike').addEventListener('submit', (e) => processFormSubmission(e, 'bike'));
    document.getElementById('form-luggage').addEventListener('submit', (e) => processFormSubmission(e, 'lug'));

    // Footer Year
    document.getElementById('year').textContent = new Date().getFullYear();
});
