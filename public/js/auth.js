/**
 * EduVerse - Authentication JavaScript
 */

// Check authentication status
function checkAuth() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || 'null');
    
    if (token && user) {
        showUserMenu(user);
        api.token = token;
    } else if (token) {
        // Verify token and get user data
        api.getMe().then(response => {
            const user = response.data.user;
            localStorage.setItem('user', JSON.stringify(user));
            showUserMenu(user);
        }).catch(() => {
            logout();
        });
    }
}

// Show user menu
function showUserMenu(user) {
    const authButtons = document.getElementById('authButtons');
    const userMenu = document.getElementById('userMenu');
    const userName = document.getElementById('userName');
    const userAvatar = document.getElementById('userAvatar');
    
    if (authButtons) authButtons.classList.add('hidden');
    if (userMenu) userMenu.classList.remove('hidden');
    if (userName) userName.textContent = user.first_name;
    if (userAvatar && user.avatar_url) userAvatar.src = user.avatar_url;
}

// Logout
function logout() {
    api.logout();
    localStorage.removeItem('user');
    window.location.href = '/';
}

// Login form handler
document.getElementById('loginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    try {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Logging in...';
        
        const email = form.email.value;
        const password = form.password.value;
        
        const response = await api.login(email, password);
        const user = response.data.user;
        
        localStorage.setItem('user', JSON.stringify(user));
        hideModal('loginModal');
        showToast('Welcome back, ' + user.first_name + '!', 'success');
        showUserMenu(user);
        
        // Redirect based on role
        setTimeout(() => {
            if (user.role === 'admin') {
                window.location.href = '/admin';
            } else if (user.role === 'instructor') {
                window.location.href = '/instructor';
            } else {
                window.location.href = '/dashboard';
            }
        }, 1000);
        
    } catch (error) {
        showToast(error.message || 'Login failed', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});

// Register form handler
document.getElementById('registerForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const form = e.target;
    const submitBtn = form.querySelector('button[type="submit"]');
    const originalText = submitBtn.textContent;
    
    try {
        submitBtn.disabled = true;
        submitBtn.textContent = 'Creating account...';
        
        const userData = {
            first_name: form.first_name.value,
            last_name: form.last_name.value,
            email: form.email.value,
            password: form.password.value,
            role: form.role.value
        };
        
        const response = await api.register(userData);
        const user = response.data.user;
        
        localStorage.setItem('user', JSON.stringify(user));
        hideModal('registerModal');
        showToast('Welcome to EduVerse, ' + user.first_name + '!', 'success');
        showUserMenu(user);
        
        setTimeout(() => {
            window.location.href = '/dashboard';
        }, 1000);
        
    } catch (error) {
        showToast(error.message || 'Registration failed', 'error');
    } finally {
        submitBtn.disabled = false;
        submitBtn.textContent = originalText;
    }
});

// Export
window.logout = logout;
window.checkAuth = checkAuth;
