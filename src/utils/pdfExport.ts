import jsPDF from 'jspdf';
import html2canvas from 'html2canvas';
import { FBACaseContext, AuditItem, MissingMetricItem, RecommendationStep, RiskVerificationItem } from '../types';

export interface PDFExportData {
  caseContext: FBACaseContext;
  causes: AuditItem[];
  missingMetrics: MissingMetricItem[];
  recommendations: RecommendationStep[];
  risks: RiskVerificationItem[];
}

/**
 * Generates an executive print-ready HTML template for direct printing or PDF export.
 */
export function generatePrintableReportHTML(data: PDFExportData): string {
  const { caseContext, causes, missingMetrics, recommendations, risks } = data;
  const targetAsin = caseContext?.asin?.trim() || 'Not provided';
  const marketplace = caseContext?.marketplace?.trim() || 'USA';
  const category = caseContext?.category?.trim() || 'Not specified';
  const problem = caseContext?.customerProblem?.trim() || 'General Amazon FBA listing diagnostic and performance audit.';
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
  const currentTimestamp = new Date().toLocaleString();

  const causesHTML = causes.length > 0
    ? causes.map((c, i) => {
        const impactColor = c.impactLevel === 'CRITICAL' ? '#dc2626' : c.impactLevel === 'HIGH' ? '#d97706' : '#2563eb';
        const impactBg = c.impactLevel === 'CRITICAL' ? '#fee2e2' : c.impactLevel === 'HIGH' ? '#fef3c7' : '#eff6ff';
        const typeBg = c.type === 'FACT' ? '#dcfce7' : '#f1f5f9';
        const typeColor = c.type === 'FACT' ? '#15803d' : '#475569';
        const typeText = c.type === 'FACT' ? 'VERIFIED FACT' : 'HYPOTHESIS / ASSUMPTION';

        return `
          <div class="finding-card">
            <div class="finding-header">
              <div class="finding-title">
                <span class="finding-num">${i + 1}</span>
                <span class="finding-name">${escapeHTML(c.title)}</span>
              </div>
              <div class="badge-group">
                <span class="badge" style="background:${typeBg};color:${typeColor};border:1px solid ${typeColor}40;">${typeText}</span>
                <span class="badge" style="background:${impactBg};color:${impactColor};border:1px solid ${impactColor}40;">${c.impactLevel} IMPACT</span>
              </div>
            </div>
            <div class="meta-row">
              <span class="category-pill">${escapeHTML(c.category || 'General Operations')}</span>
            </div>
            <div class="finding-body">
              <p class="section-text"><strong>Diagnostic Finding:</strong> ${escapeHTML(c.description)}</p>
              <p class="section-text text-muted"><strong>Underlying Rationale:</strong> ${escapeHTML(c.sourceOrRationale)}</p>
              ${c.actionableStep ? `
                <div class="action-box">
                  <strong>Verification Step:</strong> ${escapeHTML(c.actionableStep)}
                </div>
              ` : ''}
            </div>
          </div>
        `;
      }).join('')
    : '<p class="empty-text">No diagnostic causes recorded for this case.</p>';

  const missingMetricsHTML = missingMetrics.length > 0
    ? `
      <table class="report-table">
        <thead>
          <tr>
            <th style="width: 24%;">Metric / Report Name</th>
            <th style="width: 14%;">Priority</th>
            <th style="width: 24%;">Seller Central Path</th>
            <th style="width: 22%;">Strategic Importance</th>
            <th style="width: 16%;">Status</th>
          </tr>
        </thead>
        <tbody>
          ${missingMetrics.map((m) => {
            const prioColor = m.priority === 'CRITICAL' ? '#dc2626' : m.priority === 'HIGH' ? '#d97706' : '#2563eb';
            const prioBg = m.priority === 'CRITICAL' ? '#fee2e2' : m.priority === 'HIGH' ? '#fef3c7' : '#eff6ff';
            const isProvided = !!(m.userValue && m.userValue.trim());

            return `
              <tr>
                <td><strong>${escapeHTML(m.metricName)}</strong></td>
                <td>
                  <span class="badge" style="background:${prioBg};color:${prioColor};border:1px solid ${prioColor}40;">
                    ${m.priority}
                  </span>
                </td>
                <td><code class="path-code">${escapeHTML(m.sellerCentralLocation || 'Seller Central')}</code></td>
                <td class="text-sm">${escapeHTML(m.whyItMatters)}</td>
                <td>
                  ${isProvided 
                    ? `<span class="badge badge-success">Provided: ${escapeHTML(m.userValue || '')}</span>` 
                    : `<span class="badge badge-muted">Unconfirmed</span>`}
                </td>
              </tr>
            `;
          }).join('')}
        </tbody>
      </table>
    `
    : '<p class="empty-text">No missing information points specified.</p>';

  const recommendationsHTML = recommendations.length > 0
    ? recommendations.map((r, i) => `
        <div class="recommendation-card">
          <div class="rec-header">
            <div>
              <span class="phase-tag">Phase ${i + 1}</span>
              <h3 class="rec-title">${escapeHTML(r.title)}</h3>
            </div>
            <div class="badge-group">
              <span class="badge badge-timeframe">${escapeHTML(r.timeframe)}</span>
              <span class="badge badge-effort">Effort: ${escapeHTML(r.effort)}</span>
              <span class="badge badge-compliance">${escapeHTML(r.complianceLevel)}</span>
            </div>
          </div>
          <p class="rec-summary">${escapeHTML(r.summary)}</p>
          
          ${r.sopSteps && r.sopSteps.length > 0 ? `
            <div class="sop-container">
              <div class="sop-heading">Standard Operating Procedure (SOP):</div>
              <ol class="sop-list">
                ${r.sopSteps.map(s => `<li>${escapeHTML(s)}</li>`).join('')}
              </ol>
            </div>
          ` : ''}

          <div class="impact-callout">
            <strong>Expected Business Impact:</strong> ${escapeHTML(r.expectedImpact)}
          </div>
        </div>
      `).join('')
    : '<p class="empty-text">No practical recommendations generated.</p>';

  const risksHTML = risks.length > 0
    ? risks.map((rk, i) => {
        const isCritical = rk.severity === 'CRITICAL_TOS' || rk.severity === 'HIGH_RISK';
        const severityBg = isCritical ? '#fef2f2' : '#fffbeb';
        const severityBorder = isCritical ? '#f87171' : '#fcd34d';
        const severityColor = isCritical ? '#b91c1c' : '#b45309';

        return `
          <div class="risk-card" style="background:${severityBg};border-left: 4px solid ${severityColor};">
            <div class="risk-header">
              <h4 class="risk-title" style="color:${severityColor}">
                <span class="risk-num">!</span> ${escapeHTML(rk.title)}
              </h4>
              <span class="badge" style="background:${severityColor};color:#ffffff;">${rk.severity}</span>
            </div>
            <div class="policy-tag"><strong>Amazon Policy Reference:</strong> ${escapeHTML(rk.amazonPolicyReference)}</div>
            <p class="risk-danger"><strong>Risk Analysis & Danger:</strong> ${escapeHTML(rk.dangerExplanation)}</p>
            <div class="risk-grid">
              <div class="verify-box">
                <strong>How to Verify:</strong> ${escapeHTML(rk.howToVerify)}
              </div>
              <div class="safe-box">
                <strong>Safe Compliant Alternative:</strong> ${escapeHTML(rk.safeAlternative)}
              </div>
            </div>
          </div>
        `;
      }).join('')
    : '<p class="empty-text">No operational risk items specified.</p>';

  return `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <title>Amazon FBA Audit Report - ASIN ${escapeHTML(targetAsin)}</title>
  <style>
    @page {
      size: A4 portrait;
      margin: 14mm 14mm 14mm 14mm;
    }
    *, *:before, *:after {
      box-sizing: border-box;
      -webkit-print-color-adjust: exact !important;
      print-color-adjust: exact !important;
    }
    body {
      font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, "Helvetica Neue", Arial, sans-serif;
      color: #1e293b;
      background: #ffffff;
      margin: 0;
      padding: 0;
      font-size: 11pt;
      line-height: 1.5;
    }
    .document-container {
      max-width: 100%;
      margin: 0 auto;
    }
    
    /* Cover / Header Section */
    .report-header {
      background: #0f172a;
      color: #ffffff;
      padding: 24px 28px;
      border-radius: 8px;
      margin-bottom: 20px;
      border-bottom: 4px solid #d97706;
    }
    .header-top {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 12px;
    }
    .main-title {
      font-size: 20pt;
      font-weight: 800;
      color: #ffffff;
      letter-spacing: -0.5px;
      margin: 0 0 4px 0;
    }
    .sub-title {
      font-size: 11pt;
      color: #cbd5e1;
      font-weight: 500;
      margin: 0;
    }
    .confidential-tag {
      background: #dc2626;
      color: #ffffff;
      font-size: 8pt;
      font-weight: 700;
      padding: 4px 10px;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.5px;
    }
    
    .meta-grid {
      display: grid;
      grid-template-columns: repeat(4, 1fr);
      gap: 10px;
      margin-top: 16px;
      padding-top: 14px;
      border-top: 1px solid #334155;
    }
    .meta-item {
      font-size: 9pt;
    }
    .meta-label {
      color: #94a3b8;
      text-transform: uppercase;
      font-size: 7.5pt;
      font-weight: 600;
      display: block;
      margin-bottom: 2px;
    }
    .meta-value {
      color: #f8fafc;
      font-weight: 700;
      font-size: 10pt;
    }
    .asin-badge {
      font-family: monospace;
      color: #fbbf24;
      font-size: 11pt;
    }

    /* Executive Summary Callout */
    .executive-card {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      border-left: 5px solid #2563eb;
      border-radius: 8px;
      padding: 16px 20px;
      margin-bottom: 22px;
    }
    .exec-title {
      font-size: 12pt;
      font-weight: 700;
      color: #0f172a;
      margin: 0 0 8px 0;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .problem-quote {
      font-size: 10.5pt;
      font-style: italic;
      color: #334155;
      background: #ffffff;
      border: 1px solid #e2e8f0;
      padding: 10px 14px;
      border-radius: 6px;
      margin: 8px 0 12px 0;
    }
    .summary-metrics {
      display: grid;
      grid-template-columns: repeat(3, 1fr);
      gap: 10px;
      margin-top: 12px;
    }
    .metric-box {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      padding: 8px 12px;
      border-radius: 6px;
      text-align: center;
    }
    .metric-number {
      font-size: 14pt;
      font-weight: 800;
      color: #0f172a;
    }
    .metric-caption {
      font-size: 8pt;
      color: #64748b;
      text-transform: uppercase;
      font-weight: 600;
    }

    /* Pillar Headers */
    .pillar-header {
      background: #f1f5f9;
      border-left: 4px solid #0f172a;
      padding: 8px 14px;
      margin: 24px 0 14px 0;
      border-radius: 0 6px 6px 0;
      page-break-after: avoid;
    }
    .pillar-header h2 {
      margin: 0;
      font-size: 13pt;
      font-weight: 800;
      color: #0f172a;
      text-transform: uppercase;
      letter-spacing: 0.2px;
    }
    .pillar-desc {
      font-size: 8.5pt;
      color: #64748b;
      margin: 2px 0 0 0;
    }

    /* Cards */
    .finding-card, .recommendation-card, .risk-card {
      background: #ffffff;
      border: 1px solid #cbd5e1;
      border-radius: 8px;
      padding: 14px 16px;
      margin-bottom: 12px;
      page-break-inside: avoid;
    }
    .finding-header, .rec-header, .risk-header {
      display: flex;
      justify-content: space-between;
      align-items: flex-start;
      margin-bottom: 8px;
    }
    .finding-title {
      font-size: 11pt;
      font-weight: 700;
      color: #0f172a;
      display: flex;
      align-items: center;
      gap: 8px;
    }
    .finding-num {
      background: #0f172a;
      color: #ffffff;
      width: 20px;
      height: 20px;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      border-radius: 50%;
      font-size: 8pt;
      font-weight: 700;
    }
    .finding-name {
      color: #0f172a;
    }
    .badge-group {
      display: flex;
      gap: 6px;
      flex-wrap: wrap;
    }
    .badge {
      font-size: 7.5pt;
      font-weight: 700;
      padding: 2px 8px;
      border-radius: 4px;
      text-transform: uppercase;
      letter-spacing: 0.3px;
      display: inline-block;
      white-space: nowrap;
    }
    .badge-success { background: #dcfce7; color: #15803d; border: 1px solid #15803d40; }
    .badge-muted { background: #f1f5f9; color: #64748b; border: 1px solid #cbd5e1; }
    .badge-timeframe { background: #e0f2fe; color: #0369a1; border: 1px solid #0284c740; }
    .badge-effort { background: #f8fafc; color: #334155; border: 1px solid #cbd5e1; }
    .badge-compliance { background: #dcfce7; color: #166534; border: 1px solid #16a34a40; }

    .category-pill {
      display: inline-block;
      background: #f1f5f9;
      color: #475569;
      font-size: 8pt;
      font-weight: 600;
      padding: 2px 8px;
      border-radius: 12px;
      margin-bottom: 8px;
    }

    .section-text {
      font-size: 9.5pt;
      margin: 4px 0;
      color: #334155;
    }
    .text-muted { color: #64748b; }
    .action-box {
      background: #eff6ff;
      border-left: 3px solid #3b82f6;
      padding: 6px 10px;
      font-size: 9pt;
      color: #1e40af;
      margin-top: 8px;
      border-radius: 0 4px 4px 0;
    }

    /* Table Styling */
    .report-table {
      width: 100%;
      border-collapse: collapse;
      font-size: 8.5pt;
      margin-bottom: 16px;
      page-break-inside: auto;
    }
    .report-table thead tr {
      background: #0f172a;
      color: #ffffff;
    }
    .report-table th {
      padding: 8px 10px;
      text-align: left;
      font-weight: 700;
      font-size: 8pt;
      text-transform: uppercase;
      letter-spacing: 0.3px;
    }
    .report-table tbody tr {
      border-bottom: 1px solid #e2e8f0;
      page-break-inside: avoid;
    }
    .report-table tbody tr:nth-child(even) {
      background: #f8fafc;
    }
    .report-table td {
      padding: 8px 10px;
      vertical-align: top;
      color: #334155;
    }
    .path-code {
      font-family: monospace;
      font-size: 7.5pt;
      background: #f1f5f9;
      color: #0f172a;
      padding: 2px 5px;
      border-radius: 3px;
      border: 1px solid #e2e8f0;
      display: inline-block;
    }

    /* Recommendation Specifics */
    .phase-tag {
      font-size: 8pt;
      font-weight: 700;
      color: #2563eb;
      text-transform: uppercase;
      display: block;
      margin-bottom: 2px;
    }
    .rec-title {
      font-size: 11pt;
      font-weight: 700;
      color: #0f172a;
      margin: 0;
    }
    .rec-summary {
      font-size: 9.5pt;
      color: #334155;
      margin: 6px 0 10px 0;
    }
    .sop-container {
      background: #f8fafc;
      border: 1px solid #e2e8f0;
      padding: 8px 12px;
      border-radius: 6px;
      margin-bottom: 10px;
    }
    .sop-heading {
      font-size: 8.5pt;
      font-weight: 700;
      color: #0f172a;
      text-transform: uppercase;
      margin-bottom: 4px;
    }
    .sop-list {
      margin: 0;
      padding-left: 18px;
      font-size: 8.5pt;
      color: #334155;
    }
    .sop-list li {
      margin-bottom: 3px;
    }
    .impact-callout {
      background: #ecfdf5;
      border-left: 3px solid #10b981;
      padding: 6px 10px;
      font-size: 9pt;
      color: #065f46;
      border-radius: 0 4px 4px 0;
    }

    /* Risk Specifics */
    .risk-title {
      font-size: 10.5pt;
      font-weight: 700;
      margin: 0;
      display: flex;
      align-items: center;
      gap: 6px;
    }
    .risk-num {
      background: currentColor;
      color: #ffffff !important;
      width: 16px;
      height: 16px;
      border-radius: 50%;
      display: inline-flex;
      align-items: center;
      justify-content: center;
      font-size: 8pt;
      font-weight: 900;
    }
    .policy-tag {
      font-size: 8pt;
      color: #64748b;
      margin: 4px 0 6px 0;
    }
    .risk-danger {
      font-size: 9pt;
      color: #334155;
      margin: 4px 0 8px 0;
    }
    .risk-grid {
      display: grid;
      grid-template-columns: 1fr 1fr;
      gap: 8px;
      margin-top: 8px;
    }
    .verify-box {
      background: #ffffff;
      border: 1px solid #e2e8f0;
      padding: 6px 8px;
      border-radius: 4px;
      font-size: 8.5pt;
      color: #475569;
    }
    .safe-box {
      background: #f0fdf4;
      border: 1px solid #bbf7d0;
      padding: 6px 8px;
      border-radius: 4px;
      font-size: 8.5pt;
      color: #166534;
    }

    /* Summary Directives */
    .summary-directives-box {
      background: #0f172a;
      color: #ffffff;
      padding: 16px 20px;
      border-radius: 8px;
      margin-top: 22px;
      border-left: 5px solid #d97706;
      page-break-inside: avoid;
    }
    .directive-title {
      font-size: 11pt;
      font-weight: 800;
      color: #f8fafc;
      text-transform: uppercase;
      letter-spacing: 0.5px;
      margin: 0 0 10px 0;
    }
    .directive-list {
      margin: 0;
      padding-left: 18px;
      font-size: 9pt;
      color: #e2e8f0;
      line-height: 1.6;
    }
    .directive-list li {
      margin-bottom: 6px;
    }

    /* Footer */
    .report-footer {
      border-top: 1px solid #cbd5e1;
      padding-top: 12px;
      margin-top: 24px;
      display: flex;
      justify-content: space-between;
      font-size: 8pt;
      color: #94a3b8;
    }

    .empty-text {
      font-style: italic;
      color: #94a3b8;
      font-size: 9pt;
      padding: 8px 0;
    }

    @media print {
      body {
        margin: 0;
        padding: 0;
      }
      .no-print {
        display: none !important;
      }
    }
  </style>
</head>
<body>
  <div class="document-container">
    <!-- Header / Title Page Area -->
    <header class="report-header">
      <div class="header-top">
        <div>
          <h1 class="main-title">AMAZON FBA BUSINESS ANALYSIS AUDIT REPORT</h1>
          <p class="sub-title">Strategic Diagnostic, Root-Cause Analysis & Phased Action Plan</p>
        </div>
        <div class="confidential-tag">Confidential Client Deliverable</div>
      </div>

      <div class="meta-grid">
        <div class="meta-item">
          <span class="meta-label">Target ASIN</span>
          <span class="meta-value asin-badge">${escapeHTML(targetAsin)}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Amazon Marketplace</span>
          <span class="meta-value">Amazon ${escapeHTML(marketplace)}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Product Category</span>
          <span class="meta-value">${escapeHTML(category)}</span>
        </div>
        <div class="meta-item">
          <span class="meta-label">Audit Date</span>
          <span class="meta-value">${escapeHTML(currentDate)}</span>
        </div>
      </div>
    </header>

    <!-- Executive Summary Card -->
    <section class="executive-card">
      <h2 class="exec-title">Executive Diagnostic Summary</h2>
      <div class="problem-quote">
        <strong>Problem Statement / Objective:</strong> "${escapeHTML(problem)}"
      </div>
      <div class="summary-metrics">
        <div class="metric-box">
          <div class="metric-number" style="color: #2563eb;">${causes.length}</div>
          <div class="metric-caption">Root Causes Identified</div>
        </div>
        <div class="metric-box">
          <div class="metric-number" style="color: #d97706;">${missingMetrics.length}</div>
          <div class="metric-caption">Required Seller Reports</div>
        </div>
        <div class="metric-box">
          <div class="metric-number" style="color: #16a34a;">${recommendations.length}</div>
          <div class="metric-caption">High-ROI Action Phases</div>
        </div>
      </div>
    </section>

    <!-- Pillar 1 -->
    <section>
      <div class="pillar-header">
        <h2>Pillar 1: Possible Causes (Root-Cause Diagnostics)</h2>
        <p class="pillar-desc">Systematic examination of listing, operational, and traffic conversion drivers</p>
      </div>
      ${causesHTML}
    </section>

    <!-- Pillar 2 -->
    <section>
      <div class="pillar-header">
        <h2>Pillar 2: What Information Is Missing (Seller Central Data Audit)</h2>
        <p class="pillar-desc">Required business reports, unit economics, and CX data points to verify before scaling</p>
      </div>
      ${missingMetricsHTML}
    </section>

    <!-- Pillar 3 -->
    <section>
      <div class="pillar-header">
        <h2>Pillar 3: Practical Recommendations (Phased High-ROI Action Plan)</h2>
        <p class="pillar-desc">Prioritized implementation roadmap for compliant review velocity and conversion optimization</p>
      </div>
      ${recommendationsHTML}
    </section>

    <!-- Pillar 4 -->
    <section>
      <div class="pillar-header">
        <h2>Pillar 4: Risks & Things to Verify (Amazon TOS & Financial Safeguards)</h2>
        <p class="pillar-desc">Critical policy checkpoints under Amazon BSA Section 3 and profit preservation guardrails</p>
      </div>
      ${risksHTML}
    </section>

    <!-- Summary Directives -->
    <section class="summary-directives-box">
      <h3 class="directive-title">Summary Directives & Compliance Mandates</h3>
      <ol class="directive-list">
        <li><strong>Strict Zero-Tolerance Policy:</strong> Never offer incentives, refunds, gift cards, or conditional "review gating" language in package inserts or buyer messages (Amazon Section 3 BSA).</li>
        <li><strong>Social Proof & Vine Program:</strong> If brand-registered and review count is under 30, enroll up to 30 units in Amazon Vine via Advertising > Vine.</li>
        <li><strong>Automated TOS-Compliant Review Requests:</strong> Trigger the native Amazon "Request a Review" API 5–7 days post-delivery via authorized SP-API tools or Seller Central.</li>
        <li><strong>Voice of the Customer (VOC):</strong> Mine competitor 1-star and 2-star reviews to address common product flaws in your listing bullets and A+ Content before scaling PPC.</li>
        <li><strong>Unit Economics Discipline:</strong> Calculate break-even ACoS and target contribution margin before launching aggressive competitor conquesting campaigns.</li>
      </ol>
    </section>

    <!-- Document Footer -->
    <footer class="report-footer">
      <div>Amazon FBA Business Analysis Assistant • Anti-Hallucination & Policy-Safe Strategy</div>
      <div>Confidential Client Report • Generated: ${escapeHTML(currentTimestamp)}</div>
    </footer>
  </div>
</body>
</html>
  `;
}

function escapeHTML(str: string): string {
  if (!str) return '';
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#039;');
}

/**
 * Triggers a direct print/save-as-PDF window formatted strictly for standard A4 paper.
 */
export function printExecutiveReport(data: PDFExportData): void {
  const html = generatePrintableReportHTML(data);
  const printWindow = window.open('', '_blank');
  if (!printWindow) {
    alert('Please allow popups to open the print & PDF export dialog.');
    return;
  }
  printWindow.document.open();
  printWindow.document.write(html);
  printWindow.document.close();
  
  // Wait for styles and DOM to load, then trigger print
  printWindow.onload = () => {
    printWindow.focus();
    setTimeout(() => {
      printWindow.print();
    }, 250);
  };
}

/**
 * Generates and downloads a direct high-resolution vector/canvas A4 PDF file using jsPDF and html2canvas.
 */
export async function downloadDirectPDF(data: PDFExportData, onProgress?: (status: string) => void): Promise<void> {
  onProgress?.('Preparing high-resolution PDF document...');

  // Create temporary offscreen container
  const container = document.createElement('div');
  container.style.position = 'fixed';
  container.style.top = '-99999px';
  container.style.left = '-99999px';
  container.style.width = '794px'; // 210mm at 96 DPI
  container.style.backgroundColor = '#ffffff';
  container.style.zIndex = '-1000';
  container.innerHTML = generatePrintableReportHTML(data);

  document.body.appendChild(container);

  try {
    onProgress?.('Rendering pages...');
    // Target the actual document body inside container
    const docElement = container.querySelector('.document-container') as HTMLElement || container;

    const canvas = await html2canvas(docElement, {
      scale: 2, // High resolution retina 300DPI equivalent
      useCORS: true,
      logging: false,
      backgroundColor: '#ffffff',
      windowWidth: 794,
    });

    onProgress?.('Compiling A4 PDF pages...');

    const pdf = new jsPDF({
      orientation: 'portrait',
      unit: 'mm',
      format: 'a4',
      compress: true,
    });

    const imgData = canvas.toDataURL('image/jpeg', 0.95);
    const pdfWidth = 210; // A4 width in mm
    const pageHeight = 297; // A4 height in mm
    const imgWidth = pdfWidth;
    const imgHeight = (canvas.height * pdfWidth) / canvas.width;

    let heightLeft = imgHeight;
    let position = 0;

    // First page
    pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
    heightLeft -= pageHeight;

    // Subsequent pages if content overflows A4 height
    while (heightLeft > 0) {
      position = position - pageHeight;
      pdf.addPage();
      pdf.addImage(imgData, 'JPEG', 0, position, imgWidth, imgHeight, undefined, 'FAST');
      heightLeft -= pageHeight;
    }

    const safeAsin = data.caseContext?.asin?.trim() || 'FBA-Case';
    pdf.save(`Amazon-FBA-Audit-Report-${safeAsin}.pdf`);
    onProgress?.('Download complete');
  } finally {
    // Cleanup
    document.body.removeChild(container);
  }
}
