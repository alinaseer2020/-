// App State
let currentChapter = null;
let currentQuestion = 0;
let userAnswers = [];
let score = 0;
let currentQuestions = [];

// DOM Elements
const homeScreen = document.getElementById('homeScreen');
const quizScreen = document.getElementById('quizScreen');
const resultsScreen = document.getElementById('resultsScreen');
const chaptersGrid = document.querySelector('.chapters-grid');
let chapterButtons = Array.from(document.querySelectorAll('.chapter-btn'));
const backBtn = document.getElementById('backBtn');
const prevBtn = document.getElementById('prevBtn');
const skipBtn = document.getElementById('skipBtn');
const nextBtn = document.getElementById('nextBtn');
const quitBtn = document.getElementById('quitBtn');
const retryBtn = document.getElementById('retryBtn');
const homeBtn = document.getElementById('homeBtn');
const sortSelect = document.getElementById('sortSelect');
const exitMenuBtn = document.getElementById('exitMenuBtn');

let chapterResults = JSON.parse(localStorage.getItem('chapterResults') || '{}');

// Event Listeners
chapterButtons.forEach(btn => {
    btn.addEventListener('click', startChapter);
});

backBtn.addEventListener('click', backToHome);
prevBtn.addEventListener('click', previousQuestion);
skipBtn.addEventListener('click', skipQuestion);
nextBtn.addEventListener('click', nextQuestion);
quitBtn.addEventListener('click', backToHome);
retryBtn.addEventListener('click', retryChapter);
homeBtn.addEventListener('click', backToHome);
sortSelect.addEventListener('change', sortChapters);
exitMenuBtn.addEventListener('click', exitMenu);

renderChapterStats();

// Start Chapter
function startChapter(e) {
    currentChapter = parseInt(e.currentTarget.dataset.chapter);
    currentQuestions = questionsData[currentChapter];
    currentQuestion = 0;
    userAnswers = new Array(currentQuestions.length).fill(null);
    score = 0;
    
    showScreen('quizScreen');
    loadQuestion();
}

// Load Question
function loadQuestion() {
    const question = currentQuestions[currentQuestion];
    const questionText = document.getElementById('questionText');
    const answersContainer = document.getElementById('answersContainer');
    
    // Set question text
    questionText.textContent = `${currentQuestion + 1}. ${question.question}`;
    
    // Clear previous answers
    answersContainer.innerHTML = '';
    
    // Create answer options
    question.options.forEach((option, index) => {
        const label = document.createElement('label');
        label.className = 'answer-option';
        
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = 'answer';
        input.value = index;
        input.checked = userAnswers[currentQuestion] === index;
        
        const text = document.createElement('span');
        text.textContent = option;
        
        label.appendChild(input);
        label.appendChild(text);
        
        label.addEventListener('change', () => {
            userAnswers[currentQuestion] = index;
            updateButtonState();
            updateFeedback();
        });
        
        answersContainer.appendChild(label);
    });
    
    // Update progress
    updateProgress();
    updateButtonState();
    updateFeedback();
}

function updateFeedback() {
    const feedbackContainer = document.getElementById('answerFeedback');
    const question = currentQuestions[currentQuestion];
    const selected = userAnswers[currentQuestion];

    if (selected === null || typeof selected === 'undefined') {
        feedbackContainer.innerHTML = '';
        feedbackContainer.className = 'answer-feedback';
        return;
    }

    const hintText = (typeof hintsData !== 'undefined' && hintsData[currentChapter] && hintsData[currentChapter][currentQuestion]) ? hintsData[currentChapter][currentQuestion] : '';

    if (selected === question.correct) {
        feedbackContainer.innerHTML = '<span class="feedback-text">✓ صح</span>';
        feedbackContainer.className = 'answer-feedback correct';
    } else {
        feedbackContainer.innerHTML = `<span class="feedback-text">✗ خطأ</span><div class="feedback-hint"><strong>تلميح:</strong> ${hintText}</div>`;
        feedbackContainer.className = 'answer-feedback wrong';
    }
}

// Update Progress
function updateProgress() {
    const progressText = document.getElementById('progressText');
    const progressFill = document.getElementById('progressFill');
    
    progressText.textContent = `السؤال ${currentQuestion + 1} من ${currentQuestions.length}`;
    progressFill.style.width = `${((currentQuestion + 1) / currentQuestions.length) * 100}%`;
}

// Update Button State
function updateButtonState() {
    prevBtn.disabled = currentQuestion === 0;
    nextBtn.textContent = currentQuestion === currentQuestions.length - 1 ? 'إنهاء الاختبار' : 'التالي';
}

// Navigation
function nextQuestion() {
    if (currentQuestion < currentQuestions.length - 1) {
        currentQuestion++;
        loadQuestion();
    } else {
        finishQuiz();
    }
}

function previousQuestion() {
    if (currentQuestion > 0) {
        currentQuestion--;
        loadQuestion();
    }
}

function skipQuestion() {
    if (currentQuestion < currentQuestions.length - 1) {
        currentQuestion++;
        loadQuestion();
    } else {
        finishQuiz();
    }
}

function exitMenu() {
    if (window.close) {
        window.close();
    } else {
        alert('يمكنك إغلاق نافذة المتصفح أو إغلاق التبويب لتخرج.');
    }
}

function sortChapters() {
    const sortBy = sortSelect.value;
    chapterButtons.sort((a, b) => {
        const aNum = parseInt(a.dataset.chapter, 10);
        const bNum = parseInt(b.dataset.chapter, 10);
        const aTitle = a.querySelector('.chapter-title').textContent;
        const bTitle = b.querySelector('.chapter-title').textContent;
        const aCount = parseInt(a.querySelector('.question-count').textContent, 10);
        const bCount = parseInt(b.querySelector('.question-count').textContent, 10);

        if (sortBy === 'number') return aNum - bNum;
        if (sortBy === 'questions') return aCount - bCount;
        if (sortBy === 'name') return aTitle.localeCompare(bTitle, 'ar');
        return 0;
    });
    chapterButtons.forEach(btn => chaptersGrid.appendChild(btn));
}

function saveChapterResults() {
    chapterResults[currentChapter] = {
        correct: score,
        wrong: currentQuestions.length - score,
        total: currentQuestions.length,
        timestamp: new Date().toISOString()
    };
    localStorage.setItem('chapterResults', JSON.stringify(chapterResults));
    renderChapterStats();
}

function renderChapterStats() {
    chapterButtons.forEach(button => {
        const chapterNumber = button.dataset.chapter;
        const stats = button.querySelector('.chapter-stats');
        const result = chapterResults[chapterNumber];
        if (result) {
            stats.textContent = `صح: ${result.correct} · خطأ: ${result.wrong}`;
        } else {
            stats.textContent = 'لم يتم الأداء بعد';
        }
    });
}

// Finish Quiz
function finishQuiz() {
    // Calculate score
    score = 0;
    userAnswers.forEach((answer, index) => {
        if (answer === currentQuestions[index].correct) {
            score++;
        }
    });
    
    showResults();
}

// Show Results
function showResults() {
    const percentage = Math.round((score / currentQuestions.length) * 100);
    const wrongCount = currentQuestions.length - score;
    
    document.getElementById('finalScore').textContent = score;
    document.getElementById('totalQuestions').textContent = currentQuestions.length;
    document.getElementById('percentage').textContent = `${percentage}%`;
    document.getElementById('correctCount').textContent = score;
    document.getElementById('wrongCount').textContent = wrongCount;
    
    // Update score color based on performance
    const scoreCircle = document.querySelector('.score-circle');
    if (percentage >= 80) {
        scoreCircle.style.background = 'linear-gradient(135deg, #10b981, #059669)';
    } else if (percentage >= 60) {
        scoreCircle.style.background = 'linear-gradient(135deg, #f59e0b, #d97706)';
    } else {
        scoreCircle.style.background = 'linear-gradient(135deg, #ef4444, #dc2626)';
    }
    
    // Create review items
    const reviewContainer = document.getElementById('reviewContainer');
    reviewContainer.innerHTML = '';
    
    currentQuestions.forEach((question, index) => {
        const isCorrect = userAnswers[index] === question.correct;
        const reviewItem = document.createElement('div');
        reviewItem.className = `review-item ${isCorrect ? 'correct' : 'wrong'}`;
        
        const icon = isCorrect ? '✓' : '✗';
        const status = isCorrect ? 'صح' : 'خاطئ';
        
        const hintText = (typeof hintsData !== 'undefined' && hintsData[currentChapter] && hintsData[currentChapter][index]) ? hintsData[currentChapter][index] : '';

        reviewItem.innerHTML = `
            <div class="review-question">${icon} السؤال ${index + 1}: ${question.question}</div>
            <div class="review-answer">
                <strong>إجابتك:</strong> ${userAnswers[index] !== null ? question.options[userAnswers[index]] : 'لم تجب'}
                <br>
                <strong>الإجابة الصحيحة:</strong> ${question.options[question.correct]}
                <br>
                <span style="color: ${isCorrect ? '#10b981' : '#ef4444'}"><strong>${status}</strong></span>
                <br>
                <strong>تلميح:</strong> ${hintText}
            </div>
        `;
        
        reviewContainer.appendChild(reviewItem);
    });
    
    saveChapterResults();
    showScreen('resultsScreen');
}

// Retry Chapter
function retryChapter() {
    startChapter({ currentTarget: { dataset: { chapter: currentChapter } } });
}

// Back to Home
function backToHome() {
    currentChapter = null;
    currentQuestion = 0;
    userAnswers = [];
    score = 0;
    currentQuestions = [];
    showScreen('homeScreen');
}

// Screen Management
function showScreen(screenName) {
    homeScreen.classList.remove('active');
    quizScreen.classList.remove('active');
    resultsScreen.classList.remove('active');
    
    document.getElementById(screenName).classList.add('active');
}

// Initialize
console.log('Application loaded successfully!');
