
// ============================================
// SEARCH ENGINE
// ============================================

class SearchEngine {
  constructor() {
    this.index = [];
    this.initialized = false;
  }

  async init() {
    try {
      const res = await fetch('data/search-index.json');
      this.index = await res.json();
      this.initialized = true;
      console.log('Search engine loaded with', this.index.length, 'entries');
    } catch (e) {
      console.error('Failed to initialize search:', e);
    }
  }

  search(query, options = {}) {
    if (!this.initialized || !query.trim()) return [];

    const limit = options.limit || 10;

    const results = this.index.filter(item => {
      const text = (item.title + ' ' + item.content + ' ' + (item.tags?.join(' ') || '')).toLowerCase();
      return text.includes(query.toLowerCase());
    });

    const scored = results.map(item => {
      const text = (item.title + ' ' + item.content).toLowerCase();
      const queryLower = query.toLowerCase();
      let score = 0;

      if (item.title.toLowerCase().includes(queryLower)) score += 10;
      if (item.content.toLowerCase().includes(queryLower)) score += 5;
      if (item.tags?.some(tag => tag.toLowerCase().includes(queryLower))) score += 3;

      return { ...item, score };
    });

    return scored
      .sort((a, b) => b.score - a.score)
      .slice(0, limit);
  }

  highlightMatches(text, query) {
    if (!query) return text;
    const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    const regex = new RegExp('(' + escaped + ')', 'gi');
    return text.replace(regex, '<mark style="background: rgba(66, 133, 244, 0.2); color: var(--accent-blue); padding: 0 2px; border-radius: 2px;">$1</mark>');
  }

  renderResults(results, query, containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;

    if (!results.length) {
      container.innerHTML = `
        <div style="padding: 40px; text-align: center; color: var(--text-secondary);">
          <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" style="margin-bottom: 16px; opacity: 0.5;"><circle cx="11" cy="11" r="8"/><line x1="21" y1="21" x2="16.65" y2="16.65"/></svg>
          <p>لا توجد نتائج لـ "${query}"</p>
          <p style="font-size: 0.85rem; margin-top: 8px;">جرب البحث بكلمات مختلفة أو مصطلحات أخرى</p>
        </div>
      `;
      return;
    }

    container.innerHTML = results.map(result => `
      <div class="search-result-item" onclick="window.location.href='${result.url}'">
        <div class="search-result-title">
          <span class="search-result-type ${result.type}">${result.type === 'lesson' ? 'درس' : result.type === 'formula' ? 'صيغة' : 'قسم'}</span>
          ${this.highlightMatches(result.title, query)}
        </div>
        <div class="search-result-preview">${this.highlightMatches(result.content.substring(0, 150), query)}...</div>
        <div style="margin-top: 8px; display: flex; gap: 6px; flex-wrap: wrap;">
          ${(result.tags || []).map(tag => `<span style="font-size: 0.7rem; padding: 2px 8px; background: var(--bg-secondary); border-radius: 4px; color: var(--text-secondary);">${tag}</span>`).join('')}
        </div>
      </div>
    `).join('');
  }
}

const searchEngine = new SearchEngine();
searchEngine.init();
