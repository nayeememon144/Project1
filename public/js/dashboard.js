/**
 * EduVerse - Dashboard JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
    initDashboard();
    initSidebar();
    initTheme();
});

async function initDashboard() {
    // Check auth
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/?login=true';
        return;
    }
    
    try {
        const response = await api.getProfile();
        const { user, stats, leaderboard } = response.data;
        
        // Update UI with user data
        updateUserInfo(user);
        updateStats(stats);
        updateRank(leaderboard);
        
        // Load enrolled courses
        loadEnrolledCourses();
        loadRecentQuizzes();
        
    } catch (error) {
        console.error('Failed to load dashboard:', error);
        if (error.message.includes('token') || error.message.includes('unauthorized')) {
            logout();
        }
    }
}

function updateUserInfo(user) {
    document.getElementById('welcomeName').textContent = user.first_name;
    document.getElementById('headerName').textContent = `${user.first_name} ${user.last_name}`;
    document.getElementById('headerRole').textContent = user.role.charAt(0).toUpperCase() + user.role.slice(1);
    
    if (user.avatar_url) {
        document.getElementById('headerAvatar').src = user.avatar_url;
    }
}

function updateStats(stats) {
    document.getElementById('statEnrolled').textContent = stats.enrolled_courses || 0;
    document.getElementById('statCompleted').textContent = stats.completed_courses || 0;
    document.getElementById('statCertificates').textContent = stats.certificates_earned || 0;
    document.getElementById('statStreak').textContent = stats.learning_streak || 0;
}

function updateRank(leaderboard) {
    if (leaderboard) {
        document.getElementById('userRank').textContent = `#${leaderboard.rank || '?'}`;
        document.getElementById('userPoints').textContent = `${leaderboard.total_points || 0} pts`;
    }
}

async function loadEnrolledCourses() {
    const container = document.getElementById('enrolledCourses');
    
    try {
        const response = await api.getEnrollments({ limit: 6 });
        const enrollments = response.data.enrollments;
        
        if (enrollments.length === 0) {
            container.innerHTML = `
                <div class="col-span-full text-center py-8">
                    <i class="bi bi-book text-4xl text-gray-300 mb-3"></i>
                    <p class="text-gray-500">You haven't enrolled in any courses yet.</p>
                    <a href="/" class="btn-primary mt-4 inline-block">Browse Courses</a>
                </div>
            `;
            return;
        }
        
        container.innerHTML = enrollments.map(enrollment => `
            <a href="/course/${enrollment.slug}" class="enrolled-card">
                <img src="${enrollment.thumbnail_url || '/images/course-placeholder.svg'}" alt="${enrollment.title}">
                <div class="enrolled-card-body">
                    <div class="enrolled-card-title">${enrollment.title}</div>
                    <div class="text-sm text-gray-500 mb-2">${enrollment.instructor_first_name} ${enrollment.instructor_last_name}</div>
                    <div class="progress-bar">
                        <div class="progress-bar-fill" style="width: ${enrollment.progress_percentage}%"></div>
                    </div>
                    <div class="text-sm text-gray-500 mt-1">${enrollment.progress_percentage}% complete</div>
                </div>
            </a>
        `).join('');
        
    } catch (error) {
        container.innerHTML = '<p class="text-red-500">Failed to load courses</p>';
    }
}

async function loadRecentQuizzes() {
    const container = document.getElementById('recentQuizzes');
    
    try {
        const response = await api.getQuizResults();
        const results = response.data.results.slice(0, 5);
        
        if (results.length === 0) {
            container.innerHTML = '<p class="text-gray-500 text-center py-4">No quiz attempts yet</p>';
            return;
        }
        
        container.innerHTML = results.map(result => `
            <div class="quiz-result-item">
                <div>
                    <div class="font-medium text-gray-900 dark:text-white">${result.quiz_title}</div>
                    <div class="text-sm text-gray-500">${result.course_title || 'General Quiz'}</div>
                </div>
                <span class="score ${result.is_passed ? 'passed' : 'failed'}">${Math.round(result.percentage)}%</span>
            </div>
        `).join('');
        
    } catch (error) {
        container.innerHTML = '<p class="text-gray-500">Failed to load quiz results</p>';
    }
}

function initSidebar() {
    const sidebar = document.getElementById('sidebar');
    const sidebarToggle = document.getElementById('sidebarToggle');
    const sidebarOverlay = document.getElementById('sidebarOverlay');
    
    sidebarToggle?.addEventListener('click', () => {
        sidebar.classList.toggle('open');
        sidebarOverlay.classList.toggle('hidden');
    });
    
    sidebarOverlay?.addEventListener('click', () => {
        sidebar.classList.remove('open');
        sidebarOverlay.classList.add('hidden');
    });
    
    // Set active link
    const currentPath = window.location.pathname;
    document.querySelectorAll('.sidebar-link').forEach(link => {
        if (link.getAttribute('href') === currentPath) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });
}

function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    themeToggle?.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    });
    
    if (localStorage.getItem('theme') === 'dark') {
        document.documentElement.classList.add('dark');
    }
}
