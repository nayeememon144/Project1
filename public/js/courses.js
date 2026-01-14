/**
 * EduVerse - Courses Listing Page JavaScript
 */

let currentPage = 1;
let totalPages = 1;
let filters = {
    category: '',
    difficulty: [],
    price: '',
    search: '',
    sort: 'newest'
};

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    loadCategories();
    parseURLParams();
    loadCourses();
    initEventListeners();
});

function initTheme() {
    if (localStorage.getItem('theme') === 'dark') {
        document.documentElement.classList.add('dark');
    }
    document.getElementById('themeToggle')?.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    });
}

function parseURLParams() {
    const params = new URLSearchParams(window.location.search);
    if (params.get('category')) filters.category = params.get('category');
    if (params.get('search')) {
        filters.search = params.get('search');
        document.getElementById('searchInput').value = filters.search;
    }
    if (params.get('difficulty')) filters.difficulty = [params.get('difficulty')];
}

async function loadCategories() {
    try {
        const response = await api.getCategories();
        const categories = response.data.categories;
        const select = document.getElementById('categoryFilter');
        
        categories.forEach(cat => {
            const option = document.createElement('option');
            option.value = cat.id;
            option.textContent = `${cat.name} (${cat.course_count || 0})`;
            select.appendChild(option);
        });
        
        if (filters.category) {
            select.value = filters.category;
        }
    } catch (error) {
        console.error('Failed to load categories:', error);
    }
}

async function loadCourses() {
    const grid = document.getElementById('coursesGrid');
    grid.innerHTML = generateSkeletons(6);
    
    try {
        const params = {
            page: currentPage,
            limit: 12,
            sort: filters.sort
        };
        
        if (filters.category) params.category = filters.category;
        if (filters.difficulty.length === 1) params.difficulty = filters.difficulty[0];
        if (filters.search) params.search = filters.search;
        
        const response = await api.getCourses(params);
        const { courses, total, page, totalPages: pages } = response.data;
        
        totalPages = pages;
        currentPage = page;
        
        document.getElementById('resultCount').textContent = `${total} courses found`;
        
        if (courses.length === 0) {
            grid.innerHTML = `
                <div class="col-span-full text-center py-12">
                    <i class="bi bi-search text-4xl text-gray-300 mb-4"></i>
                    <h3 class="text-xl font-semibold mb-2">No courses found</h3>
                    <p class="text-gray-500">Try adjusting your filters or search terms</p>
                </div>
            `;
            document.getElementById('pagination').innerHTML = '';
            return;
        }
        
        grid.innerHTML = courses.map(course => createCourseCard(course)).join('');
        renderPagination();
        
    } catch (error) {
        grid.innerHTML = '<p class="col-span-full text-center text-red-500">Failed to load courses</p>';
    }
}

function createCourseCard(course) {
    const rating = parseFloat(course.average_rating || 0).toFixed(1);
    const price = parseFloat(course.price) > 0 ? `$${course.price}` : 'Free';
    
    return `
        <a href="/course/${course.slug}" class="course-card block">
            <img src="${course.thumbnail_url || '/images/course-placeholder.svg'}" alt="${course.title}" class="w-full h-44 object-cover">
            <div class="p-5">
                <div class="flex items-center gap-2 mb-2">
                    <span class="badge ${course.difficulty}">${course.difficulty}</span>
                    ${course.category_name ? `<span class="text-xs text-gray-500">${course.category_name}</span>` : ''}
                </div>
                <h3 class="font-semibold text-lg mb-2 line-clamp-2 hover:text-indigo-600 transition-colors">${course.title}</h3>
                <p class="text-sm text-gray-500 mb-3">${course.instructor_first_name} ${course.instructor_last_name}</p>
                <div class="flex items-center justify-between">
                    <div class="flex items-center gap-1">
                        <i class="bi bi-star-fill text-yellow-400"></i>
                        <span class="font-medium">${rating}</span>
                        <span class="text-gray-400 text-sm">(${course.total_enrollments || 0})</span>
                    </div>
                    <span class="font-bold ${parseFloat(course.price) > 0 ? 'text-indigo-600' : 'text-green-600'}">${price}</span>
                </div>
            </div>
        </a>
    `;
}

function renderPagination() {
    const container = document.getElementById('pagination');
    if (totalPages <= 1) {
        container.innerHTML = '';
        return;
    }
    
    let html = '';
    
    // Previous button
    html += `<button onclick="goToPage(${currentPage - 1})" class="px-4 py-2 rounded-lg ${currentPage === 1 ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white hover:bg-gray-50 border'}" ${currentPage === 1 ? 'disabled' : ''}>
        <i class="bi bi-chevron-left"></i>
    </button>`;
    
    // Page numbers
    const maxPages = 5;
    let startPage = Math.max(1, currentPage - Math.floor(maxPages / 2));
    let endPage = Math.min(totalPages, startPage + maxPages - 1);
    
    if (endPage - startPage < maxPages - 1) {
        startPage = Math.max(1, endPage - maxPages + 1);
    }
    
    if (startPage > 1) {
        html += `<button onclick="goToPage(1)" class="px-4 py-2 rounded-lg bg-white hover:bg-gray-50 border">1</button>`;
        if (startPage > 2) html += `<span class="px-2">...</span>`;
    }
    
    for (let i = startPage; i <= endPage; i++) {
        html += `<button onclick="goToPage(${i})" class="px-4 py-2 rounded-lg ${i === currentPage ? 'bg-indigo-600 text-white' : 'bg-white hover:bg-gray-50 border'}">${i}</button>`;
    }
    
    if (endPage < totalPages) {
        if (endPage < totalPages - 1) html += `<span class="px-2">...</span>`;
        html += `<button onclick="goToPage(${totalPages})" class="px-4 py-2 rounded-lg bg-white hover:bg-gray-50 border">${totalPages}</button>`;
    }
    
    // Next button
    html += `<button onclick="goToPage(${currentPage + 1})" class="px-4 py-2 rounded-lg ${currentPage === totalPages ? 'bg-gray-100 text-gray-400 cursor-not-allowed' : 'bg-white hover:bg-gray-50 border'}" ${currentPage === totalPages ? 'disabled' : ''}>
        <i class="bi bi-chevron-right"></i>
    </button>`;
    
    container.innerHTML = html;
}

function goToPage(page) {
    if (page < 1 || page > totalPages) return;
    currentPage = page;
    loadCourses();
    window.scrollTo({ top: 0, behavior: 'smooth' });
}

function initEventListeners() {
    // Search
    let searchTimeout;
    document.getElementById('searchInput').addEventListener('input', (e) => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            filters.search = e.target.value;
            currentPage = 1;
            loadCourses();
        }, 500);
    });
    
    // Category
    document.getElementById('categoryFilter').addEventListener('change', (e) => {
        filters.category = e.target.value;
        currentPage = 1;
        loadCourses();
    });
    
    // Difficulty
    document.querySelectorAll('.difficulty-filter').forEach(checkbox => {
        checkbox.addEventListener('change', () => {
            filters.difficulty = Array.from(document.querySelectorAll('.difficulty-filter:checked')).map(c => c.value);
            currentPage = 1;
            loadCourses();
        });
    });
    
    // Price
    document.querySelectorAll('input[name="price"]').forEach(radio => {
        radio.addEventListener('change', (e) => {
            filters.price = e.target.value;
            currentPage = 1;
            loadCourses();
        });
    });
    
    // Sort
    document.getElementById('sortSelect').addEventListener('change', (e) => {
        filters.sort = e.target.value;
        currentPage = 1;
        loadCourses();
    });
}

function clearFilters() {
    filters = { category: '', difficulty: [], price: '', search: '', sort: 'newest' };
    document.getElementById('categoryFilter').value = '';
    document.getElementById('searchInput').value = '';
    document.querySelectorAll('.difficulty-filter').forEach(c => c.checked = false);
    document.querySelector('input[name="price"][value=""]').checked = true;
    document.getElementById('sortSelect').value = 'newest';
    currentPage = 1;
    loadCourses();
}

function generateSkeletons(count) {
    return Array(count).fill('').map(() => `
        <div class="bg-white dark:bg-gray-800 rounded-xl overflow-hidden">
            <div class="skeleton h-44"></div>
            <div class="p-5">
                <div class="skeleton h-5 w-20 mb-3"></div>
                <div class="skeleton h-6 w-full mb-2"></div>
                <div class="skeleton h-4 w-32 mb-3"></div>
                <div class="skeleton h-4 w-full"></div>
            </div>
        </div>
    `).join('');
}
