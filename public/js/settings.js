/**
 * EduVerse - Settings Page JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
    checkAuth();
    initSidebar();
    initTheme();
    loadUserProfile();
    initForms();
});

function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggle = document.getElementById('sidebarToggle');
    const overlay = document.getElementById('sidebarOverlay');
    toggle?.addEventListener('click', () => { sidebar.classList.toggle('open'); overlay.classList.toggle('hidden'); });
    overlay?.addEventListener('click', () => { sidebar.classList.remove('open'); overlay.classList.add('hidden'); });
}

function initTheme() {
    const isDark = localStorage.getItem('theme') === 'dark';
    if (isDark) document.documentElement.classList.add('dark');
    
    const darkModeToggle = document.getElementById('darkModeToggle');
    darkModeToggle.checked = isDark;
    
    darkModeToggle.addEventListener('change', () => {
        document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    });
    
    document.getElementById('themeToggle')?.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        const isDarkNow = document.documentElement.classList.contains('dark');
        localStorage.setItem('theme', isDarkNow ? 'dark' : 'light');
        darkModeToggle.checked = isDarkNow;
    });
}

async function loadUserProfile() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/';
        return;
    }
    
    try {
        const response = await api.getMe();
        const user = response.data.user;
        
        document.getElementById('firstName').value = user.first_name || '';
        document.getElementById('lastName').value = user.last_name || '';
        document.getElementById('email').value = user.email || '';
        document.getElementById('bio').value = user.bio || '';
        document.getElementById('phone').value = user.phone || '';
        
        if (user.avatar_url) {
            document.getElementById('avatarPreview').src = user.avatar_url;
        }
    } catch (error) {
        showToast('Failed to load profile', 'error');
    }
}

function initForms() {
    // Profile form
    document.getElementById('profileForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        const btn = e.target.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Saving...';
        
        try {
            await api.updateProfile({
                first_name: document.getElementById('firstName').value,
                last_name: document.getElementById('lastName').value,
                bio: document.getElementById('bio').value,
                phone: document.getElementById('phone').value
            });
            
            // Update local storage
            const user = JSON.parse(localStorage.getItem('user') || '{}');
            user.first_name = document.getElementById('firstName').value;
            user.last_name = document.getElementById('lastName').value;
            localStorage.setItem('user', JSON.stringify(user));
            
            showToast('Profile updated successfully!');
        } catch (error) {
            showToast(error.message || 'Failed to update profile', 'error');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Save Changes';
        }
    });
    
    // Password form
    document.getElementById('passwordForm').addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const newPassword = document.getElementById('newPassword').value;
        const confirmPassword = document.getElementById('confirmPassword').value;
        
        if (newPassword !== confirmPassword) {
            showToast('Passwords do not match', 'error');
            return;
        }
        
        if (newPassword.length < 8) {
            showToast('Password must be at least 8 characters', 'error');
            return;
        }
        
        const btn = e.target.querySelector('button[type="submit"]');
        btn.disabled = true;
        btn.textContent = 'Updating...';
        
        try {
            await api.request('/auth/password', {
                method: 'PUT',
                body: JSON.stringify({
                    current_password: document.getElementById('currentPassword').value,
                    new_password: newPassword
                })
            });
            
            showToast('Password updated successfully!');
            e.target.reset();
        } catch (error) {
            showToast(error.message || 'Failed to update password', 'error');
        } finally {
            btn.disabled = false;
            btn.textContent = 'Update Password';
        }
    });
}

function previewAvatar(input) {
    if (input.files && input.files[0]) {
        const reader = new FileReader();
        reader.onload = (e) => {
            document.getElementById('avatarPreview').src = e.target.result;
        };
        reader.readAsDataURL(input.files[0]);
        
        // Upload avatar
        uploadAvatar(input.files[0]);
    }
}

async function uploadAvatar(file) {
    const formData = new FormData();
    formData.append('avatar', file);
    
    try {
        const response = await fetch('/api/users/avatar', {
            method: 'POST',
            headers: {
                'Authorization': `Bearer ${localStorage.getItem('token')}`
            },
            body: formData
        });
        
        const data = await response.json();
        if (data.success) {
            showToast('Avatar updated!');
        } else {
            showToast(data.message || 'Failed to upload avatar', 'error');
        }
    } catch (error) {
        showToast('Failed to upload avatar', 'error');
    }
}

function confirmDelete() {
    if (confirm('Are you sure you want to delete your account? This action cannot be undone.')) {
        if (confirm('All your data will be permanently deleted. Type "DELETE" to confirm.')) {
            const input = prompt('Type DELETE to confirm:');
            if (input === 'DELETE') {
                deleteAccount();
            }
        }
    }
}

async function deleteAccount() {
    try {
        await api.request('/users/delete', { method: 'DELETE' });
        localStorage.clear();
        window.location.href = '/';
    } catch (error) {
        showToast('Failed to delete account', 'error');
    }
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    document.getElementById('toastMessage').textContent = message;
    toast.querySelector('div').className = `px-6 py-3 rounded-lg shadow-lg ${type === 'error' ? 'bg-red-600' : 'bg-green-600'} text-white`;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3000);
}

function checkAuth() {
    if (!localStorage.getItem('token')) {
        window.location.href = '/';
    }
}
