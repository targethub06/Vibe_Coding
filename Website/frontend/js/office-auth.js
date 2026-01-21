// Office Authentication Module
document.addEventListener('DOMContentLoaded', () => {
    // Check if already logged in
    const officeToken = localStorage.getItem('officeToken');
    if (officeToken && window.location.pathname.includes('office-login')) {
        window.location.href = 'dashboard.html';
        return;
    }

    // Office login form
    const officeLoginForm = document.getElementById('officeLoginForm');
    if (officeLoginForm) {
        officeLoginForm.addEventListener('submit', handleOfficeLogin);
    }
});

async function handleOfficeLogin(e) {
    e.preventDefault();

    const department = document.getElementById('officeDepartment').value;
    const employeeId = document.getElementById('officeId').value;
    const password = document.getElementById('officePassword').value;

    if (!department || !employeeId || !password) {
        showToast('Please fill in all fields', 'warning');
        return;
    }

    try {
        const submitBtn = e.target.querySelector('button[type="submit"]');
        addLoadingState(submitBtn, 'Signing in...');

        const response = await apiInstance.officeLogin({
            department,
            employeeId,
            password
        });

        if (response.success) {
            localStorage.setItem('officeToken', response.token);
            localStorage.setItem('officerData', JSON.stringify(response.officer));

            showToast('Login successful!', 'success');

            setTimeout(() => {
                window.location.href = 'dashboard.html';
            }, 1000);
        }
    } catch (error) {
        console.error('Office login error:', error);
        showToast(error.message || 'Login failed', 'error');

        const submitBtn = e.target.querySelector('button[type="submit"]');
        removeLoadingState(submitBtn);
    }
}

// Toast notification (duplicate from auth.js for standalone use)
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

// Loading state functions
function addLoadingState(button, text = 'Loading...') {
    button.disabled = true;
    button.dataset.originalText = button.textContent;
    button.textContent = text;
}

function removeLoadingState(button) {
    button.disabled = false;
    if (button.dataset.originalText) {
        button.textContent = button.dataset.originalText;
    }
}
