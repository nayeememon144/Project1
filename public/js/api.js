/**
 * EduVerse API Client
 */

const API_BASE = '/api';

// API Client
const api = {
    token: localStorage.getItem('token'),
    
    setToken(token) {
        this.token = token;
        if (token) {
            localStorage.setItem('token', token);
        } else {
            localStorage.removeItem('token');
        }
    },
    
    async request(endpoint, options = {}) {
        const headers = {
            'Content-Type': 'application/json',
            ...options.headers
        };
        
        if (this.token) {
            headers['Authorization'] = `Bearer ${this.token}`;
        }
        
        try {
            const response = await fetch(`${API_BASE}${endpoint}`, {
                ...options,
                headers
            });
            
            const data = await response.json();
            
            if (!response.ok) {
                throw new Error(data.message || 'Request failed');
            }
            
            return data;
        } catch (error) {
            console.error('API Error:', error);
            throw error;
        }
    },
    
    // Auth
    async login(email, password) {
        const data = await this.request('/auth/login', {
            method: 'POST',
            body: JSON.stringify({ email, password })
        });
        this.setToken(data.data.token);
        return data;
    },
    
    async register(userData) {
        const data = await this.request('/auth/register', {
            method: 'POST',
            body: JSON.stringify(userData)
        });
        this.setToken(data.data.token);
        return data;
    },
    
    async getMe() {
        return this.request('/auth/me');
    },
    
    logout() {
        this.setToken(null);
        localStorage.removeItem('user');
    },
    
    // Courses
    async getCourses(params = {}) {
        const query = new URLSearchParams(params).toString();
        return this.request(`/courses?${query}`);
    },
    
    async getFeaturedCourses() {
        return this.request('/courses/featured');
    },
    
    async getCourse(slug) {
        return this.request(`/courses/slug/${slug}`);
    },
    
    async getCourseById(id) {
        return this.request(`/courses/${id}`);
    },
    
    async enrollCourse(courseId) {
        return this.request(`/courses/${courseId}/enroll`, { method: 'POST' });
    },
    
    async createCourse(courseData) {
        return this.request('/courses', {
            method: 'POST',
            body: JSON.stringify(courseData)
        });
    },
    
    async updateCourse(id, courseData) {
        return this.request(`/courses/${id}`, {
            method: 'PUT',
            body: JSON.stringify(courseData)
        });
    },
    
    // Categories
    async getCategories() {
        return this.request('/courses/categories');
    },
    
    // Lessons
    async getLesson(id) {
        return this.request(`/lessons/${id}`);
    },
    
    async completeLesson(id) {
        return this.request(`/lessons/${id}/complete`, { method: 'POST' });
    },
    
    async createLesson(lessonData) {
        return this.request('/lessons', {
            method: 'POST',
            body: JSON.stringify(lessonData)
        });
    },
    
    // Quizzes
    async getQuiz(id) {
        return this.request(`/quizzes/${id}`);
    },
    
    async submitQuiz(quizId, answers) {
        return this.request(`/quizzes/${quizId}/submit`, {
            method: 'POST',
            body: JSON.stringify({ answers })
        });
    },
    
    // Exams
    async getExam(id) {
        return this.request(`/exams/${id}`);
    },
    
    async startExam(id) {
        return this.request(`/exams/${id}/start`);
    },
    
    async submitExam(examId, attemptId, answers) {
        return this.request(`/exams/${examId}/submit`, {
            method: 'POST',
            body: JSON.stringify({ attempt_id: attemptId, answers })
        });
    },
    
    async getExamLeaderboard(examId) {
        return this.request(`/exams/${examId}/leaderboard`);
    },
    
    // Results
    async getQuizResults() {
        return this.request('/results/quizzes');
    },
    
    async getExamResults() {
        return this.request('/results/exams');
    },
    
    async getResultsSummary() {
        return this.request('/results/summary');
    },
    
    // User
    async getProfile() {
        return this.request('/users/profile');
    },
    
    async updateProfile(profileData) {
        return this.request('/auth/profile', {
            method: 'PUT',
            body: JSON.stringify(profileData)
        });
    },
    
    async getEnrollments(params = {}) {
        const query = new URLSearchParams(params).toString();
        return this.request(`/users/enrollments?${query}`);
    },
    
    async getCertificates() {
        return this.request('/users/certificates');
    },
    
    async verifyCertificate(certNumber) {
        return this.request(`/users/certificates/verify/${certNumber}`);
    },
    
    // Leaderboard
    async getLeaderboard(limit = 50) {
        return this.request(`/users/leaderboard?limit=${limit}`);
    },
    
    async getWeeklyLeaderboard() {
        return this.request('/users/leaderboard/weekly');
    },
    
    // Notifications
    async getNotifications(params = {}) {
        const query = new URLSearchParams(params).toString();
        return this.request(`/notifications?${query}`);
    },
    
    async markNotificationRead(id) {
        return this.request(`/notifications/${id}/read`, { method: 'PUT' });
    },
    
    async markAllNotificationsRead() {
        return this.request('/notifications/read-all', { method: 'PUT' });
    },
    
    // Roadmaps
    async getRoadmaps() {
        return this.request('/roadmaps');
    },
    
    async getRoadmap(slug) {
        return this.request(`/roadmaps/slug/${slug}`);
    },
    
    async startRoadmap(id) {
        return this.request(`/roadmaps/${id}/start`, { method: 'POST' });
    },
    
    // Admin
    async getAdminDashboard() {
        return this.request('/admin/dashboard');
    },
    
    async getAdminUsers(params = {}) {
        const query = new URLSearchParams(params).toString();
        return this.request(`/admin/users?${query}`);
    },
    
    async updateUserStatus(userId, isActive) {
        return this.request(`/admin/users/${userId}/status`, {
            method: 'PUT',
            body: JSON.stringify({ is_active: isActive })
        });
    },
    
    async approveCourse(courseId) {
        return this.request(`/admin/courses/${courseId}/approve`, { method: 'PUT' });
    },
    
    async getPendingCourses() {
        return this.request('/admin/courses/pending');
    }
};

// Export for use
window.api = api;
