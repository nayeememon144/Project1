/**
 * EduVerse - Exam System with Timer and Auto-grading
 */

let examData = null;
let attemptId = null;
let currentQuestion = 0;
let answers = {};
let timerInterval = null;
let timeRemaining = 0;
let startTime = null;

document.addEventListener('DOMContentLoaded', () => {
    const urlParams = new URLSearchParams(window.location.search);
    const examId = urlParams.get('id');
    
    if (!examId) {
        alert('No exam specified');
        window.location.href = '/dashboard';
        return;
    }
    
    loadExam(examId);
});

async function loadExam(examId) {
    try {
        const response = await api.startExam(examId);
        examData = response.data.exam;
        attemptId = response.data.attempt.id;
        startTime = new Date();
        
        // Update UI
        document.getElementById('examTitle').textContent = examData.title;
        document.getElementById('examDescription').textContent = examData.description || '';
        document.getElementById('questionCount').textContent = examData.questions.length;
        document.getElementById('timeLimit').textContent = examData.time_limit_minutes;
        document.getElementById('passingScore').textContent = examData.passing_score;
        
        // Start timer
        timeRemaining = examData.time_limit_minutes * 60;
        startTimer();
        
        // Render questions
        renderQuestions();
        showQuestion(0);
        
    } catch (error) {
        alert(error.message || 'Failed to load exam');
        window.location.href = '/dashboard';
    }
}

function renderQuestions() {
    const container = document.getElementById('questionsContainer');
    const navContainer = document.getElementById('questionNav');
    
    container.innerHTML = examData.questions.map((q, index) => `
        <div id="question-${index}" class="question-card ${index === 0 ? '' : 'hidden'}">
            <div class="flex items-start gap-3 mb-4">
                <span class="bg-indigo-100 dark:bg-indigo-900 text-indigo-600 px-3 py-1 rounded-full text-sm font-semibold">Q${index + 1}</span>
                <span class="text-sm text-gray-500">${q.marks || 1} marks</span>
            </div>
            <p class="question-text">${q.question_text}</p>
            <div class="options-container">
                ${q.options.map(opt => `
                    <label class="option-label" data-question="${index}" data-option="${opt.id}">
                        <input type="radio" name="question-${index}" value="${opt.id}" class="hidden" onchange="selectAnswer(${index}, ${opt.id})">
                        <span class="w-6 h-6 border-2 border-gray-300 rounded-full mr-3 flex items-center justify-center option-radio">
                            <span class="w-3 h-3 bg-indigo-600 rounded-full hidden"></span>
                        </span>
                        <span>${opt.option_text}</span>
                    </label>
                `).join('')}
            </div>
        </div>
    `).join('');
    
    // Question navigation
    navContainer.innerHTML = examData.questions.map((_, index) => `
        <button onclick="showQuestion(${index})" class="w-8 h-8 rounded-full border-2 border-gray-300 text-sm font-medium question-nav-btn" data-index="${index}">${index + 1}</button>
    `).join('');
}

function showQuestion(index) {
    currentQuestion = index;
    
    // Hide all questions
    document.querySelectorAll('.question-card').forEach(q => q.classList.add('hidden'));
    document.getElementById(`question-${index}`).classList.remove('hidden');
    
    // Update navigation
    document.getElementById('prevBtn').disabled = index === 0;
    document.getElementById('nextBtn').textContent = index === examData.questions.length - 1 ? 'Finish' : 'Next';
    document.getElementById('nextBtn').innerHTML = index === examData.questions.length - 1 
        ? 'Review <i class="bi bi-check2-all ml-2"></i>' 
        : 'Next <i class="bi bi-arrow-right ml-2"></i>';
    
    // Update nav buttons
    document.querySelectorAll('.question-nav-btn').forEach(btn => {
        btn.classList.remove('bg-indigo-600', 'text-white', 'border-indigo-600');
        if (parseInt(btn.dataset.index) === index) {
            btn.classList.add('bg-indigo-600', 'text-white', 'border-indigo-600');
        }
        if (answers[btn.dataset.index] !== undefined) {
            btn.classList.add('bg-green-100', 'border-green-500');
        }
    });
    
    // Show submit button on last question
    if (index === examData.questions.length - 1) {
        document.getElementById('submitBtn').classList.remove('hidden');
    }
}

function selectAnswer(questionIndex, optionId) {
    answers[questionIndex] = optionId;
    
    // Update UI
    document.querySelectorAll(`[data-question="${questionIndex}"]`).forEach(label => {
        label.classList.remove('selected');
        label.querySelector('.option-radio span').classList.add('hidden');
    });
    
    const selectedLabel = document.querySelector(`[data-question="${questionIndex}"][data-option="${optionId}"]`);
    selectedLabel.classList.add('selected');
    selectedLabel.querySelector('.option-radio span').classList.remove('hidden');
    
    // Update nav button
    const navBtn = document.querySelector(`.question-nav-btn[data-index="${questionIndex}"]`);
    navBtn.classList.add('bg-green-100', 'border-green-500');
}

function prevQuestion() {
    if (currentQuestion > 0) showQuestion(currentQuestion - 1);
}

function nextQuestion() {
    if (currentQuestion < examData.questions.length - 1) {
        showQuestion(currentQuestion + 1);
    }
}

function startTimer() {
    updateTimerDisplay();
    
    timerInterval = setInterval(() => {
        timeRemaining--;
        updateTimerDisplay();
        
        if (timeRemaining <= 300) { // 5 minutes warning
            document.getElementById('examTimer').classList.add('warning');
        }
        if (timeRemaining <= 60) { // 1 minute danger
            document.getElementById('examTimer').classList.remove('warning');
            document.getElementById('examTimer').classList.add('danger');
        }
        if (timeRemaining <= 0) {
            clearInterval(timerInterval);
            alert('Time is up! Submitting your exam...');
            submitExam();
        }
    }, 1000);
}

function updateTimerDisplay() {
    const minutes = Math.floor(timeRemaining / 60);
    const seconds = timeRemaining % 60;
    document.getElementById('timerDisplay').textContent = 
        `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`;
}

async function submitExam() {
    if (!confirm('Are you sure you want to submit? You cannot change your answers after submission.')) {
        return;
    }
    
    clearInterval(timerInterval);
    
    // Prepare answers
    const formattedAnswers = Object.entries(answers).map(([qIndex, optionId]) => ({
        question_id: examData.questions[qIndex].id,
        selected_option_id: optionId
    }));
    
    try {
        const response = await api.submitExam(examData.id, attemptId, formattedAnswers);
        const result = response.data.result;
        
        // Calculate time taken
        const timeTaken = Math.floor((Date.now() - startTime.getTime()) / 1000);
        const minutes = Math.floor(timeTaken / 60);
        const seconds = timeTaken % 60;
        
        // Show result
        document.getElementById('resultIcon').textContent = result.is_passed ? '🎉' : '📚';
        document.getElementById('resultTitle').textContent = result.is_passed ? 'Congratulations!' : 'Keep Learning!';
        document.getElementById('resultMessage').textContent = result.is_passed 
            ? 'You have passed the exam!' 
            : `You need ${examData.passing_score}% to pass. Keep practicing!`;
        document.getElementById('resultScore').textContent = `${Math.round(result.percentage)}%`;
        document.getElementById('correctCount').textContent = result.score;
        document.getElementById('wrongCount').textContent = result.total_marks - result.score;
        document.getElementById('timeTaken').textContent = `${minutes}:${String(seconds).padStart(2, '0')}`;
        
        document.getElementById('resultModal').classList.remove('hidden');
        
    } catch (error) {
        alert(error.message || 'Failed to submit exam');
    }
}

// Prevent accidental navigation
window.addEventListener('beforeunload', (e) => {
    if (examData && !document.getElementById('resultModal').classList.contains('hidden') === false) {
        e.preventDefault();
        e.returnValue = '';
    }
});
