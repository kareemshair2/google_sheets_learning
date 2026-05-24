
// ============================================
// QUIZ ENGINE - Interactive Assessment System
// ============================================

class QuizEngine {
  constructor(lessonId) {
    this.lessonId = lessonId;
    this.questions = [];
    this.currentIndex = 0;
    this.score = 0;
    this.answers = [];
    this.startTime = null;
    this.container = null;
  }

  async init() {
    await this.loadQuestions();
    this.container = document.getElementById(`quiz-${this.lessonId}`);
    if (!this.container) return;
    this.startTime = Date.now();
    this.render();
  }

  async loadQuestions() {
    try {
      const res = await fetch('../data/quizzes.json');
      const data = await res.json();
      this.questions = data[this.lessonId] || [];
      this.questions = this.questions.map(q => ({
        ...q,
        shuffledOptions: this.shuffleArray([...q.options]),
        correctIndex: q.correct
      }));
    } catch (e) {
      console.error('Failed to load quiz:', e);
    }
  }

  shuffleArray(array) {
    const newArray = [...array];
    for (let i = newArray.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [newArray[i], newArray[j]] = [newArray[j], newArray[i]];
    }
    return newArray;
  }

  render() {
    if (!this.questions.length) {
      this.container.innerHTML = '<div class="quiz-container"><p>لا توجد أسئلة متاحة لهذا الدرس.</p></div>';
      return;
    }
    const currentQ = this.questions[this.currentIndex];
    const progress = ((this.currentIndex + 1) / this.questions.length) * 100;
    this.container.innerHTML = `
      <div class="quiz-container animate-fade-in">
        <div class="quiz-header">
          <div class="quiz-title">
            <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="12" r="10"/><path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3"/><line x1="12" y1="17" x2="12.01" y2="17"/></svg>
            اختبار المعرفة
          </div>
          <div class="quiz-progress">${this.currentIndex + 1} / ${this.questions.length}</div>
        </div>
        <div class="progress-bar" style="margin-bottom: 24px;">
          <div class="progress-fill" style="width: ${progress}%"></div>
        </div>
        <div class="question-card">
          <div class="question-text">${currentQ.question}</div>
          <div class="options-list" id="options-${this.currentIndex}">
            ${currentQ.shuffledOptions.map((opt, idx) => `
              <div class="option-item" onclick="quiz.selectOption(${idx})" data-index="${idx}">
                <div class="option-radio"></div>
                <div class="option-text">${opt}</div>
              </div>
            `).join('')}
          </div>
          <div class="explanation-box" id="explanation-${this.currentIndex}">
            <div class="explanation-title">الشرح</div>
            <div class="explanation-text">${currentQ.explanation}</div>
          </div>
        </div>
        <div class="quiz-actions">
          <button class="btn btn-primary" id="submitBtn" onclick="quiz.submitAnswer()" disabled>تأكيد الإجابة</button>
          <button class="btn btn-secondary hidden" id="nextBtn" onclick="quiz.nextQuestion()">السؤال التالي →</button>
        </div>
        <div style="margin-top: 16px; text-align: center; color: var(--text-secondary); font-size: 0.85rem;">
          النقاط: <strong>${this.score}</strong> | الوقت: <span id="timer">00:00</span>
        </div>
      </div>`;
    this.startTimer();
  }

  startTimer() {
    const timerEl = document.getElementById('timer');
    if (!timerEl) return;
    this.timerInterval = setInterval(() => {
      const elapsed = Math.floor((Date.now() - this.startTime) / 1000);
      const mins = Math.floor(elapsed / 60).toString().padStart(2, '0');
      const secs = (elapsed % 60).toString().padStart(2, '0');
      timerEl.textContent = `${mins}:${secs}`;
    }, 1000);
  }

  selectOption(index) {
    const options = document.querySelectorAll('.option-item');
    options.forEach(opt => opt.classList.remove('selected'));
    options[index].classList.add('selected');
    document.getElementById('submitBtn').disabled = false;
  }

  submitAnswer() {
    const selected = document.querySelector('.option-item.selected');
    if (!selected) return;
    const selectedIndex = parseInt(selected.dataset.index);
    const currentQ = this.questions[this.currentIndex];
    const isCorrect = selectedIndex === currentQ.correctIndex;
    const options = document.querySelectorAll('.option-item');
    options.forEach((opt, idx) => {
      opt.style.pointerEvents = 'none';
      if (idx === currentQ.correctIndex) opt.classList.add('correct');
      else if (idx === selectedIndex && !isCorrect) opt.classList.add('incorrect');
    });
    document.getElementById(`explanation-${this.currentIndex}`).classList.add('visible');
    if (isCorrect) this.score += currentQ.points;
    this.answers.push({ questionId: currentQ.id, correct: isCorrect, selected: selectedIndex });
    document.getElementById('submitBtn').classList.add('hidden');
    const nextBtn = document.getElementById('nextBtn');
    nextBtn.classList.remove('hidden');
    if (this.currentIndex === this.questions.length - 1) {
      nextBtn.textContent = 'عرض النتائج 🏆';
      nextBtn.onclick = () => this.showResults();
    }
    this.saveProgress();
  }

  nextQuestion() {
    this.currentIndex++;
    this.render();
  }

  showResults() {
    clearInterval(this.timerInterval);
    const totalPoints = this.questions.reduce((sum, q) => sum + q.points, 0);
    const percentage = Math.round((this.score / totalPoints) * 100);
    const correctCount = this.answers.filter(a => a.correct).length;
    const timeElapsed = Math.floor((Date.now() - this.startTime) / 1000);
    const mins = Math.floor(timeElapsed / 60);
    const secs = timeElapsed % 60;
    let grade = 'needs-improvement', gradeText = 'يحتاج إلى مراجعة', gradeIcon = '📚';
    if (percentage >= 90) { grade = 'excellent'; gradeText = 'ممتاز!'; gradeIcon = '🏆'; }
    else if (percentage >= 70) { grade = 'good'; gradeText = 'جيد جداً'; gradeIcon = '⭐'; }
    else if (percentage >= 50) { grade = 'pass'; gradeText = 'ناجح'; gradeIcon = '✅'; }
    this.container.innerHTML = `
      <div class="quiz-container animate-fade-in">
        <div style="text-align: center; padding: 40px 20px;">
          <div style="font-size: 4rem; margin-bottom: 16px;">${gradeIcon}</div>
          <h2 style="font-size: 1.8rem; margin-bottom: 8px; color: var(--text-primary);">${gradeText}</h2>
          <p style="color: var(--text-secondary); margin-bottom: 24px;">أكملت الاختبار بنجاح!</p>
          <div style="display: grid; grid-template-columns: repeat(3, 1fr); gap: 16px; margin: 32px 0;">
            <div style="padding: 20px; background: var(--bg-secondary); border-radius: var(--radius-lg); border: 1px solid var(--border-color);">
              <div style="font-size: 2rem; font-weight: 800; color: var(--accent-blue);">${percentage}%</div>
              <div style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 4px;">النسبة المئوية</div>
            </div>
            <div style="padding: 20px; background: var(--bg-secondary); border-radius: var(--radius-lg); border: 1px solid var(--border-color);">
              <div style="font-size: 2rem; font-weight: 800; color: var(--accent-green);">${correctCount}/${this.questions.length}</div>
              <div style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 4px;">الإجابات الصحيحة</div>
            </div>
            <div style="padding: 20px; background: var(--bg-secondary); border-radius: var(--radius-lg); border: 1px solid var(--border-color);">
              <div style="font-size: 2rem; font-weight: 800; color: var(--accent-yellow);">${mins}:${secs.toString().padStart(2,'0')}</div>
              <div style="font-size: 0.85rem; color: var(--text-secondary); margin-top: 4px;">الوقت المستغرق</div>
            </div>
          </div>
          <div style="margin: 24px 0;"><div class="progress-bar"><div class="progress-fill" style="width: ${percentage}%; ${percentage < 50 ? 'background: linear-gradient(90deg, var(--accent-red), var(--accent-yellow))' : ''}"></div></div></div>
          <div class="quiz-actions" style="justify-content: center;">
            <button class="btn btn-primary" onclick="quiz.restart()">إعادة الاختبار ↺</button>
            <button class="btn btn-secondary" onclick="window.location.reload()">العودة للدرس</button>
          </div>
        </div>
      </div>`;
    if (percentage >= 70 && window.app) {
      window.app.markLessonComplete(parseInt(this.lessonId.replace('lesson-', '')));
    }
  }

  restart() {
    this.currentIndex = 0; this.score = 0; this.answers = [];
    this.startTime = Date.now();
    this.questions = this.questions.map(q => ({...q, shuffledOptions: this.shuffleArray([...q.options])}));
    this.render();
  }

  saveProgress() {
    const progress = JSON.parse(localStorage.getItem('quiz-progress') || '{}');
    progress[this.lessonId] = { score: this.score, answers: this.answers, completed: this.currentIndex === this.questions.length - 1, timestamp: new Date().toISOString() };
    localStorage.setItem('quiz-progress', JSON.stringify(progress));
  }
}

document.addEventListener('DOMContentLoaded', () => {
  const quizContainers = document.querySelectorAll('[id^="quiz-lesson-"]');
  quizContainers.forEach(container => {
    const lessonId = container.id.replace('quiz-', '');
    window.quiz = new QuizEngine(lessonId);
    window.quiz.init();
  });
});
