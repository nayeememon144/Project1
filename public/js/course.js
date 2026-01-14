/**
 * EduVerse - Course Detail Page JavaScript
 */

let courseData = null;
let lessons = [];
let enrollment = null;
let progress = [];
let currentLessonIndex = 0;
let selectedRating = 0;

document.addEventListener('DOMContentLoaded', () => {
    initTheme();
    initTabs();
    loadCourse();
});

function initTheme() {
    const toggle = document.getElementById('themeToggle');
    if (localStorage.getItem('theme') === 'dark') {
        document.documentElement.classList.add('dark');
    }
    toggle?.addEventListener('click', () => {
        document.documentElement.classList.toggle('dark');
        localStorage.setItem('theme', document.documentElement.classList.contains('dark') ? 'dark' : 'light');
    });
}

function initTabs() {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.addEventListener('click', () => {
            document.querySelectorAll('.tab-btn').forEach(b => b.classList.remove('active'));
            document.querySelectorAll('.tab-content').forEach(c => c.classList.remove('active'));
            btn.classList.add('active');
            document.getElementById(btn.dataset.tab).classList.add('active');
        });
    });
}

async function loadCourse() {
    const slug = window.location.pathname.split('/').pop();
    if (!slug) { window.location.href = '/'; return; }

    try {
        const response = await api.getCourse(slug);
        courseData = response.data.course;
        lessons = response.data.lessons || [];
        enrollment = response.data.enrollment;
        progress = response.data.progress || [];
        const reviews = response.data.reviews || [];

        renderCourseHeader();
        renderLessons();
        renderReviews(reviews);
        renderRelatedCourses();

        if (enrollment) {
            document.getElementById('enrollBtn').classList.add('hidden');
            document.getElementById('enrolledActions').classList.remove('hidden');
            document.getElementById('progressPercent').textContent = enrollment.progress_percentage + '%';
            document.getElementById('progressFill').style.width = enrollment.progress_percentage + '%';
            document.getElementById('writeReview').classList.remove('hidden');
        }
    } catch (error) {
        console.error('Failed to load course:', error);
        showToast('Failed to load course', 'error');
    }
}

function renderCourseHeader() {
    document.title = courseData.title + ' - EduVerse';
    document.getElementById('courseTitle').textContent = courseData.title;
    document.getElementById('courseDescription').textContent = courseData.short_description || '';
    document.getElementById('breadcrumbCategory').textContent = courseData.category_name || 'Course';
    document.getElementById('instructorName').textContent = `${courseData.instructor_first_name} ${courseData.instructor_last_name}`;
    document.getElementById('instructorNameLg').textContent = `${courseData.instructor_first_name} ${courseData.instructor_last_name}`;
    document.getElementById('courseRating').textContent = parseFloat(courseData.average_rating || 0).toFixed(1);
    document.getElementById('reviewCount').textContent = courseData.total_reviews || 0;
    document.getElementById('enrollmentCount').textContent = courseData.total_enrollments || 0;
    document.getElementById('courseDuration').textContent = courseData.duration_hours || 0;
    document.getElementById('lessonCount').textContent = courseData.total_lessons || lessons.length;

    if (courseData.thumbnail_url) {
        document.getElementById('courseThumbnail').src = courseData.thumbnail_url;
    }
    if (courseData.instructor_avatar) {
        document.getElementById('instructorAvatar').src = courseData.instructor_avatar;
        document.getElementById('instructorAvatarLg').src = courseData.instructor_avatar;
    }

    const price = parseFloat(courseData.price);
    document.getElementById('coursePrice').textContent = price > 0 ? `$${price.toFixed(2)}` : 'Free';

    const badge = document.getElementById('difficultyBadge');
    badge.textContent = courseData.difficulty;
    badge.className = `badge ${courseData.difficulty}`;

    // Learning outcomes
    const outcomes = courseData.learning_outcomes || [];
    document.getElementById('learningOutcomes').innerHTML = outcomes.map(o => 
        `<li class="flex items-start gap-2"><i class="bi bi-check-circle-fill text-green-500 mt-1"></i><span>${o}</span></li>`
    ).join('') || '<li>Complete course to gain practical skills</li>';

    // Requirements
    const reqs = courseData.requirements || [];
    document.getElementById('requirements').innerHTML = reqs.map(r => 
        `<li class="flex items-start gap-2"><i class="bi bi-dot text-gray-400"></i><span>${r}</span></li>`
    ).join('') || '<li>No prerequisites required</li>';

    document.getElementById('fullDescription').innerHTML = courseData.description || '';
    document.getElementById('totalLessons').textContent = lessons.length;
    document.getElementById('totalDuration').textContent = courseData.duration_hours || 0;
}

function renderLessons() {
    const container = document.getElementById('lessonsList');
    container.innerHTML = lessons.map((lesson, index) => {
        const lessonProgress = progress.find(p => p.id === lesson.id);
        const isCompleted = lessonProgress?.is_completed;
        const isLocked = !enrollment && !lesson.is_preview;

        return `
            <div class="lesson-item ${isCompleted ? 'completed' : ''} ${isLocked ? 'locked' : ''}" 
                 onclick="${isLocked ? '' : `openLesson(${index})`}">
                <div class="w-8 h-8 rounded-full flex items-center justify-center mr-3 ${isCompleted ? 'bg-green-100 text-green-600' : 'bg-gray-100 text-gray-500'}">
                    ${isCompleted ? '<i class="bi bi-check"></i>' : isLocked ? '<i class="bi bi-lock"></i>' : (index + 1)}
                </div>
                <div class="flex-1">
                    <div class="font-medium">${lesson.title}</div>
                    <div class="text-sm text-gray-500">
                        ${lesson.video_url ? '<i class="bi bi-play-circle mr-1"></i>' : '<i class="bi bi-file-text mr-1"></i>'}
                        ${lesson.duration_minutes || 0} min
                        ${lesson.is_preview ? '<span class="ml-2 text-indigo-600">Preview</span>' : ''}
                    </div>
                </div>
                ${isCompleted ? '<i class="bi bi-check-circle-fill text-green-500"></i>' : ''}
            </div>
        `;
    }).join('');
}

function renderReviews(reviews) {
    document.getElementById('avgRating').textContent = parseFloat(courseData.average_rating || 0).toFixed(1);
    document.getElementById('totalReviews').textContent = reviews.length;

    const avgStars = document.getElementById('avgStars');
    const rating = Math.round(courseData.average_rating || 0);
    avgStars.innerHTML = Array(5).fill('').map((_, i) => 
        `<i class="bi bi-star${i < rating ? '-fill' : ''}"></i>`
    ).join('');

    const container = document.getElementById('reviewsList');
    if (reviews.length === 0) {
        container.innerHTML = '<p class="text-center text-gray-500 py-8">No reviews yet. Be the first to review!</p>';
        return;
    }

    container.innerHTML = reviews.map(review => `
        <div class="bg-white dark:bg-gray-800 rounded-xl p-4">
            <div class="flex items-center gap-3 mb-2">
                <img src="${review.avatar_url || '/images/default-avatar.svg'}" class="w-10 h-10 rounded-full">
                <div>
                    <div class="font-medium">${review.first_name} ${review.last_name}</div>
                    <div class="flex text-yellow-400 text-sm">
                        ${Array(5).fill('').map((_, i) => `<i class="bi bi-star${i < review.rating ? '-fill' : ''}"></i>`).join('')}
                    </div>
                </div>
            </div>
            <p class="text-gray-600 dark:text-gray-400">${review.comment || ''}</p>
        </div>
    `).join('');
}

async function renderRelatedCourses() {
    const container = document.getElementById('relatedCourses');
    try {
        const response = await api.getCourses({ category: courseData.category_id, limit: 3 });
        const related = response.data.courses.filter(c => c.id !== courseData.id).slice(0, 3);
        
        container.innerHTML = related.map(course => `
            <a href="/course/${course.slug}" class="flex gap-3 hover:bg-gray-50 dark:hover:bg-gray-700 p-2 rounded-lg">
                <img src="${course.thumbnail_url || '/images/course-placeholder.svg'}" class="w-20 h-14 rounded object-cover">
                <div class="flex-1 min-w-0">
                    <div class="font-medium text-sm truncate">${course.title}</div>
                    <div class="text-xs text-gray-500">${course.instructor_first_name} ${course.instructor_last_name}</div>
                    <div class="text-sm font-semibold text-indigo-600">${course.price > 0 ? '$' + course.price : 'Free'}</div>
                </div>
            </a>
        `).join('') || '<p class="text-gray-500 text-sm">No related courses found</p>';
    } catch (e) {
        container.innerHTML = '<p class="text-gray-500 text-sm">Failed to load related courses</p>';
    }
}

async function enrollCourse() {
    const token = localStorage.getItem('token');
    if (!token) {
        window.location.href = '/?login=true';
        return;
    }

    try {
        await api.enrollCourse(courseData.id);
        showToast('Successfully enrolled!', 'success');
        location.reload();
    } catch (error) {
        showToast(error.message || 'Failed to enroll', 'error');
    }
}

function continueLearning() {
    const nextLesson = progress.find(p => !p.is_completed);
    const index = nextLesson ? lessons.findIndex(l => l.id === nextLesson.id) : 0;
    openLesson(index >= 0 ? index : 0);
}

function openLesson(index) {
    currentLessonIndex = index;
    const lesson = lessons[index];
    
    document.getElementById('lessonTitle').textContent = lesson.title;
    document.getElementById('lessonContent').innerHTML = lesson.content || '';
    
    const videoContainer = document.getElementById('lessonVideo');
    if (lesson.video_url) {
        videoContainer.innerHTML = `<video controls src="${lesson.video_url}"></video>`;
        videoContainer.classList.remove('hidden');
    } else {
        videoContainer.classList.add('hidden');
    }

    document.getElementById('prevLessonBtn').disabled = index === 0;
    document.getElementById('nextLessonBtn').disabled = index === lessons.length - 1;
    
    document.getElementById('lessonModal').classList.remove('hidden');
    document.body.style.overflow = 'hidden';
}

function closeLessonModal() {
    document.getElementById('lessonModal').classList.add('hidden');
    document.body.style.overflow = '';
}

function prevLesson() {
    if (currentLessonIndex > 0) openLesson(currentLessonIndex - 1);
}

function nextLesson() {
    if (currentLessonIndex < lessons.length - 1) openLesson(currentLessonIndex + 1);
}

async function completeLesson() {
    try {
        const lesson = lessons[currentLessonIndex];
        await api.completeLesson(lesson.id);
        showToast('Lesson completed!', 'success');
        location.reload();
    } catch (error) {
        showToast(error.message || 'Failed to complete lesson', 'error');
    }
}

function setRating(rating) {
    selectedRating = rating;
    document.querySelectorAll('#ratingInput button').forEach((btn, i) => {
        btn.querySelector('i').className = i < rating ? 'bi bi-star-fill text-yellow-400' : 'bi bi-star-fill';
    });
}

async function submitReview() {
    if (selectedRating === 0) {
        showToast('Please select a rating', 'warning');
        return;
    }
    try {
        const comment = document.getElementById('reviewComment').value;
        await api.request(`/courses/${courseData.id}/reviews`, {
            method: 'POST',
            body: JSON.stringify({ rating: selectedRating, comment })
        });
        showToast('Review submitted!', 'success');
        location.reload();
    } catch (error) {
        showToast(error.message || 'Failed to submit review', 'error');
    }
}

function showToast(message, type = 'success') {
    const toast = document.getElementById('toast');
    const icon = document.getElementById('toastIcon');
    const msg = document.getElementById('toastMessage');
    
    const icons = { success: 'bi-check-circle text-green-400', error: 'bi-x-circle text-red-400', warning: 'bi-exclamation-circle text-yellow-400' };
    icon.className = `bi ${icons[type]}`;
    msg.textContent = message;
    toast.classList.remove('hidden');
    setTimeout(() => toast.classList.add('hidden'), 3000);
}
