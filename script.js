// Global State
let currentUser = null;
let currentPage = 'dashboard';
let selectedStartDate = null;
let selectedEndDate = null;

// Initialize App
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
});

function initializeApp() {
    // Setup event listeners first
    setupEventListeners();
    
    // Check if user is logged in
    const savedUser = localStorage.getItem('currentUser');
    if (savedUser) {
        currentUser = JSON.parse(savedUser);
        showDashboard();
    } else {
        showLogin();
    }
    
    // Initialize calendars
    initializeCalendars();
    
    // Update time
    updateDateTime();
    setInterval(updateDateTime, 1000);
    
    // Logo rotation disabled - keeping RishiGO fixed
}

function setupEventListeners() {
    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', handleLogin);
    }
    
    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', handleLogout);
    }
    
    // Menu items
    const menuItems = document.querySelectorAll('.menu-item[data-page]');
    menuItems.forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const page = this.getAttribute('data-page');
            navigateToPage(page);
        });
    });
    
    // Add Event button
    const addEventBtn = document.getElementById('addEventBtn');
    if (addEventBtn) {
        addEventBtn.addEventListener('click', function() {
            showReimbursementForm();
        });
    }
    
    // Reimburse button
    const reimburseBtn = document.getElementById('reimburseBtn');
    if (reimburseBtn) {
        reimburseBtn.addEventListener('click', function() {
            showReimbursementForm();
        });
    }
    
    // Dark mode toggle
    const darkModeToggle = document.getElementById('darkModeToggle');
    if (darkModeToggle) {
        darkModeToggle.addEventListener('change', function() {
            document.body.classList.toggle('dark-mode');
            localStorage.setItem('darkMode', this.checked);
        });
        
        // Load saved dark mode preference
        const savedDarkMode = localStorage.getItem('darkMode') === 'true';
        darkModeToggle.checked = savedDarkMode;
        if (savedDarkMode) {
            document.body.classList.add('dark-mode');
        }
    }
    
    // Number input controls
    document.querySelectorAll('.number-input .minus').forEach(btn => {
        btn.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            const value = parseInt(input.value) || 0;
            if (value > 0) {
                input.value = value - 1;
            }
        });
    });
    
    document.querySelectorAll('.number-input .plus').forEach(btn => {
        btn.addEventListener('click', function() {
            const input = this.parentElement.querySelector('input');
            const value = parseInt(input.value) || 0;
            input.value = value + 1;
        });
    });
    
    // File upload
    const uploadArea = document.querySelector('.upload-area');
    const fileUpload = document.getElementById('fileUpload');
    const btnBrowse = document.querySelector('.btn-browse');
    
    if (uploadArea && fileUpload) {
        uploadArea.addEventListener('click', function() {
            fileUpload.click();
        });
        
        uploadArea.addEventListener('dragover', function(e) {
            e.preventDefault();
            this.style.borderColor = 'var(--primary-color)';
        });
        
        uploadArea.addEventListener('dragleave', function() {
            this.style.borderColor = 'var(--border-color)';
        });
        
        uploadArea.addEventListener('drop', function(e) {
            e.preventDefault();
            this.style.borderColor = 'var(--border-color)';
            const files = e.dataTransfer.files;
            handleFiles(files);
        });
        
        fileUpload.addEventListener('change', function() {
            handleFiles(this.files);
        });
    }
    
    if (btnBrowse) {
        btnBrowse.addEventListener('click', function(e) {
            e.stopPropagation();
            fileUpload.click();
        });
    }
    
    // Form submission
    const reimbursementFormElement = document.getElementById('reimbursementFormElement');
    if (reimbursementFormElement) {
        reimbursementFormElement.addEventListener('submit', function(e) {
            e.preventDefault();
            handleFormSubmit();
        });
    }
    
    // Cancel button
    const btnCancel = document.querySelector('.btn-cancel');
    if (btnCancel) {
        btnCancel.addEventListener('click', function() {
            navigateToPage('dashboard');
        });
    }
    
    // Date inputs
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    
    if (startDateInput) {
        startDateInput.addEventListener('click', function() {
            toggleCalendar('calendar1');
        });
    }
    
    if (endDateInput) {
        endDateInput.addEventListener('click', function() {
            toggleCalendar('calendar2');
        });
    }
    
    // Event cards click to track
    document.querySelectorAll('.event-item').forEach(item => {
        item.addEventListener('click', function() {
            showTrackEventPage();
        });
    });
    
    // Logo text - keeping RishiGO fixed (rotation disabled)
}

// Login/Logout Functions
function toggleAuthForm(formType) {
    const signupForm = document.getElementById('signupForm');
    const loginForm = document.getElementById('loginForm');
    
    if (formType === 'login') {
        signupForm.classList.remove('active');
        signupForm.style.display = 'none';
        loginForm.classList.add('active');
        loginForm.style.display = 'block';
    } else {
        loginForm.classList.remove('active');
        loginForm.style.display = 'none';
        signupForm.classList.add('active');
        signupForm.style.display = 'block';
    }
    return false;
}

function handleSignup() {
    const name = document.getElementById('signupName').value;
    const email = document.getElementById('signupEmail').value;
    const password = document.getElementById('signupPassword').value;
    
    if (name && email && password) {
        currentUser = {
            name: name,
            email: email,
            role: 'NST Student',
            loginTime: new Date().toISOString()
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        alert('Account created successfully! Welcome to SmallSteps!');
        showDashboard();
    } else {
        alert('Please fill in all fields');
    }
}

function handleLogin() {
    const email = document.getElementById('loginEmailInput').value;
    const password = document.getElementById('loginPasswordInput').value;
    
    console.log('Login attempt:', email);
    
    if (email && password) {
        currentUser = {
            email: email,
            name: email.split('@')[0],
            role: 'NST Student',
            loginTime: new Date().toISOString()
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        console.log('Login successful, showing dashboard');
        showDashboard();
    } else {
        alert('Please enter email and password');
    }
}

function doLogin() {
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    console.log('Login attempt:', email);
    
    if (email && password) {
        currentUser = {
            email: email,
            name: email.split('@')[0],
            role: 'NST Student',
            loginTime: new Date().toISOString()
        };
        
        localStorage.setItem('currentUser', JSON.stringify(currentUser));
        console.log('Login successful, showing dashboard');
        showDashboard();
    } else {
        alert('Please enter email and password');
    }
}

function handleLogout(e) {
    e.preventDefault();
    
    if (confirm('Are you sure you want to logout?')) {
        currentUser = null;
        localStorage.removeItem('currentUser');
        showLogin();
    }
}

function showLogin() {
    console.log('Showing login screen');
    const loginScreen = document.getElementById('loginScreen');
    const mainDashboard = document.getElementById('mainDashboard');
    
    if (loginScreen) loginScreen.style.display = 'flex';
    if (mainDashboard) mainDashboard.style.display = 'none';
}

function showDashboard() {
    console.log('Showing dashboard');
    const loginScreen = document.getElementById('loginScreen');
    const mainDashboard = document.getElementById('mainDashboard');
    
    if (loginScreen) loginScreen.style.display = 'none';
    if (mainDashboard) mainDashboard.style.display = 'block';
}

// Navigation
function navigateToPage(page) {
    console.log('=== NAVIGATION DEBUG ===');
    console.log('Navigating to page:', page);
    currentPage = page;
    
    // Update menu active state
    document.querySelectorAll('.menu-item').forEach(item => {
        item.classList.remove('active');
    });
    
    const activeMenuItem = document.querySelector(`.menu-item[data-page="${page}"]`);
    if (activeMenuItem) {
        activeMenuItem.classList.add('active');
        console.log('Menu item activated:', page);
    }
    
    // Hide ALL pages completely
    const allPages = document.querySelectorAll('.page');
    console.log('Total pages found:', allPages.length);
    allPages.forEach(p => {
        p.classList.remove('active');
        p.style.display = 'none';
        p.style.visibility = 'hidden';
        p.style.opacity = '0';
        p.style.position = 'absolute';
        p.style.left = '-9999px';
    });
    
    // Show the selected page
    if (page === 'dashboard') {
        const dashPage = document.getElementById('dashboardPage');
        if (dashPage) {
            dashPage.classList.add('active');
            dashPage.style.display = 'block';
            dashPage.style.visibility = 'visible';
            dashPage.style.opacity = '1';
            dashPage.style.position = 'relative';
            dashPage.style.left = '0';
            console.log('Dashboard shown');
        }
    } else if (page === 'invoices') {
        const invoicesPage = document.getElementById('invoicesPage');
        console.log('Invoices page element:', invoicesPage);
        if (invoicesPage) {
            invoicesPage.classList.add('active');
            invoicesPage.style.display = 'block';
            invoicesPage.style.visibility = 'visible';
            invoicesPage.style.opacity = '1';
            invoicesPage.style.position = 'relative';
            invoicesPage.style.left = '0';
            invoicesPage.style.zIndex = '10';
            console.log('Invoices page shown - display:', invoicesPage.style.display);
            
            // Scroll to top
            window.scrollTo(0, 0);
            const content = document.querySelector('.content');
            if (content) content.scrollTop = 0;
        } else {
            console.error('ERROR: Invoices page element not found!');
        }
    } else if (page === 'reimburse') {
        showReimbursementForm();
    }
    console.log('=== END NAVIGATION ===');
}

function showReimbursementForm() {
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
        p.style.display = 'none';
    });
    const formPage = document.getElementById('reimbursementForm');
    if (formPage) {
        formPage.classList.add('active');
        formPage.style.display = 'block';
    }
}

function showTrackEventPage() {
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
        p.style.display = 'none';
    });
    const trackPage = document.getElementById('trackEventPage');
    if (trackPage) {
        trackPage.classList.add('active');
        trackPage.style.display = 'block';
    }
}

// Calendar Functions
function initializeCalendars() {
    createCalendar('calendar1', 'September', 2020);
    createCalendar('calendar2', 'October', 2020);
}

function createCalendar(calendarId, month, year) {
    const calendar = document.getElementById(calendarId);
    if (!calendar) return;
    
    const monthNames = ['January', 'February', 'March', 'April', 'May', 'June',
                       'July', 'August', 'September', 'October', 'November', 'December'];
    const monthIndex = monthNames.indexOf(month);
    
    const firstDay = new Date(year, monthIndex, 1).getDay();
    const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();
    const daysInPrevMonth = new Date(year, monthIndex, 0).getDate();
    
    let html = `
        <div class="calendar-header">
            <button class="calendar-nav" onclick="changeMonth('${calendarId}', -1)">‹</button>
            <div class="calendar-title">${month} ${year}</div>
            <button class="calendar-nav" onclick="changeMonth('${calendarId}', 1)">›</button>
        </div>
        <div class="calendar-grid">
            <div class="calendar-day header">S</div>
            <div class="calendar-day header">M</div>
            <div class="calendar-day header">T</div>
            <div class="calendar-day header">W</div>
            <div class="calendar-day header">T</div>
            <div class="calendar-day header">F</div>
            <div class="calendar-day header">S</div>
    `;
    
    // Previous month days
    for (let i = firstDay - 1; i >= 0; i--) {
        html += `<div class="calendar-day other-month">${daysInPrevMonth - i}</div>`;
    }
    
    // Current month days
    for (let day = 1; day <= daysInMonth; day++) {
        const isSelected = (calendarId === 'calendar1' && day === 12) || 
                          (calendarId === 'calendar2' && day === 17);
        const selectedClass = isSelected ? 'selected' : '';
        html += `<div class="calendar-day ${selectedClass}" onclick="selectDate('${calendarId}', ${day}, '${month}', ${year})">${day}</div>`;
    }
    
    // Next month days
    const totalCells = firstDay + daysInMonth;
    const remainingCells = 42 - totalCells;
    for (let day = 1; day <= remainingCells; day++) {
        html += `<div class="calendar-day other-month">${day}</div>`;
    }
    
    html += '</div>';
    calendar.innerHTML = html;
}

function toggleCalendar(calendarId) {
    const calendar = document.getElementById(calendarId);
    if (calendar) {
        calendar.classList.toggle('active');
    }
}

function selectDate(calendarId, day, month, year) {
    const dateStr = `${day.toString().padStart(2, '0')}/${getMonthNumber(month)}/${year}`;
    
    if (calendarId === 'calendar1') {
        document.getElementById('startDate').value = dateStr;
        selectedStartDate = new Date(year, getMonthNumber(month) - 1, day);
    } else {
        document.getElementById('endDate').value = dateStr;
        selectedEndDate = new Date(year, getMonthNumber(month) - 1, day);
    }
    
    toggleCalendar(calendarId);
}

function getMonthNumber(monthName) {
    const months = ['January', 'February', 'March', 'April', 'May', 'June',
                   'July', 'August', 'September', 'October', 'November', 'December'];
    return (months.indexOf(monthName) + 1).toString().padStart(2, '0');
}

function changeMonth(calendarId, direction) {
    // This would update the calendar to show next/previous month
    console.log('Change month:', calendarId, direction);
}

// File Upload
function handleFiles(files) {
    console.log('Files uploaded:', files.length);
    const uploadArea = document.querySelector('.upload-area p');
    if (uploadArea && files.length > 0) {
        uploadArea.innerHTML = `${files.length} file(s) selected`;
    }
}

// Form Submission
function handleFormSubmit() {
    const formData = new FormData(document.getElementById('reimbursementFormElement'));
    
    // Validate form
    const requiredFields = document.querySelectorAll('#reimbursementFormElement [required]');
    let isValid = true;
    
    requiredFields.forEach(field => {
        if (!field.value) {
            isValid = false;
            field.style.borderColor = 'var(--danger-color)';
        } else {
            field.style.borderColor = 'var(--border-color)';
        }
    });
    
    if (isValid) {
        // Show success message
        alert('Reimbursement request submitted successfully!');
        navigateToPage('dashboard');
    } else {
        alert('Please fill in all required fields');
    }
}

// Date and Time
function updateDateTime() {
    const now = new Date();
    const dateTimeStr = now.toLocaleString('en-US', {
        weekday: 'short',
        year: 'numeric',
        month: 'short',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
    });
    
    // Update any date/time displays
    const dateTimeElements = document.querySelectorAll('.datetime-display');
    dateTimeElements.forEach(el => {
        el.textContent = dateTimeStr;
    });
}

// Logo Rotation - Disabled, keeping RishiGO fixed
function rotateLogo() {
    // Logo rotation disabled - keeping RishiGO branding
    return;
}

// Add transition to logo
const logoText = document.getElementById('logoText');
if (logoText) {
    logoText.style.transition = 'opacity 0.3s ease';
}

// Role selector change
const roleSelect = document.getElementById('roleSelect');
if (roleSelect) {
    roleSelect.addEventListener('change', function() {
        console.log('Role changed to:', this.value);
        updateDashboardView(this.value);
    });
}

// Update dashboard based on role
function updateDashboardView(role) {
    const adminDashboard = document.getElementById('adminDashboard');
    const studentDashboard = document.getElementById('studentDashboard');
    
    if (role === 'Program Manager' || role === 'Mentor') {
        // Show admin dashboard
        if (adminDashboard) adminDashboard.style.display = 'block';
        if (studentDashboard) studentDashboard.style.display = 'none';
    } else {
        // Show student dashboard
        if (adminDashboard) adminDashboard.style.display = 'none';
        if (studentDashboard) studentDashboard.style.display = 'block';
    }
}

// Admin functions
function viewRequestDetail(requestId) {
    console.log('Viewing request detail:', requestId);
    document.querySelectorAll('.page').forEach(p => {
        p.classList.remove('active');
        p.style.display = 'none';
    });
    const reviewPage = document.getElementById('requestReviewPage');
    if (reviewPage) {
        reviewPage.classList.add('active');
        reviewPage.style.display = 'block';
        window.scrollTo(0, 0);
    }
}

function approveApplication() {
    if (confirm('Are you sure you want to approve this entire application?')) {
        alert('Application approved successfully! Student will be notified and funds will be allocated.');
        navigateToPage('dashboard');
    }
}

function rejectApplication() {
    const reason = prompt('Please provide a reason for rejection:');
    if (reason) {
        alert(`Application rejected. Student will be notified with reason: "${reason}"`);
        navigateToPage('dashboard');
    }
}

function approveRequest(requestId) {
    if (confirm('Are you sure you want to approve this reimbursement request?')) {
        alert(`Request #${requestId} has been approved! Amount will be disbursed within 24 hours.`);
        // Remove the request card
        const cards = document.querySelectorAll('.request-card');
        if (cards[requestId - 1]) {
            cards[requestId - 1].style.opacity = '0';
            setTimeout(() => {
                cards[requestId - 1].remove();
                updateAdminStats();
            }, 300);
        }
    }
}

function rejectRequest(requestId) {
    const reason = prompt('Please provide a reason for rejection:');
    if (reason) {
        alert(`Request #${requestId} has been rejected. Student will be notified with reason: "${reason}"`);
        // Remove the request card
        const cards = document.querySelectorAll('.request-card');
        if (cards[requestId - 1]) {
            cards[requestId - 1].style.opacity = '0';
            setTimeout(() => {
                cards[requestId - 1].remove();
                updateAdminStats();
            }, 300);
        }
    }
}

function updateAdminStats() {
    // Update the pending count
    const pendingCount = document.querySelectorAll('.request-card').length;
    const statNumber = document.querySelector('.stat-card.yellow .stat-number');
    if (statNumber) {
        statNumber.textContent = pendingCount;
    }
}

// Filter tabs functionality
document.addEventListener('DOMContentLoaded', function() {
    const filterTabs = document.querySelectorAll('.tab-btn');
    filterTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            // Remove active class from all tabs
            filterTabs.forEach(t => t.classList.remove('active'));
            // Add active class to clicked tab
            this.classList.add('active');
            
            const filter = this.getAttribute('data-filter');
            console.log('Filter by:', filter);
            // In a real app, this would filter the request cards
        });
    });
});

// Search functionality
const searchInput = document.querySelector('.search-bar input');
if (searchInput) {
    searchInput.addEventListener('input', function() {
        const searchTerm = this.value.toLowerCase();
        console.log('Searching for:', searchTerm);
        // Implement search logic here
    });
}

// Notification click
const notificationBtn = document.querySelector('.notification');
if (notificationBtn) {
    notificationBtn.addEventListener('click', function() {
        alert('You have 3 new notifications:\n1. Mumbai Hacks approval pending\n2. ICPC reimbursement approved\n3. New event added');
    });
}

// Settings click
const settingsBtn = document.querySelector('.header-right .icon-btn:nth-child(4)');
if (settingsBtn) {
    settingsBtn.addEventListener('click', function() {
        alert('Settings panel would open here');
    });
}

// Profile click
const profilePic = document.querySelector('.profile-pic');
if (profilePic) {
    profilePic.addEventListener('click', function() {
        alert('Profile menu would open here');
    });
}

// Add team member button
const btnAddMember = document.querySelector('.btn-add-member');
if (btnAddMember) {
    btnAddMember.addEventListener('click', function() {
        const formRow = document.createElement('div');
        formRow.className = 'form-row';
        formRow.innerHTML = `
            <div class="form-group">
                <label>Team Member Name</label>
                <input type="text" placeholder="Team Member Name">
            </div>
            <div class="form-group">
                <label>Team Member Email</label>
                <input type="email" placeholder="email@example.com">
            </div>
        `;
        this.parentElement.insertBefore(formRow, this);
    });
}

// Request button in track event
const requestBtn = document.querySelector('.btn-outline');
if (requestBtn) {
    requestBtn.addEventListener('click', function() {
        alert('Request sent successfully!');
    });
}

// Withdraw button
const withdrawBtn = document.querySelector('.btn-danger');
if (withdrawBtn) {
    withdrawBtn.addEventListener('click', function() {
        if (confirm('Are you sure you want to withdraw this request?')) {
            alert('Request withdrawn successfully!');
            navigateToPage('dashboard');
        }
    });
}

// Initialize default values
document.addEventListener('DOMContentLoaded', function() {
    // Set default date values
    const startDateInput = document.getElementById('startDate');
    const endDateInput = document.getElementById('endDate');
    
    if (startDateInput) {
        startDateInput.value = '17/09/2020';
    }
    
    if (endDateInput) {
        endDateInput.value = '17/10/2020';
    }
});

console.log('Event Management Dashboard initialized successfully!');