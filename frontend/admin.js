// Admin Panel Functionality
const API_BASE_URL = 'https://land-degredation-hackathon-2025.onrender.com/api';
let authToken = null;
let currentUser = null;

// DOM Elements
const adminSections = document.querySelectorAll('.admin-section');
const adminNavLinks = document.querySelectorAll('.admin-nav-link');
const adminUserMenu = document.querySelector('.admin-user-menu');

// Initialize Admin Panel
document.addEventListener('DOMContentLoaded', function() {
    initializeAdminPanel();
    setupAdminEventListeners();
    loadAdminDashboard();
});

// Initialize Admin Panel
async function initializeAdminPanel() {
    await checkAdminAuthentication();
    if (currentUser && currentUser.role === 'admin') {
        loadAdminData();
    }
}

// Check if user is authenticated and is admin
async function checkAdminAuthentication() {
    const token = localStorage.getItem('authToken');
    const userData = localStorage.getItem('currentUser');
    
    if (token && userData) {
        authToken = token;
        currentUser = JSON.parse(userData);
        
        if (currentUser.role !== 'admin') {
            showAdminMessage('Access denied. Admin privileges required.', 'error');
            setTimeout(() => {
                window.location.href = 'index.html';
            }, 2000);
            return false;
        }
        return true;
    } else {
        window.location.href = 'login.html';
        return false;
    }
}

// Setup admin event listeners
function setupAdminEventListeners() {
    // Navigation
    adminNavLinks.forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetSection = this.getAttribute('href').substring(1);
            showAdminSection(targetSection);
        });
    });
    
    // User menu
    if (adminUserMenu) {
        adminUserMenu.addEventListener('click', function() {
            const dropdown = this.querySelector('.admin-dropdown');
            dropdown.style.display = dropdown.style.display === 'block' ? 'none' : 'block';
        });
    }
    
    // Close dropdown when clicking outside
    document.addEventListener('click', function(e) {
        if (!e.target.closest('.admin-user-menu')) {
            const dropdowns = document.querySelectorAll('.admin-dropdown');
            dropdowns.forEach(dropdown => {
                dropdown.style.display = 'none';
            });
        }
    });
}

// Show specific admin section
function showAdminSection(sectionId) {
    // Hide all sections
    adminSections.forEach(section => {
        section.classList.remove('active');
    });
    
    // Remove active class from all nav links
    adminNavLinks.forEach(link => {
        link.classList.remove('active');
    });
    
    // Show target section
    const targetSection = document.getElementById(sectionId);
    if (targetSection) {
        targetSection.classList.add('active');
    }
    
    // Add active class to clicked nav link
    const activeLink = document.querySelector(`[href="#${sectionId}"]`);
    if (activeLink) {
        activeLink.classList.add('active');
    }
    
    // Load section-specific data
    switch(sectionId) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'reports':
            loadReportsManagement();
            break;
        case 'users':
            loadUsersManagement();
            break;
        case 'analytics':
            loadAnalytics();
            break;
    }
}

// Load admin data
async function loadAdminData() {
    await loadDashboardData();
    await loadReportsData();
    await loadUsersData();
    await loadAnalyticsData();
}

// Load dashboard data
async function loadDashboardData() {
    try {
        // Load recent reports
        const reportsResponse = await fetch(`${API_BASE_URL}/reports`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (reportsResponse.ok) {
            const reports = await reportsResponse.json();
            updateDashboardStats(reports);
            displayRecentReports(reports);
        }
    } catch (error) {
        console.error('Error loading dashboard data:', error);
        showAdminMessage('Error loading dashboard data', 'error');
    }
}

// Update dashboard statistics
function updateDashboardStats(reports) {
    const totalReports = reports.length;
    const pendingReviews = reports.filter(r => r.status === 'Pending').length;
    const resolvedIssues = reports.filter(r => r.status === 'Resolved').length;
    
    // Update stats cards
    document.querySelectorAll('.admin-stat-card h3')[0].textContent = totalReports;
    document.querySelectorAll('.admin-stat-card h3')[1].textContent = pendingReviews;
    document.querySelectorAll('.admin-stat-card h3')[2].textContent = resolvedIssues;
}

// Display recent reports
function displayRecentReports(reports) {
    const recentReportsContainer = document.querySelector('.recent-reports');
    const recentReports = reports.slice(0, 5); // Show latest 5 reports
    
    if (recentReports.length === 0) {
        recentReportsContainer.innerHTML = `
            <div class="no-data">
                <i class="fas fa-inbox"></i>
                <p>No reports yet</p>
            </div>
        `;
        return;
    }
    
    recentReportsContainer.innerHTML = recentReports.map(report => `
        <div class="recent-report-item">
            <div class="report-info">
                <h4>${report.name}</h4>
                <p>${report.location}</p>
                <span class="report-status status-${report.status.toLowerCase()}">
                    ${report.status}
                </span>
            </div>
            <div class="report-actions">
                <button class="action-btn small" onclick="viewReport('${report._id}')">
                    <i class="fas fa-eye"></i>
                </button>
            </div>
        </div>
    `).join('');
}

// Load reports management
async function loadReportsManagement() {
    try {
        const response = await fetch(`${API_BASE_URL}/reports`, {
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            const reports = await response.json();
            displayReportsTable(reports);
            setupReportsFilters(reports);
        }
    } catch (error) {
        console.error('Error loading reports:', error);
        showAdminMessage('Error loading reports', 'error');
    }
}

// Display reports in table
function displayReportsTable(reports) {
    const tbody = document.querySelector('.reports-table tbody');
    
    if (reports.length === 0) {
        tbody.innerHTML = `
            <tr>
                <td colspan="8" class="no-data">
                    <i class="fas fa-inbox"></i>
                    <p>No reports found</p>
                </td>
            </tr>
        `;
        return;
    }
    
    tbody.innerHTML = reports.map(report => `
        <tr>
            <td>${report._id.substring(0, 8)}...</td>
            <td>${report.name}</td>
            <td>${report.location}</td>
            <td>
                <span class="issue-type-tag">
                    ${getIssueTypeFromDescription(report.description)}
                </span>
            </td>
            <td>
                <span class="severity-badge severity-${getSeverityFromDescription(report.description)}">
                    ${getSeverityFromDescription(report.description)}
                </span>
            </td>
            <td>
                <span class="report-status status-${report.status.toLowerCase()}">
                    ${report.status}
                </span>
            </td>
            <td>${new Date(report.createdAt).toLocaleDateString()}</td>
            <td>
                <div class="table-actions">
                    <button class="action-btn small" onclick="viewReport('${report._id}')" title="View">
                        <i class="fas fa-eye"></i>
                    </button>
                    <button class="action-btn small" onclick="updateReportStatus('${report._id}', 'reviewed')" title="Mark Reviewed">
                        <i class="fas fa-check-circle"></i>
                    </button>
                    <button class="action-btn small" onclick="updateReportStatus('${report._id}', 'resolved')" title="Resolve">
                        <i class="fas fa-flag-checkered"></i>
                    </button>
                    <button class="action-btn small danger" onclick="deleteReport('${report._id}')" title="Delete">
                        <i class="fas fa-trash"></i>
                    </button>
                </div>
            </td>
        </tr>
    `).join('');
}

// Setup reports filters
function setupReportsFilters(reports) {
    const statusFilter = document.getElementById('statusFilter');
    const typeFilter = document.getElementById('typeFilter');
    const searchInput = document.querySelector('.search-box input');
    
    if (statusFilter) {
        statusFilter.addEventListener('change', filterReports);
    }
    
    if (typeFilter) {
        typeFilter.addEventListener('change', filterReports);
    }
    
    if (searchInput) {
        searchInput.addEventListener('input', filterReports);
    }
}

// Filter reports
function filterReports() {
    // Implementation for filtering reports based on selected criteria
    console.log('Filtering reports...');
}

// View report details
function viewReport(reportId) {
    // Implementation for viewing report details
    showAdminMessage(`Viewing report ${reportId}`, 'info');
}

// Update report status
async function updateReportStatus(reportId, status) {
    try {
        const response = await fetch(`${API_BASE_URL}/reports/${reportId}`, {
            method: 'PATCH',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': `Bearer ${authToken}`
            },
            body: JSON.stringify({ status: status.charAt(0).toUpperCase() + status.slice(1) })
        });
        
        if (response.ok) {
            showAdminMessage(`Report status updated to ${status}`, 'success');
            await loadReportsManagement();
            await loadDashboardData();
        } else {
            const error = await response.json();
            showAdminMessage(error.message || 'Failed to update report', 'error');
        }
    } catch (error) {
        console.error('Error updating report:', error);
        showAdminMessage('Network error. Please try again.', 'error');
    }
}

// Delete report
async function deleteReport(reportId) {
    if (!confirm('Are you sure you want to delete this report? This action cannot be undone.')) {
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE_URL}/reports/${reportId}`, {
            method: 'DELETE',
            headers: {
                'Authorization': `Bearer ${authToken}`
            }
        });
        
        if (response.ok) {
            showAdminMessage('Report deleted successfully', 'success');
            await loadReportsManagement();
            await loadDashboardData();
        } else {
            const error = await response.json();
            showAdminMessage(error.message || 'Failed to delete report', 'error');
        }
    } catch (error) {
        console.error('Error deleting report:', error);
        showAdminMessage('Network error. Please try again.', 'error');
    }
}

// Load users management
async function loadUsersManagement() {
    // Implementation for loading users data
    showAdminMessage('Users management would be implemented here', 'info');
}

// Load analytics
async function loadAnalytics() {
    // Implementation for loading analytics data
    showAdminMessage('Analytics would be implemented here', 'info');
}

// Utility functions
function getIssueTypeFromDescription(description) {
    // Simple keyword-based issue type detection
    const desc = description.toLowerCase();
    if (desc.includes('deforest') || desc.includes('tree')) return 'Deforestation';
    if (desc.includes('soil') || desc.includes('erosion')) return 'Soil Erosion';
    if (desc.includes('desert') || desc.includes('arid')) return 'Desertification';
    if (desc.includes('pollut') || desc.includes('chemical')) return 'Pollution';
    return 'Other';
}

function getSeverityFromDescription(description) {
    // Simple keyword-based severity detection
    const desc = description.toLowerCase();
    if (desc.includes('critical') || desc.includes('emergency')) return 'critical';
    if (desc.includes('severe') || desc.includes('serious')) return 'high';
    if (desc.includes('moderate') || desc.includes('medium')) return 'medium';
    return 'low';
}

// Show admin message
function showAdminMessage(text, type) {
    // Create or update message element
    let messageEl = document.getElementById('adminMessage');
    if (!messageEl) {
        messageEl = document.createElement('div');
        messageEl.id = 'adminMessage';
        messageEl.className = 'admin-message';
        document.querySelector('.admin-main').prepend(messageEl);
    }
    
    messageEl.textContent = text;
    messageEl.className = `admin-message ${type}`;
    
    // Auto-hide success messages after 5 seconds
    if (type === 'success' || type === 'info') {
        setTimeout(() => {
            messageEl.textContent = '';
            messageEl.className = '';
        }, 5000);
    }
}

// Export data
function exportData(format) {
    showAdminMessage(`Exporting data in ${format} format...`, 'info');
    // Implementation for data export
}

// Initialize when page loads
function loadAdminDashboard() {
    showAdminSection('dashboard');
}