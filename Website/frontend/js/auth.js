// Authentication Module
class AuthManager {
    constructor() {
        this.currentUser = null;
        this.init();
    }

    init() {
        // Check if user is logged in
        const token = localStorage.getItem('authToken');
        const userData = localStorage.getItem('userData');

        if (token && userData) {
            this.currentUser = JSON.parse(userData);
            this.updateUI();
        }
    }

    async register(formData) {
        try {
            const userData = {
                name: formData.get('name'),
                email: formData.get('email'),
                phone: formData.get('phone'),
                address: formData.get('address'),
                password: formData.get('password')
            };

            const response = await apiInstance.register(userData);

            if (response.success) {
                localStorage.setItem('authToken', response.token);
                localStorage.setItem('userData', JSON.stringify(response.user));
                this.currentUser = response.user;
                this.updateUI();
                showToast('Registration successful!', 'success');
                return true;
            }
        } catch (error) {
            showToast(error.message || 'Registration failed', 'error');
            return false;
        }
    }

    async login(formData) {
        try {
            const credentials = {
                email: formData.get('email'),
                password: formData.get('password')
            };

            const response = await apiInstance.login(credentials);

            if (response.success) {
                localStorage.setItem('authToken', response.token);
                localStorage.setItem('userData', JSON.stringify(response.user));
                this.currentUser = response.user;
                this.updateUI();
                showToast('Login successful!', 'success');
                return true;
            }
        } catch (error) {
            showToast(error.message || 'Login failed', 'error');
            return false;
        }
    }

    async logout() {
        try {
            await apiInstance.logout();
        } catch (error) {
            console.error('Logout error:', error);
        } finally {
            localStorage.removeItem('authToken');
            localStorage.removeItem('userData');
            this.currentUser = null;
            this.updateUI();
            showToast('Logged out successfully', 'info');
        }
    }

    updateUI() {
        const authTabs = document.getElementById('authTabs');
        const mainNav = document.getElementById('mainNav');
        const userProfile = document.getElementById('userProfile');
        const userName = document.getElementById('userName');

        if (this.currentUser) {
            // Hide auth tabs, show main navigation and profile
            authTabs?.classList.add('hidden');
            mainNav?.classList.remove('hidden');
            userProfile?.classList.remove('hidden');
            if (userName) {
                userName.textContent = this.currentUser.name;
            }

            // Enable chatbot if it exists
            if (window.chatbotInstance && typeof window.chatbotInstance.enableChatInput === 'function') {
                window.chatbotInstance.enableChatInput();
                // Clear messages and add welcome message
                const chatMessages = document.getElementById('chatMessages');
                if (chatMessages) {
                    chatMessages.innerHTML = '';
                }
                window.chatbotInstance.addBotMessage(CHATBOT_CONFIG.WELCOME_MESSAGE);
            }
        } else {
            // Show auth tabs, hide main navigation and profile
            authTabs?.classList.remove('hidden');
            mainNav?.classList.add('hidden');
            userProfile?.classList.add('hidden');

            // Disable chatbot if it exists
            if (window.chatbotInstance && typeof window.chatbotInstance.disableChatInput === 'function') {
                window.chatbotInstance.disableChatInput();
            }
        }
    }

    isAuthenticated() {
        return this.currentUser !== null;
    }

    requireAuth() {
        if (!this.isAuthenticated()) {
            showToast('Please login to continue', 'warning');
            openModal('loginModal');
            return false;
        }
        return true;
    }
}

// Initialize auth manager
const authManager = new AuthManager();

// Modal functions
function openModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('hidden');
        document.body.style.overflow = 'hidden';
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('hidden');
        document.body.style.overflow = 'auto';
    }
}

// Toast notification
function showToast(message, type = 'info') {
    const toast = document.getElementById('toast');
    if (!toast) return;

    toast.textContent = message;
    toast.className = `toast ${type}`;
    toast.classList.remove('hidden');

    setTimeout(() => {
        toast.classList.add('hidden');
    }, 3000);
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Login tab button
    const loginTabBtn = document.getElementById('loginTabBtn');
    if (loginTabBtn) {
        loginTabBtn.addEventListener('click', () => openModal('loginModal'));
    }

    // Register tab button
    const registerTabBtn = document.getElementById('registerTabBtn');
    if (registerTabBtn) {
        registerTabBtn.addEventListener('click', () => openModal('registerModal'));
    }

    // Logout button
    const logoutBtn = document.getElementById('logoutBtn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', () => {
            authManager.logout();
        });
    }

    // Modal close buttons
    const closeButtons = document.querySelectorAll('.modal-close');
    closeButtons.forEach(btn => {
        btn.addEventListener('click', (e) => {
            const modalId = e.target.dataset.modal;
            closeModal(modalId);
        });
    });

    // Close modal on outside click
    const modals = document.querySelectorAll('.modal');
    modals.forEach(modal => {
        modal.addEventListener('click', (e) => {
            if (e.target === modal) {
                modal.classList.add('hidden');
                document.body.style.overflow = 'auto';
            }
        });
    });

    // Login form
    const loginForm = document.getElementById('loginForm');
    if (loginForm) {
        loginForm.addEventListener('submit', async (e) => {
            e.preventDefault();
            const formData = new FormData(loginForm);
            const success = await authManager.login(formData);
            if (success) {
                closeModal('loginModal');
                loginForm.reset();
            }
        });
    }

    // Register form
    const registerForm = document.getElementById('registerForm');
    if (registerForm) {
        registerForm.addEventListener('submit', async (e) => {
            e.preventDefault();

            const password = document.getElementById('regPassword').value;
            const confirmPassword = document.getElementById('regConfirmPassword').value;

            if (password !== confirmPassword) {
                showToast('Passwords do not match', 'error');
                return;
            }

            const formData = new FormData(registerForm);
            const success = await authManager.register(formData);
            if (success) {
                closeModal('registerModal');
                registerForm.reset();
            }
        });
    }

    // Switch between login and register
    const switchToRegister = document.getElementById('switchToRegister');
    if (switchToRegister) {
        switchToRegister.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal('loginModal');
            openModal('registerModal');
        });
    }

    const switchToLogin = document.getElementById('switchToLogin');
    if (switchToLogin) {
        switchToLogin.addEventListener('click', (e) => {
            e.preventDefault();
            closeModal('registerModal');
            openModal('loginModal');
        });
    }
});
