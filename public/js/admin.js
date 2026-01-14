/**
 * EduVerse - Admin Dashboard JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
    initAdminDashboard();
    initSidebar();
    initTheme();
});

async function initAdminDashboard() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!token || user.role !== 'admin') {
        window.location.href = '/';
        return;
    }
    
    loadDashboardStats();
}

async function loadDashboardStats() {
    try {
        const response = await api.getAdminDashboard();
        const { stats, recentActivity } = response.data;
        
        // Update stats
        document.getElementById('totalStudents').textContent = stats.total_students || 0;
        document.getElementById('totalInstructors').textContent = stats.total_instructors || 0;
        document.getElementById('totalCourses').textContent = stats.total_courses || 0;
        document.getElementById('pendingCourses').textContent = stats.pending_courses || 0;
        
        // Show pending alert if needed
        if (stats.pending_courses > 0) {
            document.getElementById('pendingAlert').classList.remove('hidden');
            document.getElementById('pendingCount').textContent = stats.pending_courses;
        }
        
        // Load recent activity
        const activityContainer = document.getElementById('activityLog');
        if (recentActivity && recentActivity.length > 0) {
            activityContainer.innerHTML = recentActivity.map(activity => `
                <div class="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div class="w-10 h-10 rounded-full bg-indigo-100 dark:bg-indigo-900 flex items-center justify-center">
                        <i class="bi bi-person-plus text-indigo-600"></i>
                    </div>
                    <div class="flex-1">
                        <p class="text-sm text-gray-900 dark:text-white">
                            <strong>${activity.first_name} ${activity.last_name}</strong> enrolled in <strong>${activity.course_title}</strong>
                        </p>
                        <p class="text-xs text-gray-500">${new Date(activity.created_at).toLocaleDateString()}</p>
                    </div>
                </div>
            `).join('');
        } else {
            activityContainer.innerHTML = '<p class="text-gray-500 text-center py-4">No recent activity</p>';
        }
        
        loadRecentUsers();
        loadPopularCourses();
        
    } catch (error) {
        console.error('Failed to load admin dashboard:', error);
        showToast('Failed to load dashboard data', 'error');
    }
}

async function loadRecentUsers() {
    const container = document.getElementById('recentUsers');
    try {
        const response = await api.getAdminUsers({ limit: 5 });
        const users = response.data.users;
        
        container.innerHTML = users.map(user => `
            <div class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div class="flex items-center gap-3">
                    <img src="${user.avatar_url || '/images/default-avatar.svg'}" class="w-10 h-10 rounded-full">
                    <div>
                        <p class="font-medium text-gray-900 dark:text-white">${user.first_name} ${user.last_name}</p>
                        <p class="text-sm text-gray-500">${user.email}</p>
                    </div>
                </div>
                <span class="badge ${user.role === 'instructor' ? 'badge-primary' : 'badge-success'}">${user.role}</span>
            </div>
        `).join('');
    } catch (error) {
        container.innerHTML = '<p class="text-red-500">Failed to load users</p>';
    }
}

async function loadPopularCourses() {
    const container = document.getElementById('popularCourses');
    try {
        const response = await api.getCourses({ sort: 'popular', limit: 5 });
        const courses = response.data.courses;
        
        container.innerHTML = courses.map(course => `
            <div class="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <div class="flex items-center gap-3">
                    <img src="${course.thumbnail_url || '/images/course-placeholder.svg'}" class="w-12 h-9 rounded object-cover">
                    <div>
                        <p class="font-medium text-gray-900 dark:text-white">${course.title}</p>
                        <p class="text-sm text-gray-500">${course.total_enrollments || 0} students</p>
                    </div>
                </div>
                <span class="text-yellow-500"><i class="bi bi-star-fill"></i> ${course.average_rating || '0.0'}</span>
            </div>
        `).join('');
    } catch (error) {
        container.innerHTML = '<p class="text-red-500">Failed to load courses</p>';
    }
}

async function approveCourse(courseId) {
    if (!confirm('Approve this course?')) return;
    try {
        await api.approveCourse(courseId);
        showToast('Course approved successfully', 'success');
        loadDashboardStats();
    } catch (error) {
        showToast('Failed to approve course', 'error');
    }
}

function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const toggle = document.getElementById('sidebarToggle');
    const overlay = document.getElementById('sidebarOverlay');
    toggle?.addEventListener('click', () => { sidebar.classList.toggle('open'); overlay.classList.toggle('hidden'); });
    overlay?.addEventListener('click', () => { sidebar.classList.remove('open'); overlay.classList.add('hidden'); });
}

function initTheme() {
    document.getElementById('themeToggle')?.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    });
    if (localStorage.getItem('theme') === 'dark') document.documentElement.classList.add('dark');
}
