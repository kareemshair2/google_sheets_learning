
// ============================================
// GOOGLE SHEETS MASTERCLASS - MAIN APP
// ============================================

class SheetsMasterclassApp {
  constructor() {
    this.theme = localStorage.getItem('theme') || 'light';
    this.progress = JSON.parse(localStorage.getItem('progress') || '{}');
    this.currentLesson = null;
    this.lessons = [];
    this.searchIndex = [];
    this.init();
  }

  async init() {
    this.applyTheme();
    await this.loadData();
    this.setupEventListeners();
    this.renderNavigation();
    this.updateProgressUI();
    this.setupScrollSpy();
  }

  async loadData() {
    try {
      const [lessonsRes, searchRes] = await Promise.all([
        fetch('data/lessons.json'),
        fetch('data/search-index.json')
      ]);
      this.lessons = await lessonsRes.json();
      this.searchIndex = await searchRes.json();
    } catch (e) {
      console.error('Failed to load data:', e);
    }
  }

  setupEventListeners() {
    // Theme toggle
    document.getElementById('themeToggle')?.addEventListener('click', () => this.toggleTheme());

    // Search
    document.getElementById('searchBtn')?.addEventListener('click', () => this.openSearch());
    document.getElementById('searchOverlay')?.addEventListener('click', (e) => {
      if (e.target === e.currentTarget) this.closeSearch();
    });
    document.getElementById('searchInput')?.addEventListener('input', (e) => this.handleSearch(e.target.value));

    // Keyboard shortcuts
    document.addEventListener('keydown', (e) => {
      if (e.ctrlKey && e.key === 'k') {
        e.preventDefault();
        this.openSearch();
      }
      if (e.key === 'Escape') {
        this.closeSearch();
      }
    });

    // Mobile menu
    document.getElementById('mobileMenuBtn')?.addEventListener('click', () => this.toggleMobileMenu());
  }

  applyTheme() {
    document.documentElement.setAttribute('data-theme', this.theme);
    const icon = document.querySelector('#themeToggle svg');
    if (icon) {
      icon.innerHTML = this.theme === 'dark' 
        ? '<circle cx="12" cy="12" r="5"/><path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42"/>'
        : '<path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/>';
    }
  }

  toggleTheme() {
    this.theme = this.theme === 'light' ? 'dark' : 'light';
    localStorage.setItem('theme', this.theme);
    this.applyTheme();
  }

  renderNavigation() {
    const nav = document.getElementById('moduleList');
    if (!nav) return;

    nav.innerHTML = this.lessons.map(lesson => {
      const isActive = this.currentLesson === lesson.id;
      const isCompleted = this.progress[lesson.id]?.completed;
      const statusClass = isCompleted ? 'completed' : isActive ? 'in-progress' : '';
      const statusIcon = isCompleted ? '✓' : '';

      return `
        <div class="module-item">
          <a href="${lesson.file}" class="module-header ${isActive ? 'active' : ''}">
            <div class="module-icon">
              <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
                ${this.getIconPath(lesson.icon)}
              </svg>
            </div>
            <div class="module-info">
              <div class="module-name">${lesson.title}</div>
              <div class="module-meta">
                <span class="difficulty-badge difficulty-${lesson.difficulty}">${lesson.difficulty}</span>
                <span>${lesson.time}</span>
              </div>
            </div>
            <div class="module-status ${statusClass}">${statusIcon}</div>
          </a>
        </div>
      `;
    }).join('');
  }

  getIconPath(iconName) {
    const icons = {
      'layout-dashboard': '<rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/>',
      'palette': '<circle cx="13.5" cy="6.5" r=".5"/><circle cx="17.5" cy="10.5" r=".5"/><circle cx="8.5" cy="7.5" r=".5"/><circle cx="6.5" cy="12.5" r=".5"/><path d="M12 2C6.5 2 2 6.5 2 12s4.5 10 10 10c.926 0 1.648-.746 1.648-1.688 0-.437-.18-.835-.437-1.125-.29-.289-.438-.652-.438-1.125a1.64 1.64 0 0 1 1.668-1.668h1.996c3.051 0 5.555-2.503 5.555-5.554C21.965 6.01 17.461 2 12 2z"/>',
      'paintbrush': '<path d="M18.375 2.625a3.875 3.875 0 0 0-5.48 0l-9.27 9.27a2.25 2.25 0 0 0 0 3.182l2.363 2.363a2.25 2.25 0 0 0 3.182 0l9.27-9.27a3.875 3.875 0 0 0 0-5.48v0z"/><path d="M10.5 12l3 3"/>',
      'shield-check': '<path d="M12 22s8-4 8-10V5l-8-3-8 3v7c0 6 8 10 8 10z"/><path d="M9 12l2 2 4-4"/>',
      'calculator': '<rect x="4" y="2" width="16" height="20" rx="2"/><line x1="8" y1="6" x2="16" y2="6"/><line x1="16" y1="14" x2="16" y2="14"/><line x1="12" y1="14" x2="12" y2="14"/><line x1="8" y1="14" x2="8" y2="14"/><line x1="16" y1="18" x2="16" y2="18"/><line x1="12" y1="18" x2="12" y2="18"/><line x1="8" y1="18" x2="8" y2="18"/>',
      'briefcase': '<rect x="2" y="7" width="20" height="14" rx="2" ry="2"/><path d="M16 21V5a2 2 0 0 0-2-2h-4a2 2 0 0 0-2 2v16"/>',
      'bar-chart-3': '<line x1="12" y1="20" x2="12" y2="10"/><line x1="18" y1="20" x2="18" y2="4"/><line x1="6" y1="20" x2="6" y2="16"/>',
      'type': '<polyline points="4 7 4 4 20 4 20 7"/><line x1="9" y1="20" x2="15" y2="20"/><line x1="12" y1="4" x2="12" y2="20"/>',
      'git-branch': '<line x1="6" y1="3" x2="6" y2="15"/><circle cx="18" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M18 9a9 9 0 0 1-9 9"/>',
      'search': '<circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/>',
      'filter': '<polygon points="22 3 2 3 10 12.46 10 19 14 21 14 12.46 22 3"/>',
      'calendar-clock': '<path d="M16 14v2.2l1.6 1"/><path d="M16 2v4"/><path d="M21 7.5V6a2 2 0 0 0-2-2H5a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h3.5"/><path d="M3 10h18"/><circle cx="16" cy="16" r="6"/>',
      'zap': '<polygon points="13 2 3 14 12 14 11 22 21 10 12 10 13 2"/>',
      'alert-triangle': '<path d="M10.29 3.86L1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0z"/><line x1="12" y1="9" x2="12" y2="13"/><line x1="12" y1="17" x2="12.01" y2="17"/>'
    };
    return icons[iconName] || icons['layout-dashboard'];
  }

  updateProgressUI() {
    const total = this.lessons.length;
    const completed = Object.values(this.progress).filter(p => p.completed).length;
    const percentage = Math.round((completed / total) * 100);

    const progressEl = document.getElementById('progressPercent');
    const progressBar = document.getElementById('progressBar');

    if (progressEl) progressEl.textContent = percentage + '%';
    if (progressBar) progressBar.style.width = percentage + '%';
  }

  markLessonComplete(lessonId) {
    if (!this.progress[lessonId]) {
      this.progress[lessonId] = {};
    }
    this.progress[lessonId].completed = true;
    this.progress[lessonId].completedAt = new Date().toISOString();
    localStorage.setItem('progress', JSON.stringify(this.progress));
    this.updateProgressUI();
    this.renderNavigation();
  }

  openSearch() {
    document.getElementById('searchOverlay')?.classList.add('active');
    document.getElementById('searchInput')?.focus();
  }

  closeSearch() {
    document.getElementById('searchOverlay')?.classList.remove('active');
  }

  handleSearch(query) {
    const resultsContainer = document.getElementById('searchResults');
    if (!query.trim()) {
      resultsContainer.innerHTML = '';
      return;
    }

    const results = this.searchIndex.filter(item => {
      const searchText = (item.title + ' ' + item.content).toLowerCase();
      return searchText.includes(query.toLowerCase());
    }).slice(0, 10);

    resultsContainer.innerHTML = results.map(result => `
      <div class="search-result-item" onclick="window.location.href='${result.url}'">
        <div class="search-result-title">
          <span class="search-result-type ${result.type}">${result.type}</span>
          ${result.title}
        </div>
        <div class="search-result-preview">${result.content.substring(0, 100)}...</div>
      </div>
    `).join('');
  }

  toggleMobileMenu() {
    document.getElementById('sidebarLeft')?.classList.toggle('open');
  }

  setupScrollSpy() {
    const sections = document.querySelectorAll('.section-title');
    const tocLinks = document.querySelectorAll('.toc-link');

    if (!sections.length || !tocLinks.length) return;

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          tocLinks.forEach(link => link.classList.remove('active'));
          const activeLink = document.querySelector(`.toc-link[href="#${entry.target.id}"]`);
          if (activeLink) activeLink.classList.add('active');
        }
      });
    }, { rootMargin: '-20% 0px -80% 0px' });

    sections.forEach(section => observer.observe(section));
  }
}

// Initialize app
const app = new SheetsMasterclassApp();

// Global helpers
function copyFormula(btn) {
  const code = btn.closest('.formula-block').querySelector('code').textContent;
  navigator.clipboard.writeText(code).then(() => {
    const original = btn.innerHTML;
    btn.innerHTML = '<svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="20 6 9 17 4 12"/></svg>';
    setTimeout(() => btn.innerHTML = original, 2000);
  });
}

function toggleQuiz(lessonId) {
  const quizContainer = document.getElementById(`quiz-${lessonId}`);
  if (quizContainer) {
    quizContainer.classList.toggle('hidden');
  }
}

// Export for module usage
if (typeof module !== 'undefined' && module.exports) {
  module.exports = SheetsMasterclassApp;
}
