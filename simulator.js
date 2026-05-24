
// ============================================
// SPREADSHEET SIMULATOR
// ============================================

class SpreadsheetSimulator {
  constructor(containerId, config = {}) {
    this.container = document.getElementById(containerId);
    this.rows = config.rows || 6;
    this.cols = config.cols || 5;
    this.data = {};
    this.selectedCell = null;
    this.formulaBar = null;
    this.init();
  }

  init() {
    if (!this.container) return;
    this.render();
    this.attachEvents();
  }

  render() {
    const colHeaders = ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'].slice(0, this.cols);

    let html = `
      <div class="simulator-container">
        <div class="simulator-header">
          <div class="simulator-title">
            <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="7" height="7"/><rect x="14" y="3" width="7" height="7"/><rect x="14" y="14" width="7" height="7"/><rect x="3" y="14" width="7" height="7"/></svg>
            محاكي Google Sheets
          </div>
          <button class="btn btn-secondary" style="padding: 6px 12px; font-size: 0.8rem;" onclick="simulator.reset()">إعادة تعيين</button>
        </div>
        <div class="simulator-formula-bar">
          <span class="simulator-formula-label">fx</span>
          <input type="text" class="simulator-formula-input" id="formula-bar-${this.container.id}" placeholder="أدخل صيغة...">
        </div>
        <div class="simulator-grid" style="grid-template-columns: 40px repeat(${this.cols}, 1fr);">
    `;

    // Corner cell
    html += '<div class="simulator-cell header"></div>';

    // Column headers
    colHeaders.forEach(col => {
      html += `<div class="simulator-cell header">${col}</div>`;
    });

    // Data rows
    for (let row = 1; row <= this.rows; row++) {
      html += `<div class="simulator-cell header">${row}</div>`;
      for (let col = 0; col < this.cols; col++) {
        const cellId = `${colHeaders[col]}${row}`;
        const value = this.data[cellId] || '';
        html += `
          <div class="simulator-cell" data-cell="${cellId}" onclick="simulator.selectCell('${cellId}')">
            <input type="text" value="${value}" data-cell="${cellId}" 
              onkeydown="simulator.handleKey(event, '${cellId}')"
              onblur="simulator.updateCell('${cellId}', this.value)">
          </div>
        `;
      }
    }

    html += '</div></div>';
    this.container.innerHTML = html;
    this.formulaBar = document.getElementById(`formula-bar-${this.container.id}`);
  }

  selectCell(cellId) {
    // Remove previous selection
    document.querySelectorAll('.simulator-cell').forEach(cell => {
      cell.style.boxShadow = '';
      cell.style.zIndex = '';
    });

    this.selectedCell = cellId;
    const cell = document.querySelector(`[data-cell="${cellId}"]`);
    if (cell) {
      cell.style.boxShadow = '0 0 0 2px var(--accent-blue)';
      cell.style.zIndex = '10';
      const input = cell.querySelector('input');
      if (input) {
        input.focus();
        this.formulaBar.value = this.data[cellId] || '';
      }
    }
  }

  handleKey(event, cellId) {
    if (event.key === 'Enter') {
      event.target.blur();
      this.evaluateFormula(cellId);
    }
  }

  updateCell(cellId, value) {
    this.data[cellId] = value;
    if (value.startsWith('=')) {
      this.evaluateFormula(cellId);
    }
    if (this.selectedCell === cellId && this.formulaBar) {
      this.formulaBar.value = value;
    }
  }

  evaluateFormula(cellId) {
    const formula = this.data[cellId];
    if (!formula || !formula.startsWith('=')) return;

    try {
      let result = this.parseFormula(formula.substring(1));
      const cell = document.querySelector(`[data-cell="${cellId}"] input`);
      if (cell) {
        cell.value = result;
        cell.style.color = 'var(--accent-blue)';
      }
    } catch (e) {
      const cell = document.querySelector(`[data-cell="${cellId}"] input`);
      if (cell) {
        cell.value = '#ERROR!';
        cell.style.color = 'var(--accent-red)';
      }
    }
  }

  parseFormula(formula) {
    // Basic formula parsing
    formula = formula.trim();

    // SUM function
    const sumMatch = formula.match(/SUM\(([^)]+)\)/i);
    if (sumMatch) {
      const range = sumMatch[1];
      return this.sumRange(range);
    }

    // AVERAGE function
    const avgMatch = formula.match(/AVERAGE\(([^)]+)\)/i);
    if (avgMatch) {
      const range = avgMatch[1];
      return this.averageRange(range);
    }

    // COUNT function
    const countMatch = formula.match(/COUNT\(([^)]+)\)/i);
    if (countMatch) {
      const range = countMatch[1];
      return this.countRange(range);
    }

    // MAX function
    const maxMatch = formula.match(/MAX\(([^)]+)\)/i);
    if (maxMatch) {
      const range = maxMatch[1];
      return this.maxRange(range);
    }

    // MIN function
    const minMatch = formula.match(/MIN\(([^)]+)\)/i);
    if (minMatch) {
      const range = minMatch[1];
      return this.minRange(range);
    }

    // IF function
    const ifMatch = formula.match(/IF\(([^,]+),([^,]+),([^)]+)\)/i);
    if (ifMatch) {
      const condition = ifMatch[1].trim();
      const trueVal = ifMatch[2].trim();
      const falseVal = ifMatch[3].trim();
      return this.evaluateIf(condition, trueVal, falseVal);
    }

    // Simple arithmetic
    try {
      // Replace cell references with values
      let evalFormula = formula;
      const cellRefs = formula.match(/[A-Z]\d+/g) || [];
      cellRefs.forEach(ref => {
        const val = parseFloat(this.data[ref]) || 0;
        evalFormula = evalFormula.replace(ref, val);
      });
      return Function('"use strict"; return (' + evalFormula + ')')();
    } catch (e) {
      return '#VALUE!';
    }
  }

  getRangeValues(range) {
    const [start, end] = range.split(':');
    const values = [];

    if (!end) {
      // Single cell or list
      const cells = range.split(',');
      cells.forEach(cell => {
        const val = parseFloat(this.data[cell.trim()]);
        if (!isNaN(val)) values.push(val);
      });
      return values;
    }

    // Range like A1:B3
    const startCol = start.match(/[A-Z]+/)[0];
    const startRow = parseInt(start.match(/\d+/)[0]);
    const endCol = end.match(/[A-Z]+/)[0];
    const endRow = parseInt(end.match(/\d+/)[0]);

    for (let row = startRow; row <= endRow; row++) {
      for (let col = startCol.charCodeAt(0); col <= endCol.charCodeAt(0); col++) {
        const cellId = String.fromCharCode(col) + row;
        const val = parseFloat(this.data[cellId]);
        if (!isNaN(val)) values.push(val);
      }
    }
    return values;
  }

  sumRange(range) {
    const values = this.getRangeValues(range);
    return values.reduce((a, b) => a + b, 0);
  }

  averageRange(range) {
    const values = this.getRangeValues(range);
    return values.length ? (values.reduce((a, b) => a + b, 0) / values.length).toFixed(2) : 0;
  }

  countRange(range) {
    const values = this.getRangeValues(range);
    return values.length;
  }

  maxRange(range) {
    const values = this.getRangeValues(range);
    return values.length ? Math.max(...values) : 0;
  }

  minRange(range) {
    const values = this.getRangeValues(range);
    return values.length ? Math.min(...values) : 0;
  }

  evaluateIf(condition, trueVal, falseVal) {
    // Simple condition evaluation
    const cellRefs = condition.match(/[A-Z]\d+/g) || [];
    let evalCondition = condition;
    cellRefs.forEach(ref => {
      const val = parseFloat(this.data[ref]) || 0;
      evalCondition = evalCondition.replace(ref, val);
    });

    try {
      const result = Function('"use strict"; return (' + evalCondition + ')')();
      return result ? trueVal.replace(/"/g, '') : falseVal.replace(/"/g, '');
    } catch (e) {
      return '#ERROR!';
    }
  }

  reset() {
    this.data = {};
    this.render();
  }

  attachEvents() {
    if (this.formulaBar) {
      this.formulaBar.addEventListener('keydown', (e) => {
        if (e.key === 'Enter' && this.selectedCell) {
          this.updateCell(this.selectedCell, this.formulaBar.value);
          this.evaluateFormula(this.selectedCell);
        }
      });
    }
  }

  // Pre-populate with example data
  loadExample(type) {
    this.reset();
    const examples = {
      budget: {
        'A1': 'الفئة', 'B1': 'الدخل', 'C1': 'المصروفات',
        'A2': 'الراتب', 'B2': '5000', 'C2': '',
        'A3': 'الإيجار', 'B3': '', 'C3': '1500',
        'A4': 'الطعام', 'B4': '', 'C4': '800',
        'A5': 'المواصلات', 'B5': '', 'C5': '300',
        'A6': 'الإجمالي', 'B6': '=SUM(B2:B5)', 'C6': '=SUM(C2:C5)'
      },
      grades: {
        'A1': 'الطالب', 'B1': 'الدرجة 1', 'C1': 'الدرجة 2', 'D1': 'المتوسط',
        'A2': 'أحمد', 'B2': '85', 'C2': '90',
        'A3': 'محمد', 'B3': '78', 'C3': '82',
        'A4': 'سارة', 'B4': '92', 'C4': '88',
        'D2': '=AVERAGE(B2:C2)',
        'D3': '=AVERAGE(B3:C3)',
        'D4': '=AVERAGE(B4:C4)'
      },
      inventory: {
        'A1': 'المنتج', 'B1': 'الكمية', 'C1': 'السعر', 'D1': 'الإجمالي',
        'A2': 'لابتوب', 'B2': '10', 'C2': '3500',
        'A3': 'ماوس', 'B3': '50', 'C3': '150',
        'A4': 'كيبورد', 'B4': '30', 'C4': '300',
        'D2': '=B2*C2', 'D3': '=B3*C3', 'D4': '=B4*C4',
        'D5': '=SUM(D2:D4)'
      }
    };

    const data = examples[type] || examples.budget;
    Object.entries(data).forEach(([cell, value]) => {
      this.data[cell] = value;
    });
    this.render();

    // Evaluate all formulas
    Object.keys(data).forEach(cell => {
      if (this.data[cell].startsWith('=')) {
        this.evaluateFormula(cell);
      }
    });
  }
}

// Global simulator instance
let simulator = null;

function initSimulator(containerId, config) {
  simulator = new SpreadsheetSimulator(containerId, config);
  return simulator;
}
