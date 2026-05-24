
// ============================================
// LEARNER TRACKING & ANALYTICS
// ============================================

class ProgressTracker {
  constructor() {
    this.data = this.loadData();
    this.achievements = this.defineAchievements();
  }

  loadData() {
    const defaultData = {
      lessonsCompleted: [],
      quizScores: {},
      timeSpent: {},
      xp: 0,
      streak: 0,
      lastVisit: null,
      formulaMastery: {},
      totalTime: 0
    };

    try {
      const stored = localStorage.getItem('sheets-masterclass-data');
      return stored ? { ...defaultData, ...JSON.parse(stored) } : defaultData;
    } catch (e) {
      return defaultData;
    }
  }

  saveData() {
    localStorage.setItem('sheets-masterclass-data', JSON.stringify(this.data));
  }

  defineAchievements() {
    return [
      { id: 'first-lesson', name: 'البداية', icon: '🚀', desc: 'أكمل أول درس', condition: (d) => d.lessonsCompleted.length >= 1 },
      { id: 'five-lessons', name: 'المتعلم النشط', icon: '📚', desc: 'أكمل 5 دروس', condition: (d) => d.lessonsCompleted.length >= 5 },
      { id: 'all-lessons', name: 'المحترف', icon: '🏆', desc: 'أكمل جميع الدروس', condition: (d) => d.lessonsCompleted.length >= 14 },
      { id: 'quiz-master', name: 'سيد الاختبارات', icon: '⭐', desc: 'احصل على 100% في 3 اختبارات', condition: (d) => Object.values(d.quizScores).filter(s => s >= 100).length >= 3 },
      { id: 'streak-7', name: 'المثابر', icon: '🔥', desc: '7 أيام متتالية', condition: (d) => d.streak >= 7 },
      { id: 'formula-expert', name: 'خبير الصيغ', icon: '🔢', desc: 'أتقن 10 صيغ', condition: (d) => Object.keys(d.formulaMastery).length >= 10 },
      { id: 'xp-1000', name: 'الخبير', icon: '💎', desc: '1000 نقطة خبرة', condition: (d) => d.xp >= 1000 },
      { id: 'time-10h', name: 'المكثف', icon: '⏰', desc: '10 ساعات تعلم', condition: (d) => d.totalTime >= 36000 }
    ];
  }

  recordLessonComplete(lessonId, timeSpent) {
    if (!this.data.lessonsCompleted.includes(lessonId)) {
      this.data.lessonsCompleted.push(lessonId);
      this.data.xp += 50;
    }
    this.data.timeSpent[lessonId] = (this.data.timeSpent[lessonId] || 0) + timeSpent;
    this.data.totalTime += timeSpent;
    this.updateStreak();
    this.saveData();
    this.checkAchievements();
  }

  recordQuizScore(lessonId, score, maxScore) {
    const percentage = Math.round((score / maxScore) * 100);
    this.data.quizScores[lessonId] = Math.max(this.data.quizScores[lessonId] || 0, percentage);
    this.data.xp += Math.floor(percentage / 10);
    this.saveData();
    this.checkAchievements();
  }

  recordFormulaMastery(formula) {
    this.data.formulaMastery[formula] = (this.data.formulaMastery[formula] || 0) + 1;
    if (this.data.formulaMastery[formula] >= 5) {
      this.data.xp += 10;
    }
    this.saveData();
    this.checkAchievements();
  }

  updateStreak() {
    const today = new Date().toDateString();
    const lastVisit = this.data.lastVisit;

    if (lastVisit) {
      const lastDate = new Date(lastVisit);
      const todayDate = new Date(today);
      const diffDays = Math.floor((todayDate - lastDate) / (1000 * 60 * 60 * 24));

      if (diffDays === 1) {
        this.data.streak++;
      } else if (diffDays > 1) {
        this.data.streak = 1;
      }
    } else {
      this.data.streak = 1;
    }

    this.data.lastVisit = today;
  }

  checkAchievements() {
    const unlocked = JSON.parse(localStorage.getItem('achievements') || '[]');
    const newAchievements = [];

    this.achievements.forEach(ach => {
      if (!unlocked.includes(ach.id) && ach.condition(this.data)) {
        unlocked.push(ach.id);
        newAchievements.push(ach);
        this.showAchievementNotification(ach);
      }
    });

    localStorage.setItem('achievements', JSON.stringify(unlocked));
    return newAchievements;
  }

  showAchievementNotification(achievement) {
    const notif = document.createElement('div');
    notif.style.cssText = `
      position: fixed;
      top: 80px;
      left: 50%;
      transform: translateX(-50%) translateY(-100px);
      background: linear-gradient(135deg, var(--accent-yellow), #f90);
      color: white;
      padding: 16px 24px;
      border-radius: 16px;
      box-shadow: 0 10px 30px rgba(251, 188, 4, 0.3);
      z-index: 9999;
      display: flex;
      align-items: center;
      gap: 12px;
      font-weight: 600;
      animation: slideDown 0.5s ease forwards, fadeOut 0.5s ease 4s forwards;
    `;
    notif.innerHTML = `
      <span style="font-size: 2rem;">${achievement.icon}</span>
      <div>
        <div style="font-size: 1.1rem;">إنجاز جديد!</div>
        <div style="font-size: 0.85rem; opacity: 0.9;">${achievement.name} - ${achievement.desc}</div>
      </div>
    `;
    document.body.appendChild(notif);

    setTimeout(() => notif.remove(), 5000);
  }

  getProgress() {
    return {
      completed: this.data.lessonsCompleted.length,
      total: 14,
      percentage: Math.round((this.data.lessonsCompleted.length / 14) * 100),
      xp: this.data.xp,
      streak: this.data.streak,
      totalTime: this.formatTime(this.data.totalTime),
      achievements: this.getAchievements()
    };
  }

  getAchievements() {
    const unlocked = JSON.parse(localStorage.getItem('achievements') || '[]');
    return this.achievements.map(ach => ({
      ...ach,
      unlocked: unlocked.includes(ach.id)
    }));
  }

  formatTime(seconds) {
    const hours = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    if (hours > 0) return `${hours}h ${mins}m`;
    return `${mins}m`;
  }

  renderDashboard(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    const progress = this.getProgress();

    container.innerHTML = `
      <div class="progress-section">
        <div class="progress-header">
          <div class="progress-title">تقدمك في التعلم</div>
          <div class="progress-percentage">${progress.percentage}%</div>
        </div>
        <div class="progress-bar">
          <div class="progress-fill" style="width: ${progress.percentage}%"></div>
        </div>
        <div style="display: grid; grid-template-columns: repeat(4, 1fr); gap: 16px; margin-top: 20px;">
          <div style="text-align: center; padding: 16px; background: var(--card-bg); border-radius: var(--radius-md); border: 1px solid var(--card-border);">
            <div style="font-size: 1.5rem; font-weight: 800; color: var(--accent-blue);">${progress.completed}</div>
            <div style="font-size: 0.8rem; color: var(--text-secondary);">دروس مكتملة</div>
          </div>
          <div style="text-align: center; padding: 16px; background: var(--card-bg); border-radius: var(--radius-md); border: 1px solid var(--card-border);">
            <div style="font-size: 1.5rem; font-weight: 800; color: var(--accent-green);">${progress.xp}</div>
            <div style="font-size: 0.8rem; color: var(--text-secondary);">نقاط الخبرة</div>
          </div>
          <div style="text-align: center; padding: 16px; background: var(--card-bg); border-radius: var(--radius-md); border: 1px solid var(--card-border);">
            <div style="font-size: 1.5rem; font-weight: 800; color: var(--accent-yellow);">${progress.streak}</div>
            <div style="font-size: 0.8rem; color: var(--text-secondary);">أيام متتالية</div>
          </div>
          <div style="text-align: center; padding: 16px; background: var(--card-bg); border-radius: var(--radius-md); border: 1px solid var(--card-border);">
            <div style="font-size: 1.5rem; font-weight: 800; color: var(--accent-red);">${progress.totalTime}</div>
            <div style="font-size: 0.8rem; color: var(--text-secondary);">وقت التعلم</div>
          </div>
        </div>
      </div>

      <div style="margin-top: 32px;">
        <h3 style="font-size: 1.2rem; font-weight: 700; margin-bottom: 16px; color: var(--text-primary);">الإنجازات</h3>
        <div class="achievement-grid">
          ${progress.achievements.map(ach => `
            <div class="achievement-item ${ach.unlocked ? '' : 'locked'}">
              <div class="achievement-icon">${ach.icon}</div>
              <div class="achievement-name">${ach.name}</div>
              <div style="font-size: 0.75rem; color: var(--text-secondary);">${ach.desc}</div>
            </div>
          `).join('')}
        </div>
      </div>
    `;
  }
}

// Initialize tracker
const tracker = new ProgressTracker();

// Track time on page
let pageStartTime = Date.now();
window.addEventListener('beforeunload', () => {
  const timeSpent = Math.floor((Date.now() - pageStartTime) / 1000);
  const lessonId = document.body.dataset.lessonId;
  if (lessonId) {
    tracker.recordLessonComplete(lessonId, timeSpent);
  }
});
