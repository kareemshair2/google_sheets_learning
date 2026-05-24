
// ============================================
// CERTIFICATE GENERATOR
// ============================================

class CertificateGenerator {
  constructor() {
    this.template = null;
  }

  generate(learnerName, completionData) {
    const date = new Date().toLocaleDateString('ar-SA', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });

    const certificateId = 'GS-' + Date.now().toString(36).toUpperCase();

    return `
      <div class="certificate-container" id="certificate">
        <div class="certificate-badge">
          <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><circle cx="12" cy="8" r="7"/><polyline points="8.21 13.89 7 23 12 20 17 23 15.79 13.88"/></svg>
        </div>
        <div class="certificate-title">شهادة إتمام</div>
        <div class="certificate-subtitle">دورة إتقان Google Sheets المتقدمة</div>
        <div style="font-size: 1rem; color: var(--gray-600); margin-bottom: 8px;">تُمنح هذه الشهادة إلى</div>
        <div class="certificate-recipient">${learnerName || 'المتعلم'}</div>
        <div style="font-size: 0.95rem; color: var(--gray-600); line-height: 1.6; max-width: 500px; margin: 0 auto;">
          لإتمامه بنجاح جميع متطلبات دورة إتقان Google Sheets المتقدمة،<br>
          والتي تشمل ${completionData.completedLessons || 14} درسًا و${completionData.totalHours || '25'} ساعة تعلم.
        </div>
        <div class="certificate-details">
          <div class="certificate-detail">
            <div class="certificate-detail-label">تاريخ الإصدار</div>
            <div class="certificate-detail-value">${date}</div>
          </div>
          <div class="certificate-detail">
            <div class="certificate-detail-label">رقم الشهادة</div>
            <div class="certificate-detail-value">${certificateId}</div>
          </div>
          <div class="certificate-detail">
            <div class="certificate-detail-label">النسبة المئوية</div>
            <div class="certificate-detail-value">${completionData.percentage || 100}%</div>
          </div>
        </div>
        <div style="margin-top: 32px; padding-top: 24px; border-top: 1px solid var(--gray-200); display: flex; justify-content: space-between; align-items: center;">
          <div style="text-align: center;">
            <div style="font-family: cursive; font-size: 1.2rem; color: var(--gray-700);">Google Sheets Masterclass</div>
            <div style="font-size: 0.75rem; color: var(--gray-500); margin-top: 4px;">منصة التعلم التفاعلية</div>
          </div>
          <div style="width: 80px; height: 80px; background: var(--gray-100); border-radius: 8px; display: flex; align-items: center; justify-content: center;">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24" fill="none" stroke="var(--gray-400)" stroke-width="1" stroke-linecap="round" stroke-linejoin="round"><rect x="3" y="3" width="18" height="18" rx="2"/><path d="M8 12h8"/><path d="M12 8v8"/></svg>
          </div>
        </div>
      </div>
      <div style="text-align: center; margin-top: 24px;">
        <button class="btn btn-primary" onclick="certificateGen.printCertificate()">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><polyline points="6 9 6 2 18 2 18 9"/><path d="M6 18H4a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h16a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="6" y="14" width="12" height="8"/></svg>
          طباعة الشهادة
        </button>
        <button class="btn btn-secondary" onclick="certificateGen.downloadPDF()">
          <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4"/><polyline points="7 10 12 15 17 10"/><line x1="12" y1="15" x2="12" y2="3"/></svg>
          تحميل PDF
        </button>
      </div>
    `;
  }

  render(containerId, learnerName, completionData) {
    const container = document.getElementById(containerId);
    if (container) {
      container.innerHTML = this.generate(learnerName, completionData);
    }
  }

  printCertificate() {
    window.print();
  }

  downloadPDF() {
    // Simple PDF generation using window.print to PDF
    const originalTitle = document.title;
    document.title = 'شهادة Google Sheets - ' + (document.getElementById('learnerName')?.value || 'المتعلم');
    window.print();
    document.title = originalTitle;
  }

  verify(certificateId) {
    // Simple verification logic
    return certificateId.startsWith('GS-') && certificateId.length > 5;
  }
}

const certificateGen = new CertificateGenerator();
