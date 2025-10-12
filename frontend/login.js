// Login Page Functionality
const API_BASE_URL = 'https://land-degredation-hackathon-2025.onrender.com/api';

// DOM Elements
const loginForm = document.getElementById('loginForm');
const signupForm = document.getElementById('signupForm');
const emailInput = document.getElementById('email');
const passwordInput = document.getElementById('password');
const showPasswordBtn = document.getElementById('showPassword');
const rememberMeCheckbox = document.getElementById('rememberMe');
const loginMessage = document.getElementById('loginMessage');
const showSignupLink = document.getElementById('showSignup');
const showLoginLink = document.getElementById('showLogin');
const googleBtn = document.querySelector('.google-btn');
const githubBtn = document.querySelector('.github-btn');
const forgotPasswordLink = document.querySelector('.forgot-password');

// Initialize Login Page
document.addEventListener('DOMContentLoaded', function() {
    checkRememberedUser();
    setupEventListeners();
    
    // Demo credentials for testing
    emailInput.value = 'demo@example.com';
    passwordInput.value = 'demo123';
});

// Check if user credentials are remembered
function checkRememberedUser() {
    const rememberedEmail = localStorage.getItem('rememberedEmail');
    if (rememberedEmail) {
        emailInput.value = rememberedEmail;
        rememberMeCheckbox.checked = true;
    }
}

// Setup event listeners
function setupEventListeners() {
    loginForm.addEventListener('submit', handleLogin);
    signupForm.addEventListener('submit', handleSignup);
    showPasswordBtn.addEventListener('click', togglePasswordVisibility);
    showSignupLink.addEventListener('click', showSignupForm);
    showLoginLink.addEventListener('click', showLoginForm);
    googleBtn.addEventListener('click', handleGoogleLogin);
    githubBtn.addEventListener('click', handleGitHubLogin);
    forgotPasswordLink.addEventListener('click', handleForgotPassword);
}

// Handle login form submission
async function handleLogin(e) {
    e.preventDefault();
    
    const email = emailInput.value.trim();
    const password = passwordInput.value;
    const rememberMe = rememberMeCheckbox.checked;

    // Validate form
    if (!validateLoginForm(email, password)) {
        return;
    }

    // Show loading state
    const loginBtn = loginForm.querySelector('button[type="submit"]');
    const originalText = loginBtn.innerHTML;
    loginBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Signing In...';
    loginBtn.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/auth/login`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });

        const data = await response.json();

        if (response.ok) {
            // Login successful
            await handleLoginSuccess(data, email, rememberMe);
        } else {
            showLoginMessage(data.message || 'Login failed. Please check your credentials.', 'error');
            resetLoginButton(loginBtn, originalText);
        }
    } catch (error) {
        console.error('Login error:', error);
        showLoginMessage('Network error. Please try again.', 'error');
        resetLoginButton(loginBtn, originalText);
    }
}

// Handle signup form submission
async function handleSignup(e) {
    e.preventDefault();
    
    const name = document.getElementById('signupName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    const confirmPassword = document.getElementById('confirmPassword').value;
    const agreeTerms = document.getElementById('agreeTerms').checked;

    // Validate form
    if (!validateSignupForm(name, email, password, confirmPassword, agreeTerms)) {
        return;
    }

    // Show loading state
    const signupBtn = signupForm.querySelector('button[type="submit"]');
    const originalText = signupBtn.innerHTML;
    signupBtn.innerHTML = '<i class="fas fa-spinner fa-spin"></i> Creating Account...';
    signupBtn.disabled = true;

    try {
        const response = await fetch(`${API_BASE_URL}/auth/register`, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ name, email, password })
        });

        const data = await response.json();

        if (response.ok) {
            showLoginMessage('Account created successfully! Please log in.', 'success');
            showLoginForm();
            signupForm.reset();
        } else {
            showLoginMessage(data.message || 'Registration failed. Please try again.', 'error');
        }
    } catch (error) {
        console.error('Signup error:', error);
        showLoginMessage('Network error. Please try again.', 'error');
    } finally {
        resetLoginButton(signupBtn, originalText);
    }
}

// Handle successful login
async function handleLoginSuccess(data, email, rememberMe) {
    // Store token and user data
    localStorage.setItem('authToken', data.token);
    localStorage.setItem('currentUser', JSON.stringify(data.user));
    
    // Remember email if requested
    if (rememberMe) {
        localStorage.setItem('rememberedEmail', email);
    } else {
        localStorage.removeItem('rememberedEmail');
    }
    
    showLoginMessage('Login successful! Redirecting...', 'success');
    
    // Redirect to main application
    setTimeout(() => {
        window.location.href = 'index.html';
    }, 1500);
}

// Validate login form
function validateLoginForm(email, password) {
    if (!email) {
        showLoginMessage('Please enter your email address.', 'error');
        emailInput.focus();
        return false;
    }

    if (!isValidEmail(email)) {
        showLoginMessage('Please enter a valid email address.', 'error');
        emailInput.focus();
        return false;
    }

    if (!password) {
        showLoginMessage('Please enter your password.', 'error');
        passwordInput.focus();
        return false;
    }

    return true;
}

// Validate signup form
function validateSignupForm(name, email, password, confirmPassword, agreeTerms) {
    if (!name) {
        showLoginMessage('Please enter your full name.', 'error');
        document.getElementById('signupName').focus();
        return false;
    }

    if (!email) {
        showLoginMessage('Please enter your email address.', 'error');
        document.getElementById('signupEmail').focus();
        return false;
    }

    if (!isValidEmail(email)) {
        showLoginMessage('Please enter a valid email address.', 'error');
        document.getElementById('signupEmail').focus();
        return false;
    }

    if (!password) {
        showLoginMessage('Please create a password.', 'error');
        document.getElementById('signupPassword').focus();
        return false;
    }

    if (password.length < 6) {
        showLoginMessage('Password must be at least 6 characters long.', 'error');
        document.getElementById('signupPassword').focus();
        return false;
    }

    if (password !== confirmPassword) {
        showLoginMessage('Passwords do not match.', 'error');
        document.getElementById('confirmPassword').focus();
        return false;
    }

    if (!agreeTerms) {
        showLoginMessage('Please agree to the Terms of Service and Privacy Policy.', 'error');
        return false;
    }

    return true;
}

// Email validation
function isValidEmail(email) {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
}

// Toggle password visibility
function togglePasswordVisibility() {
    const passwordField = document.querySelector('#password, #signupPassword');
    const type = passwordField.type === 'password' ? 'text' : 'password';
    passwordField.type = type;
    showPasswordBtn.innerHTML = type === 'password' ? '<i class="fas fa-eye"></i>' : '<i class="fas fa-eye-slash"></i>';
}

// Show signup form
function showSignupForm(e) {
    if (e) e.preventDefault();
    loginForm.classList.add('hidden');
    signupForm.classList.remove('hidden');
}

// Show login form
function showLoginForm(e) {
    if (e) e.preventDefault();
    signupForm.classList.add('hidden');
    loginForm.classList.remove('hidden');
}

// Handle social logins
function handleGoogleLogin() {
    showLoginMessage('Google authentication would be implemented in production', 'info');
    // In production, this would redirect to Google OAuth
}

function handleGitHubLogin() {
    showLoginMessage('GitHub authentication would be implemented in production', 'info');
    // In production, this would redirect to GitHub OAuth
}

// Handle forgot password
function handleForgotPassword(e) {
    e.preventDefault();
    const email = prompt('Please enter your email address to reset your password:');
    
    if (email && isValidEmail(email)) {
        showLoginMessage(`Password reset instructions have been sent to ${email}`, 'success');
        // In production, this would call your backend API
    } else if (email) {
        showLoginMessage('Please enter a valid email address.', 'error');
    }
}

// Show login message
function showLoginMessage(text, type) {
    loginMessage.textContent = text;
    loginMessage.className = `message ${type}`;
    
    // Auto-hide success messages after 5 seconds
    if (type === 'success' || type === 'info') {
        setTimeout(() => {
            loginMessage.textContent = '';
            loginMessage.className = '';
        }, 5000);
    }
}

// Reset login button
function resetLoginButton(button, originalText) {
    button.innerHTML = originalText;
    button.disabled = false;
}

// Demo login for testing
function demoLogin() {
    emailInput.value = 'demo@example.com';
    passwordInput.value = 'demo123';
    loginForm.dispatchEvent(new Event('submit'));
}
// Demo credentials function
function fillDemoCredentials(type) {
  if (type === 'admin') {
    document.getElementById('email').value = 'admin@landguard.com';
    document.getElementById('password').value = 'admin123';
    showLoginMessage('Admin credentials loaded. Click "Sign In" to login as administrator.', 'info');
  } else if (type === 'user') {
    document.getElementById('email').value = 'user@landguard.com';
    document.getElementById('password').value = 'user123';
    showLoginMessage('User credentials loaded. Click "Sign In" to login as regular user.', 'info');
  }
}

// Auto-create demo users on login page load
document.addEventListener('DOMContentLoaded', function() {
  createDemoUsers();
});

// Function to create demo users in backend
async function createDemoUsers() {
  try {
    const demoUsers = [
      {
        name: 'Admin User',
        email: 'admin@landguard.com',
        password: 'admin123',
        role: 'admin'
      },
      {
        name: 'Regular User', 
        email: 'user@landguard.com',
        password: 'user123',
        role: 'user'
      }
    ];

    // Try to create demo users in backend
    for (const user of demoUsers) {
      try {
        await fetch(`${API_BASE_URL}/auth/register`, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json'
          },
          body: JSON.stringify(user)
        });
        console.log(`Demo user created: ${user.email}`);
      } catch (error) {
        // User might already exist, which is fine
        console.log(`Demo user might already exist: ${user.email}`);
      }
    }
  } catch (error) {
    console.log('Demo users setup completed');
  }
}