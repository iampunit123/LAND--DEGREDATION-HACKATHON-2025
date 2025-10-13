// API Configuration
const API_BASE_URL = 'https://land-degredation-hackathon-2025.onrender.com/api';
let currentUser = null;
let authToken = null;

// DOM Elements
const reportForm = document.getElementById('reportForm');
const reportsList = document.getElementById('reportsList');
const messageEl = document.getElementById('message');
const fileUploadArea = document.getElementById('fileUploadArea');
const filePreview = document.getElementById('filePreview');
const getLocationBtn = document.getElementById('getLocation');
const loadMoreBtn = document.getElementById('loadMoreBtn');
const userNameEl = document.getElementById('userName');
const logoutBtn = document.getElementById('logoutBtn');

// Initialize Application
document.addEventListener('DOMContentLoaded', function() {
    initializeApp();
    setupEventListeners();
});

// Initialize App
async function initializeApp() {
    await checkAuthentication();
    if (currentUser) {
        displayUserInfo();
        loadUserReports();
        loadStatistics();
    }
}

// Check if user is authenticated
async function checkAuthentication() {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('currentUser');
    
    if (token && userData) {
        authToken = token;
        currentUser = JSON.parse(userData);
        return true;
    } else {
        window.location.href = 'login.html';
        return false;
    }
}

// Display user information
function displayUserInfo() {
    if (currentUser) {
        userNameEl.textContent = currentUser.name;
    }
}

// Setup event listeners
function setupEventListeners() {
    // Report form submission
    reportForm.addEventListener('submit', handleReportSubmit);
    
    // File upload handling
    fileUploadArea.addEventListener('click', () => {
        document.getElementById('image').click();
    });
    
    fileUploadArea.addEventListener('dragover', handleDragOver);
    fileUploadArea.addEventListener('drop', handleFileDrop);
    
    document.getElementById('image').addEventListener('change', handleFileSelect);
    
    // Location button
    getLocationBtn.addEventListener('click', getCurrentLocation);
    
    // Logout
    logoutBtn.addEventListener('click', handleLogout);
    
    // Load more reports
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreReports);
    }
    
    // Smooth scroll navigation
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) target.scrollIntoView({ behavior: 'smooth' });
        });
    });
}

// Handle report form submission
async function handleReportSubmit(e) {
    e.preventDefault();
    
    if (!currentUser) {
        showMessage('Please log in to submit reports', 'error');
        return;
    }

    // Gather form data
    const formData = new FormData();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const location = document.getElementById('location').value;
    const description = document.getElementById('description').value;
    const degradationType = document.getElementById('degradationType').value;
    const severity = document.querySelector('input[name="severity"]:checked')?.value;

    // Basic validation
    if (!name) return showError('Please enter your name', 'name');
    if (!email) return showError('Please enter your email', 'email');
    if (!location) return showError('Please enter a location', 'location');
    if (!description) return showError('Please enter a description', 'description');
    if (!degradationType) return showError('Please select an issue type', 'degradationType');
    if (!severity) return showMessage('Please select a severity level', 'error');

    // Image validation
    const imageInput = document.getElementById('image');
    if (imageInput.files.length === 0) {
        fileUploadArea.style.borderColor = '#d32f2f';
        fileUploadArea.style.backgroundColor = '#ffebee';
        return showMessage('Please select an image', 'error');
    } else {
        fileUploadArea.style.borderColor = '#e0e0e0';
        fileUploadArea.style.backgroundColor = '';
    }

    // Append fields
    formData.append('name', name);
    formData.append('email', email);
    formData.append('location', location);
    formData.append('description', description);
    formData.append('degradationType', degradationType);
    formData.append('severity', severity);
    formData.append('image', imageInput.files[0]);

    const submitBtn = reportForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    submitBtn.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/reports`, {
            method: 'POST',
            headers: { 'Authorization': `Bearer ${authToken}` },
            body: formData
        });

        const responseText = await response.text();
        let data;

        try {
            data = JSON.parse(responseText);
        } catch {
            throw new Error('Server returned invalid JSON response');
        }

        if (response.ok) {
            showMessage('Report submitted successfully!', 'success');
            reportForm.reset();
            filePreview.innerHTML = '';
            await loadUserReports();
            setTimeout(() => showMessage('', ''), 4000);
        } else {
            throw new Error(data.message || `Server error: ${response.status}`);
        }

    } catch (error) {
        showMessage(error.message || 'Failed to submit report. Please try again.', 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
}

function showError(message, fieldId) {
    showMessage(message, 'error');
    document.getElementById(fieldId).focus();
}

// File upload handling
function handleDragOver(e) {
    e.preventDefault();
    fileUploadArea.style.borderColor = '#2e7d32';
    fileUploadArea.style.backgroundColor = '#f8fff8';
}

function handleFileDrop(e) {
    e.preventDefault();
    fileUploadArea.style.borderColor = '#e0e0e0';
    fileUploadArea.style.backgroundColor = '';
    handleFiles(e.dataTransfer.files);
}

function handleFileSelect(e) {
    handleFiles(e.target.files);
}

function handleFiles(files) {
    filePreview.innerHTML = '';
    Array.from(files).forEach(file => {
        if (!file.type.startsWith('image/')) return showMessage('Please select image files only', 'error');
        if (file.size > 5 * 1024 * 1024) return showMessage('File size must be less than 5MB', 'error');
        
        const reader = new FileReader();
        reader.onload = function(e) {
            const previewItem = document.createElement('div');
            previewItem.className = 'preview-item';
            previewItem.innerHTML = `
                <img src="${e.target.result}" alt="Preview">
                <button type="button" class="remove-btn" onclick="removePreview(this)">
                    <i class="fas fa-times"></i>
                </button>
            `;
            filePreview.appendChild(previewItem);
        };
        reader.readAsDataURL(file);
    });
}

function removePreview(button) {
    button.parentElement.remove();
}

// Get current location
function getCurrentLocation() {
    if (!navigator.geolocation) return showMessage('Geolocation is not supported', 'error');
    
    getLocationBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Getting location...';
    getLocationBtn.disabled = true;

    navigator.geolocation.getCurrentPosition(
        pos => {
            const lat = pos.coords.latitude;
            const lng = pos.coords.longitude;
            document.getElementById('location').value = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
            getLocationBtn.innerHTML = '<i class="fas fa-crosshairs"></i> Use Current Location';
            getLocationBtn.disabled = false;
            showMessage('Location obtained successfully!', 'success');
        },
        err => {
            showMessage('Unable to get your location', 'error');
            getLocationBtn.innerHTML = '<i class="fas fa-crosshairs"></i> Use Current Location';
            getLocationBtn.disabled = false;
        }
    );
}

// Load user's reports
async function loadUserReports() {
    try {
        const response = await fetch(`${API_BASE_URL}/reports/my-reports`, {
            headers: { 'Authorization': `Bearer ${authToken}` }
        });
        const data = response.ok ? await response.json() : { reports: [] };
        displayReports(data.reports || []);
    } catch (error) {
        console.error(error);
        displayReports([]);
    }
}

// Display reports
function displayReports(reports) {
    if (!reports || reports.length === 0) {
        reportsList.innerHTML = `
            <div class="no-reports">
                <i class="fas fa-inbox" style="font-size: 3rem; color: #78909c; margin-bottom: 1rem;"></i>
                <h3>No Reports Yet</h3>
                <p>Be the first to report a land degradation issue!</p>
            </div>`;
        return;
    }

    reportsList.innerHTML = reports.map(report => `
        <div class="report-card" data-id="${report._id}">
            ${report.image ? `
                <img src="https://land-degredation-hackathon-2025.onrender.com/uploads/${report.image}" 
                     alt="Land degradation at ${report.location}" 
                     class="report-image"
                     onerror="handleImageError(this)">` : `
                <div class="report-image no-image">
                    <i class="fas fa-image" style="font-size: 3rem; color: #78909c;"></i>
                    <p>No Image</p>
                </div>`}
            <div class="report-content">
                <div class="report-header">
                    <h3 class="report-title">${report.name}</h3>
                    <span class="report-status status-${report.status.toLowerCase()}">${report.status}</span>
                </div>
                <div class="report-meta">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${report.location}</span>
                </div>
                <p class="report-description">${report.description}</p>
                <div class="report-footer">
                    <span class="report-date">${new Date(report.createdAt).toLocaleDateString()}</span>
                </div>
            </div>
        </div>`).join('');
}

function handleImageError(img) {
    img.src = 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?auto=format&fit=crop&w=500&q=60';
    img.alt = 'Default image';
}

async function loadMoreReports() {
    showMessage('Loading more reports...', 'info');
}

async function loadStatistics() {
    try {
        document.getElementById('totalReports').textContent = '0';
        document.getElementById('criticalReports').textContent = '0';
        document.getElementById('activeUsers').textContent = '0';
        document.getElementById('resolvedReports').textContent = '0';
    } catch (error) {
        console.error('Error loading statistics:', error);
    }
}

// Logout
function handleLogout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// Show message
function showMessage(text, type) {
    messageEl.textContent = text;
    messageEl.className = `message ${type}`;
    if (type === 'success' || type === 'info') {
        setTimeout(() => {
            messageEl.textContent = '';
            messageEl.className = '';
        }, 4000);
    }
}

