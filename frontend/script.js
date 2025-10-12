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
        loadUserReports(); // ✅ CHANGED: loadReports() → loadUserReports()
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
        // Redirect to login if not authenticated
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
        document.getElementById('images').click();
    });
    
    fileUploadArea.addEventListener('dragover', handleDragOver);
    fileUploadArea.addEventListener('drop', handleFileDrop);
    
    document.getElementById('images').addEventListener('change', handleFileSelect);
    
    // Location button
    getLocationBtn.addEventListener('click', getCurrentLocation);
    
    // Logout
    logoutBtn.addEventListener('click', handleLogout);
    
    // Load more reports
    if (loadMoreBtn) {
        loadMoreBtn.addEventListener('click', loadMoreReports);
    }
    
    // Navigation smooth scrolling
    document.querySelectorAll('a[href^="#"]').forEach(anchor => {
        anchor.addEventListener('click', function (e) {
            e.preventDefault();
            const target = document.querySelector(this.getAttribute('href'));
            if (target) {
                target.scrollIntoView({ behavior: 'smooth' });
            }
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

    // Get all form values
    const formData = new FormData();
    const name = document.getElementById('name').value;
    const email = document.getElementById('email').value;
    const location = document.getElementById('location').value;
    const description = document.getElementById('description').value;
    const degradationType = document.getElementById('degradationType').value;
    const severity = document.querySelector('input[name="severity"]:checked')?.value;
    
    // Enhanced validation
    if (!name) {
        showMessage('Please enter your name', 'error');
        document.getElementById('name').focus();
        return;
    }
    
    if (!email) {
        showMessage('Please enter your email', 'error');
        document.getElementById('email').focus();
        return;
    }
    
    if (!location) {
        showMessage('Please enter a location', 'error');
        document.getElementById('location').focus();
        return;
    }
    
    if (!description) {
        showMessage('Please enter a description', 'error');
        document.getElementById('description').focus();
        return;
    }
    
    if (!degradationType) {
        showMessage('Please select an issue type', 'error');
        document.getElementById('degradationType').focus();
        return;
    }
    
    if (!severity) {
        showMessage('Please select a severity level', 'error');
        return;
    }
    
    // Handle image file
    const imageInput = document.getElementById('images');
    if (imageInput.files.length === 0) {
        showMessage('Please select an image', 'error');
        fileUploadArea.style.borderColor = '#d32f2f';
        fileUploadArea.style.backgroundColor = '#ffebee';
        return;
    } else {
        fileUploadArea.style.borderColor = '#e0e0e0';
        fileUploadArea.style.backgroundColor = '';
    }
    
    // Add text fields to FormData
    formData.append('name', name);
    formData.append('email', email);
    formData.append('location', location);
    formData.append('description', description);
    formData.append('degradationType', degradationType);
    formData.append('severity', severity);
    
    // Add image file
    const imageFile = imageInput.files[0];
    formData.append('image', imageFile);
    
    // Debug FormData
    console.log('📋 Final FormData:');
    for (let [key, value] of formData.entries()) {
        console.log(`${key}:`, value instanceof File ? `File: ${value.name} (${value.type}, ${value.size} bytes)` : value);
    }
    
    const submitBtn = reportForm.querySelector('button[type="submit"]');
    const originalText = submitBtn.innerHTML;
    
    submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Submitting...';
    submitBtn.disabled = true;

    try {
        console.log('🚀 Sending request to backend...');
        
        const response = await fetch(`${API_BASE_URL}/reports`, {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${authToken}`
            },
            body: formData
        });

        console.log('📨 Response status:', response.status);
        
        const responseText = await response.text();
        console.log('📨 Response body:', responseText);
        
        let data;
        try {
            data = JSON.parse(responseText);
        } catch (parseError) {
            console.error('❌ JSON parse error - server returned:', responseText);
            throw new Error('Server returned invalid JSON response');
        }

        if (response.ok) {
            console.log('✅ Report submitted successfully:', data);
            showMessage('Report submitted successfully!', 'success');
            reportForm.reset();
            filePreview.innerHTML = '';
            await loadUserReports(); // ✅ CHANGED: loadReports() → loadUserReports()
        } else {
            console.error('❌ Server error:', data);
            throw new Error(data.message || `Server error: ${response.status}`);
        }
        
    } catch (error) {
        console.error('❌ Submission error:', error);
        showMessage(error.message || 'Failed to submit report. Please try again.', 'error');
    } finally {
        submitBtn.innerHTML = originalText;
        submitBtn.disabled = false;
    }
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
    
    const files = e.dataTransfer.files;
    handleFiles(files);
}

function handleFileSelect(e) {
    const files = e.target.files;
    handleFiles(files);
}

function handleFiles(files) {
    filePreview.innerHTML = '';
    
    Array.from(files).forEach(file => {
        if (!file.type.startsWith('image/')) {
            showMessage('Please select image files only', 'error');
            return;
        }
        
        if (file.size > 5 * 1024 * 1024) {
            showMessage('File size must be less than 5MB', 'error');
            return;
        }
        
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
    if (!navigator.geolocation) {
        showMessage('Geolocation is not supported by this browser', 'error');
        return;
    }
    
    getLocationBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Getting location...';
    getLocationBtn.disabled = true;
    
    navigator.geolocation.getCurrentPosition(
        (position) => {
            const lat = position.coords.latitude;
            const lng = position.coords.longitude;
            document.getElementById('location').value = `${lat.toFixed(6)}, ${lng.toFixed(6)}`;
            getLocationBtn.innerHTML = '<i class="fas fa-crosshairs"></i> Use Current Location';
            getLocationBtn.disabled = false;
            showMessage('Location obtained successfully!', 'success');
        },
        (error) => {
            console.error('Error getting location:', error);
            let message = 'Unable to get your location';
            switch (error.code) {
                case error.PERMISSION_DENIED:
                    message = 'Location access denied by user';
                    break;
                case error.POSITION_UNAVAILABLE:
                    message = 'Location information unavailable';
                    break;
                case error.TIMEOUT:
                    message = 'Location request timed out';
                    break;
            }
            showMessage(message, 'error');
            getLocationBtn.innerHTML = '<i class="fas fa-crosshairs"></i> Use Current Location';
            getLocationBtn.disabled = false;
        }
    );
}

// Load user's own reports
async function loadUserReports() {
    try {
        console.log('📥 Loading user reports...');
        
        const response = await fetch(`${API_BASE_URL}/reports/my-reports`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });

        if (response.ok) {
            const data = await response.json();
            console.log('✅ User reports loaded:', data.reports?.length || 0);
            displayReports(data.reports || []);
        } else {
            console.log('⚠️ Cannot load user reports, showing empty state');
            displayReports([]);
        }
    } catch (error) {
        console.error('❌ Error loading user reports:', error);
        displayReports([]);
    }
}

// Display reports in the grid
function displayReports(reports) {
    if (!reports || reports.length === 0) {
        reportsList.innerHTML = `
            <div class="no-reports">
                <i class="fas fa-inbox" style="font-size: 3rem; color: #78909c; margin-bottom: 1rem;"></i>
                <h3>No Reports Yet</h3>
                <p>Be the first to report a land degradation issue in your area!</p>
            </div>
        `;
        return;
    }
    
    reportsList.innerHTML = reports.map(report => `
        <div class="report-card" data-id="${report._id}">
            ${report.image ? `
                <img src="http://localhost:5000/uploads/${report.image}" 
                     alt="Land degradation at ${report.location}" 
                     class="report-image"
                     onerror="handleImageError(this)">
            ` : `
                <div class="report-image no-image">
                    <i class="fas fa-image" style="font-size: 3rem; color: #78909c;"></i>
                    <p>No Image</p>
                </div>
            `}
            <div class="report-content">
                <div class="report-header">
                    <h3 class="report-title">${report.name}</h3>
                    <span class="report-status status-${report.status.toLowerCase()}">
                        ${report.status}
                    </span>
                </div>
                <div class="report-meta">
                    <i class="fas fa-map-marker-alt"></i>
                    <span>${report.location}</span>
                </div>
                <p class="report-description">${report.description}</p>
                <div class="report-footer">
                    <span class="report-date">
                        ${new Date(report.createdAt).toLocaleDateString()}
                    </span>
                    ${currentUser && currentUser.role === 'admin' ? `
                        <div class="report-actions">
                            <button class="action-btn small" onclick="updateReportStatus('${report._id}', 'reviewed')">
                                <i class="fas fa-eye"></i>
                            </button>
                            <button class="action-btn small" onclick="updateReportStatus('${report._id}', 'resolved')">
                                <i class="fas fa-check"></i>
                            </button>
                        </div>
                    ` : ''}
                </div>
            </div>
        </div>
    `).join('');
}

// Handle image loading errors
function handleImageError(img) {
    console.log('❌ Image failed to load:', img.src);
    img.src = 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?ixlib=rb-4.0.3&auto=format&fit=crop&w=500&q=60';
    img.alt = 'Default landscape image';
}

// Load more reports (pagination)
async function loadMoreReports() {
    showMessage('Loading more reports...', 'info');
}

// Load statistics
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

// Update report status (admin only)
async function updateReportStatus(reportId, status) {
    if (!currentUser || currentUser.role !== 'admin') {
        showMessage('Only admins can update report status', 'error');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/reports/${reportId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ status })
        });
        
        if (response.ok) {
            showMessage(`Report status updated to ${status}`, 'success');
            await loadUserReports(); // ✅ CHANGED: loadReports() → loadUserReports()
        } else {
            const error = await response.json();
            showMessage(error.message || 'Failed to update report', 'error');
        }
    } catch (error) {
        console.error('Error updating report:', error);
        showMessage('Network error. Please try again.', 'error');
    }
}

// Handle logout
function handleLogout() {
    localStorage.removeItem('authToken');
    localStorage.removeItem('currentUser');
    window.location.href = 'login.html';
}

// Show message to user
function showMessage(text, type) {
    messageEl.textContent = text;
    messageEl.className = `message ${type}`;
    
    if (type === 'success' || type === 'info') {
        setTimeout(() => {
            messageEl.textContent = '';
            messageEl.className = '';
        }, 5000);
    }
}

// Scroll to section
function scrollToSection(sectionId) {
    const section = document.getElementById(sectionId);
    if (section) {
        section.scrollIntoView({ behavior: 'smooth' });
    }
}