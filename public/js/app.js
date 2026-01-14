/**
 * EduVerse - Main Application JavaScript
 */

// DOM Ready
document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initNavigation();
    initModals();
    loadCategories();
    loadFeaturedCourses();
    loadRoadmaps();
    checkAuth();
});

// Theme Management
function initTheme() {
    const themeToggle = document.getElementById('themeToggle');
    const savedTheme = localStorage.getItem('theme');
    
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
        document.documentElement.classList.add('dark');
    }
    
    themeToggle?.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    });
}

// Navigation
function initNavigation() {
    const navbar = document.getElementById('navbar');
    const mobileMenuBtn = document.getElementById('mobileMenuBtn');
    const mobileMenu = document.getElementById('mobileMenu');
    const userMenuBtn = document.getElementById('userMenuBtn');
    const userDropdown = document.getElementById('userDropdown');
    
    // Scroll effect
    window.addEventListener('scroll', () => {
        if (window.scrollY > 10) {
            navbar?.classList.add('shadow-lg');
        } else {
            navbar?.classList.remove('shadow-lg');
        }
    });
    
    // Mobile menu toggle
    mobileMenuBtn?.addEventListener('click', () => {
        mobileMenu?.classList.toggle('hidden');
    });
    
    // User dropdown
    userMenuBtn?.addEventListener('click', () => {
        userDropdown?.classList.toggle('hidden');
    });
    
    // Close dropdown on outside click
    document.addEventListener('click', (e) => {
        if (!userMenuBtn?.contains(e.target) && !userDropdown?.contains(e.target)) {
            userDropdown?.classList.add('hidden');
        }
    });
    
    // Search
    const searchInput = document.getElementById('searchInput');
    searchInput?.addEventListener('keypress', (e) => {
        if (e.key === 'Enter' && searchInput.value.trim()) {
            window.location.href = `/courses?search=${encodeURIComponent(searchInput.value.trim())}`;
        }
    });
}

// Modal Management
function initModals() {
    // Close modal on escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape') {
            document.querySelectorAll('.modal:not(.hidden)').forEach(modal => {
                modal.classList.add('hidden');
            });
        }
    });
}

function showModal(modalId) {
    document.getElementById(modalId)?.classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function hideModal(modalId) {
    document.getElementById(modalId)?.classList.add('hidden');
    document.body.style.overflow = '';
}

// Load Categories
async function loadCategories() {
    const grid = document.getElementById('categoriesGrid');
    if (!grid) return;
    
    const icons = {
        'web-development': 'bi-code-slash',
        'mobile-development': 'bi-phone',
        'data-science': 'bi-bar-chart',
        'cloud-computing': 'bi-cloud',
        'cybersecurity': 'bi-shield-check',
        'ui-ux-design': 'bi-palette',
        'devops': 'bi-gear',
        'blockchain': 'bi-link-45deg',
        'artificial-intelligence': 'bi-cpu',
        'database-management': 'bi-database'
    };
    
    try {
        const response = await api.getCategories();
        const categories = response.data.categories;
        
        grid.innerHTML = categories.map(cat => `
            <a href="/courses?category=${cat.id}" class="category-card">
                <i class="bi ${icons[cat.slug] || 'bi-book'}"></i>
                <span>${cat.name}</span>
                <span class="text-sm text-gray-500">${cat.course_count || 0} courses</span>
            </a>
        `).join('');
    } catch (error) {
        grid.innerHTML = generateCategorySkeletons();
    }
}

// Load Featured Courses
async function loadFeaturedCourses() {
    const grid = document.getElementById('coursesGrid');
    if (!grid) return;
    
    try {
        const response = await api.getFeaturedCourses();
        const courses = response.data.courses;
        
        if (courses.length === 0) {
            grid.innerHTML = '<p class="col-span-full text-center text-gray-500">No courses available yet.</p>';
            return;
        }
        
        grid.innerHTML = courses.map(course => createCourseCard(course)).join('');
    } catch (error) {
        grid.innerHTML = generateCourseSkeletons(6);
    }
}

// Create Course Card HTML
function createCourseCard(course) {
    const rating = course.average_rating ? parseFloat(course.average_rating).toFixed(1) : '0.0';
    const price = course.price > 0 ? `$${course.price}` : 'Free';
    
    return `
        <div class="course-card">
            <img src="${course.thumbnail_url || '/images/course-placeholder.svg'}" alt="${course.title}" loading="lazy">
            <div class="course-card-body">
                <span class="badge ${course.difficulty}">${course.difficulty}</span>
                <h3 class="text-lg font-semibold mt-2 mb-1 line-clamp-2">${course.title}</h3>
                <p class="text-sm text-gray-500 mb-3">${course.instructor_first_name} ${course.instructor_last_name}</p>
                <div class="flex items-center justify-between">
                    <div class="flex items-center">
                        <span class="rating"><i class="bi bi-star-fill"></i></span>
                        <span class="ml-1 text-sm font-medium">${rating}</span>
                        <span class="ml-1 text-sm text-gray-400">(${course.total_enrollments || 0})</span>
                    </div>
                    <span class="font-bold text-indigo-600">${price}</span>
                </div>
            </div>
        </div>
    `;
}

// Load Roadmaps
async function loadRoadmaps() {
    const grid = document.getElementById('roadmapsGrid');
    if (!grid) return;
    
    const icons = {
        'full-stack-web-developer': 'bi-code-slash',
        'data-scientist': 'bi-bar-chart-line',
        'cloud-architect': 'bi-cloud',
        'devops-engineer': 'bi-gear-wide-connected'
    };
    
    try {
        const response = await api.getRoadmaps();
        const roadmaps = response.data.roadmaps;
        
        grid.innerHTML = roadmaps.map(roadmap => `
            <a href="/roadmap/${roadmap.slug}" class="roadmap-card block">
                <div class="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center mb-4">
                    <i class="bi ${icons[roadmap.slug] || 'bi-map'} text-2xl"></i>
                </div>
                <h3 class="font-semibold text-lg mb-2">${roadmap.title}</h3>
                <p class="text-sm text-indigo-100 mb-3">${roadmap.skill_count || 0} skills • ${roadmap.course_count || 0} courses</p>
                <span class="text-sm font-medium">~${roadmap.estimated_duration_weeks || 0} weeks</span>
            </a>
        `).join('');
    } catch (error) {
        console.error('Failed to load roadmaps:', error);
    }
}

// Skeleton Loaders
function generateCategorySkeletons() {
    return Array(10).fill('').map(() => `
        <div class="category-card">
            <div class="skeleton w-12 h-12 rounded-full mb-3"></div>
            <div class="skeleton w-20 h-4"></div>
        </div>
    `).join('');
}

function generateCourseSkeletons(count = 6) {
    return Array(count).fill('').map(() => `
        <div class="course-card">
            <div class="skeleton h-44 rounded-t-xl"></div>
            <div class="p-4">
                <div class="skeleton w-20 h-5 mb-3"></div>
                <div class="skeleton w-full h-6 mb-2"></div>
                <div class="skeleton w-32 h-4 mb-3"></div>
                <div class="skeleton w-full h-4"></div>
            </div>
        </div>
    `).join('');
}

// Toast Notifications
function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const toastIcon = document.getElementById('toastIcon');
    const toastMessage = document.getElementById('toastMessage');
    
    const icons = {
        success: 'bi-check-circle text-green-400',
        error: 'bi-x-circle text-red-400',
        warning: 'bi-exclamation-circle text-yellow-400',
        info: 'bi-info-circle text-blue-400'
    };
    
    toastIcon.className = `bi ${icons[type]}`;
    toastMessage.textContent = message;
    toast.classList.remove('hidden');
    
    setTimeout(() => toast.classList.add('hidden'), 3000);
}

// Utility Functions
function formatDate(dateString) {
    return new Date(dateString).toLocaleDateString('en-US', {
        year: 'numeric',
        month: 'short',
        day: 'numeric'
    });
}

function formatDuration(minutes) {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
}

// Export functions
window.showModal = showModal;
window.hideModal = hideModal;
window.showToast = showToast;
