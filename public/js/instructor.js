/**
 * EduVerse - Instructor Dashboard JavaScript
 */

document.addEventListener('DOMContentLoaded', () => {
    initInstructorDashboard();
    initSidebar();
    initTheme();
});

async function initInstructorDashboard() {
    const token = localStorage.getItem('token');
    const user = JSON.parse(localStorage.getItem('user') || '{}');
    
    if (!token || user.role !== 'instructor') {
        window.location.href = '/';
        return;
    }
    
    document.getElementById('headerName').textContent = `${user.first_name} ${user.last_name}`;
    if (user.avatar_url) document.getElementById('headerAvatar').src = user.avatar_url;
    
    loadInstructorCourses();
    loadInstructorStats();
}

async function loadInstructorCourses() {
    const container = document.getElementById('instructorCourses');
    
    try {
        const user = JSON.parse(localStorage.getItem('user'));
        const response = await api.getCourses({ instructor_id: user.id, is_published: null, is_approved: null });
        const courses = response.data.courses;
        
        document.getElementById('totalCourses').textContent = courses.length;
        
        if (courses.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8">
                    <p class="text-gray-500 mb-4">You haven't created any courses yet.</p>
                    <a href="/instructor/create-course" class="btn-primary">Create Your First Course</a>
                </div>
            `;
            return;
        }
        
        let totalStudents = 0, totalRating = 0, ratedCourses = 0;
        
        container.innerHTML = courses.slice(0, 5).map(course => {
            totalStudents += course.total_enrollments || 0;
            if (course.average_rating > 0) { totalRating += parseFloat(course.average_rating); ratedCourses++; }
            
            return `
                <div class="flex items-center justify-between p-4 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div class="flex items-center gap-4">
                        <img src="${course.thumbnail_url || '/images/course-placeholder.svg'}" class="w-16 h-12 rounded object-cover">
                        <div>
                            <h3 class="font-semibold text-gray-900 dark:text-white">${course.title}</h3>
                            <div class="flex items-center gap-3 text-sm text-gray-500">
                                <span><i class="bi bi-people"></i> ${course.total_enrollments || 0} students</span>
                                <span><i class="bi bi-star-fill text-yellow-400"></i> ${course.average_rating || '0.0'}</span>
                                <span class="badge ${course.is_approved ? 'badge-success' : 'badge-warning'}">${course.is_approved ? 'Published' : 'Pending'}</span>
                            </div>
                        </div>
                    </div>
                    <a href="/instructor/course/${course.id}" class="btn-secondary btn-sm">Manage</a>
                </div>
            `;
        }).join('');
        
        document.getElementById('totalStudents').textContent = totalStudents;
        document.getElementById('avgRating').textContent = ratedCourses > 0 ? (totalRating / ratedCourses).toFixed(1) : '0.0';
        
    } catch (error) {
        container.innerHTML = '<p class="text-red-500">Failed to load courses</p>';
    }
}

async function loadInstructorStats() {
    // Mock earnings - in real app would come from API
    document.getElementById('totalEarnings').textContent = '$0';
    
    // Mock recent enrollments
    const table = document.getElementById('enrollmentsTable');
    table.innerHTML = `
        <tr><td colspan="4" class="text-center text-gray-500 py-4">No recent enrollments</td></tr>
    `;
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
