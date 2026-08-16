import React, { useState } from 'react';
import {
  X,
  Copy,
  Check,
  Download,
  FileText,
  Printer,
  Sparkles,
  ShieldCheck,
  AlertTriangle,
  FileSpreadsheet,
  CheckCircle2,
  Layers,
  ArrowRight,
  Loader2,
  ExternalLink,
  Code2
} from 'lucide-react';
import { FBACaseContext, AuditItem, MissingMetricItem, RecommendationStep, RiskVerificationItem } from '../types';
import {
  generateCustomDiagnostic,
  BASELINE_POSSIBLE_CAUSES,
  MISSING_METRICS_LIST,
  PRACTICAL_RECOMMENDATIONS,
  RISKS_AND_VERIFICATION,
} from '../data/fbaCaseData';
import { downloadDirectPDF, printExecutiveReport, PDFExportData } from '../utils/pdfExport';

interface ExportModalProps {
  isOpen: boolean;
  onClose: () => void;
  caseContext: FBACaseContext;
  causes: AuditItem[];
  missingMetrics: MissingMetricItem[];
  recommendations: RecommendationStep[];
  risks: RiskVerificationItem[];
  isPaid?: boolean;
  onUnlock?: () => void;
}

export const ExportModal: React.FC<ExportModalProps> = ({
  isOpen,
  onClose,
  caseContext,
  causes,
  missingMetrics,
  recommendations,
  risks,
  isPaid = true,
  onUnlock,
}) => {
  const [activeView, setActiveView] = useState<'executive' | 'markdown'>('executive');
  const [copied, setCopied] = useState<boolean>(false);
  const [isGeneratingPDF, setIsGeneratingPDF] = useState<boolean>(false);
  const [pdfProgressText, setPdfProgressText] = useState<string>('');

  if (!isOpen) return null;

  // Exact data resolution with fallback to custom diagnostic engine if arrays are unpopulated
  const targetAsin = caseContext?.asin?.trim() ? caseContext.asin.trim() : 'Not provided';
  const marketplace = caseContext?.marketplace?.trim() ? caseContext.marketplace.trim() : 'Not provided';
  const problemStatement = caseContext?.customerProblem?.trim() ? caseContext.customerProblem.trim() : 'Not provided';
  const category = caseContext?.category?.trim() ? caseContext.category.trim() : 'Not provided';
  const currentDate = new Date().toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });

  // Fallback diagnostic only if state arrays are empty and active case has context
  const fallbackDiagnostic =
    caseContext?.customerProblem?.trim() || caseContext?.asin?.trim()
      ? generateCustomDiagnostic(caseContext)
      : null;

  const activeCauses: AuditItem[] =
    causes && causes.length > 0
      ? causes
      : fallbackDiagnostic?.causes && fallbackDiagnostic.causes.length > 0
      ? fallbackDiagnostic.causes
      : [];

  const activeMissingMetrics: MissingMetricItem[] =
    missingMetrics && missingMetrics.length > 0
      ? missingMetrics
      : fallbackDiagnostic?.missingMetrics && fallbackDiagnostic.missingMetrics.length > 0
      ? fallbackDiagnostic.missingMetrics
      : [];

  const activeRecommendations: RecommendationStep[] =
    recommendations && recommendations.length > 0
      ? recommendations
      : fallbackDiagnostic?.recommendations && fallbackDiagnostic.recommendations.length > 0
      ? fallbackDiagnostic.recommendations
      : [];

  const activeRisks: RiskVerificationItem[] =
    risks && risks.length > 0
      ? risks
      : fallbackDiagnostic?.risks && fallbackDiagnostic.risks.length > 0
      ? fallbackDiagnostic.risks
      : [];

  const exportData: PDFExportData = {
    caseContext,
    causes: activeCauses,
    missingMetrics: activeMissingMetrics,
    recommendations: activeRecommendations,
    risks: activeRisks,
  };

  const formattedReport = `# AMAZON FBA BUSINESS ANALYSIS AUDIT REPORT
================================================================================
CASE METADATA & INTAKE CONTEXT
================================================================================
- Target ASIN: ${targetAsin}
- Marketplace: Amazon ${marketplace}
- Category: ${category}
- Customer Problem Statement: "${problemStatement}"
- Audit Timestamp: ${new Date().toLocaleString()}
- Standard: Anti-Hallucination Protocol & Strict Fact vs Assumption Separation
- Regulatory Compliance: Amazon Business Solutions Agreement (Section 3)

================================================================================
PILLAR 1: POSSIBLE CAUSES (Root Cause Diagnostics)
================================================================================
${
  activeCauses && activeCauses.length > 0
    ? activeCauses
        .map(
          (c, i) => `[${i + 1}] ${c.title || 'Root Cause Finding'}
- Classification: [${c.type || 'ASSUMPTION'}]
- Impact Level: ${c.impactLevel || 'MEDIUM'} Impact
- Operational Category: ${c.category || 'General'}
- Diagnostic Finding: ${c.description || 'Not provided'}
- Underlying Rationale: ${c.sourceOrRationale || 'Not provided'}
- Actionable Verification Step: ${c.actionableStep || 'Not provided'}
`
        )
        .join('\n')
    : '[MISSING DATA] Not provided. No diagnostic causes currently generated for this case.'
}

================================================================================
PILLAR 2: WHAT INFORMATION IS MISSING (Required Seller Central Reports)
================================================================================
${
  activeMissingMetrics && activeMissingMetrics.length > 0
    ? activeMissingMetrics
        .map(
          (m, i) => `[${i + 1}] ${m.metricName || 'Seller Metric'}
- Priority Level: [Priority: ${m.priority || 'MEDIUM'}]
- Seller Central Location: ${m.sellerCentralLocation || 'Not provided'}
- Strategic Importance: ${m.whyItMatters || 'Not provided'}
- Current Seller Input Status: ${
            m.userValue && m.userValue.trim()
              ? `[VERIFIED FACT] Provided by Seller: ${m.userValue.trim()}`
              : '[MISSING SELLER DATA] Unconfirmed by Seller'
          }
`
        )
        .join('\n')
    : '[MISSING DATA] Not provided. No missing metric records specified.'
}

================================================================================
PILLAR 3: PRACTICAL RECOMMENDATIONS (Phased High-ROI Action Plan)
================================================================================
${
  activeRecommendations && activeRecommendations.length > 0
    ? activeRecommendations
        .map(
          (r, i) => `[Phase ${i + 1}] ${r.title || 'Action Step'} (${r.timeframe || 'Immediate'})
- Implementation Effort: ${r.effort || 'Moderate'}
- Amazon TOS Compliance Level: ${r.complianceLevel || '100% Policy Compliant'}
- Strategic Overview: ${r.summary || 'Not provided'}
- Standard Operating Procedure (SOP):
${
  r.sopSteps && r.sopSteps.length > 0
    ? r.sopSteps.map((s, si) => `   ${si + 1}. ${s}`).join('\n')
    : '   1. Not provided'
}
- Expected Strategic Impact: ${r.expectedImpact || 'Not provided'}
`
        )
        .join('\n')
    : '[MISSING DATA] Not provided. No practical recommendations generated for this case.'
}

================================================================================
PILLAR 4: RISKS & THINGS TO VERIFY (Amazon TOS & Financial Safeguards)
================================================================================
${
  activeRisks && activeRisks.length > 0
    ? activeRisks
        .map(
          (rk, i) => `[Risk ${i + 1}] ${rk.title || 'Operational Risk'} [Severity: ${rk.severity || 'HIGH_RISK'}]
- Amazon Policy Reference: ${rk.amazonPolicyReference || 'Amazon Customer Product Reviews Policies'}
- Danger / Risk Explanation: ${rk.dangerExplanation || 'Not provided'}
- How to Verify Before Acting: ${rk.howToVerify || 'Not provided'}
- Compliant Safe Alternative: ${rk.safeAlternative || 'Not provided'}
`
        )
        .join('\n')
    : '[MISSING DATA] Not provided. No risk verification entries recorded.'
}

================================================================================
SUMMARY DIRECTIVE & COMPLIANCE MANDATE:
================================================================================
1. Strict Zero-Tolerance Policy: Never offer incentives, refunds, gift cards, or conditional "review gating" language in package inserts or buyer messages (Amazon Section 3 BSA).
2. Social Proof & Vine Program: If brand-registered and review count is under 30, enroll up to 30 units in Amazon Vine via Advertising > Vine.
3. Automated TOS-Compliant Review Requests: Trigger the native Amazon "Request a Review" API 5–7 days post-delivery via authorized SP-API tools or Seller Central.
4. Voice of the Customer (VOC): Mine competitor 1-star and 2-star reviews to address common product flaws in your listing bullets and A+ Content before scaling PPC.
5. Unit Economics Discipline: Calculate break-even ACoS and target contribution margin before launching aggressive competitor conquesting campaigns.
`;

  const handleDownloadPDF = async () => {
    try {
      setIsGeneratingPDF(true);
      await downloadDirectPDF(exportData, (status) => setPdfProgressText(status));
    } catch (err) {
      console.error('PDF export failed:', err);
      // Fallback to print window
      printExecutiveReport(exportData);
    } finally {
      setIsGeneratingPDF(false);
      setPdfProgressText('');
    }
  };

  const handlePrint = () => {
    printExecutiveReport(exportData);
  };

  const handleCopyMarkdown = () => {
    navigator.clipboard.writeText(formattedReport);
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleDownloadMarkdown = () => {
    const safeAsin = caseContext?.asin?.trim() ? caseContext.asin.trim() : 'FBA-Audit';
    const blob = new Blob([formattedReport], { type: 'text/markdown;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `FBA-Audit-Report-${safeAsin}.md`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[92vh] flex flex-col shadow-2xl border border-slate-200 overflow-hidden">
        {/* Modal Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between p-4 sm:p-5 border-b border-slate-200 bg-slate-900 text-white gap-3">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400 shrink-0">
              <FileText className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-bold text-white tracking-tight">
                  Amazon FBA Business Analysis Audit Report
                </h3>
                <span className="hidden sm:inline-block px-2 py-0.5 text-[10px] font-bold bg-amber-500 text-slate-950 rounded uppercase tracking-wider">
                  Client Deliverable
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Target ASIN: <span className="font-mono font-bold text-amber-300">{targetAsin}</span> • Marketplace: <span className="font-semibold text-slate-200">Amazon {marketplace}</span>
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2 self-end sm:self-auto">
            {/* View Switcher Tabs */}
            <div className="flex bg-slate-800 p-1 rounded-lg border border-slate-700">
              <button
                type="button"
                onClick={() => setActiveView('executive')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  activeView === 'executive'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Executive View
              </button>
              <button
                type="button"
                onClick={() => setActiveView('markdown')}
                className={`px-3 py-1 text-xs font-semibold rounded-md transition-all ${
                  activeView === 'markdown'
                    ? 'bg-amber-500 text-slate-950 shadow-xs'
                    : 'text-slate-300 hover:text-white'
                }`}
              >
                Markdown / Raw
              </button>
            </div>

            <button
              onClick={onClose}
              className="p-1.5 text-slate-400 hover:text-white rounded-lg hover:bg-slate-800 transition-colors"
              title="Close modal"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-4 sm:p-6 bg-slate-100/70">
          {activeView === 'executive' ? (
            /* High-Fidelity Executive Preview */
            <div className="bg-white rounded-xl shadow-xs border border-slate-200 overflow-hidden max-w-3xl mx-auto">
              {/* Cover Banner */}
              <div className="bg-slate-900 text-white p-6 sm:p-7 border-b-4 border-amber-500">
                <div className="flex items-start justify-between gap-4 mb-4">
                  <div>
                    <span className="text-[11px] font-bold uppercase tracking-widest text-amber-400 block mb-1">
                      Professional Diagnostic Deliverable
                    </span>
                    <h1 className="text-xl sm:text-2xl font-black tracking-tight text-white">
                      AMAZON FBA BUSINESS ANALYSIS AUDIT REPORT
                    </h1>
                    <p className="text-xs sm:text-sm text-slate-300 mt-1">
                      Strategic Diagnostic, Root-Cause Analysis & Phased Action Plan
                    </p>
                  </div>
                  <span className="shrink-0 px-2.5 py-1 text-[10px] font-bold bg-red-600/90 text-white rounded uppercase tracking-wider">
                    Confidential
                  </span>
                </div>

                {/* Metadata Grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-800 text-xs">
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">Target ASIN</span>
                    <span className="font-mono font-bold text-amber-300 text-sm">{targetAsin}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">Marketplace</span>
                    <span className="font-bold text-slate-100">Amazon {marketplace}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">Category</span>
                    <span className="font-semibold text-slate-200">{category}</span>
                  </div>
                  <div>
                    <span className="block text-[10px] font-semibold text-slate-400 uppercase">Audit Date</span>
                    <span className="font-semibold text-slate-200">{currentDate}</span>
                  </div>
                </div>
              </div>

              <div className="p-5 sm:p-7 space-y-6">
                {/* Executive Summary Card */}
                <div className="bg-slate-50 border border-slate-200 border-l-4 border-l-blue-600 rounded-lg p-4 sm:p-5">
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2 mb-2">
                    <Sparkles className="w-4 h-4 text-blue-600" />
                    Executive Diagnostic Summary
                  </h3>
                  <div className="bg-white border border-slate-200 rounded-md p-3 text-xs text-slate-800 italic mb-4">
                    <span className="font-bold text-slate-900 not-italic">Customer Problem Statement: </span>
                    "{problemStatement}"
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    <div className="bg-white border border-slate-200 rounded-lg p-3 text-center">
                      <div className="text-xl font-extrabold text-blue-600">{activeCauses.length}</div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Identified Root Causes</div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-3 text-center">
                      <div className="text-xl font-extrabold text-amber-600">{activeMissingMetrics.length}</div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Missing Seller Reports</div>
                    </div>
                    <div className="bg-white border border-slate-200 rounded-lg p-3 text-center">
                      <div className="text-xl font-extrabold text-emerald-600">{activeRecommendations.length}</div>
                      <div className="text-[10px] font-bold text-slate-500 uppercase tracking-wider">Action Plan Phases</div>
                    </div>
                  </div>
                </div>

                {/* Pillar 1 */}
                <div className="space-y-3">
                  <div className="border-b border-slate-200 pb-2 flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] flex items-center justify-center font-bold">1</span>
                      Pillar 1: Possible Causes (Root-Cause Diagnostics)
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-500">{activeCauses.length} Findings</span>
                  </div>

                  {activeCauses.length > 0 ? (
                    activeCauses.map((c, i) => (
                      <div key={c.id || i} className="bg-white border border-slate-200 rounded-lg p-4 hover:border-slate-300 transition-colors space-y-2">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <h4 className="text-xs font-bold text-slate-900 flex items-center gap-2">
                            <span className="text-slate-400 font-mono">#{i + 1}</span>
                            {c.title}
                          </h4>
                          <div className="flex items-center gap-1.5">
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                              c.type === 'FACT' ? 'bg-emerald-100 text-emerald-800' : 'bg-slate-100 text-slate-700'
                            }`}>
                              {c.type === 'FACT' ? 'VERIFIED FACT' : 'HYPOTHESIS / ASSUMPTION'}
                            </span>
                            <span className={`px-2 py-0.5 text-[10px] font-bold rounded ${
                              c.impactLevel === 'CRITICAL' ? 'bg-red-100 text-red-800' : c.impactLevel === 'HIGH' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                            }`}>
                              {c.impactLevel} IMPACT
                            </span>
                          </div>
                        </div>

                        <span className="inline-block px-2 py-0.5 text-[10px] font-semibold bg-slate-100 text-slate-600 rounded">
                          {c.category || 'General Operations'}
                        </span>

                        <p className="text-xs text-slate-700 leading-relaxed">
                          <strong>Finding:</strong> {c.description}
                        </p>
                        <p className="text-xs text-slate-500 leading-relaxed">
                          <strong>Underlying Rationale:</strong> {c.sourceOrRationale}
                        </p>

                        {c.actionableStep && (
                          <div className="bg-blue-50/70 border-l-2 border-blue-500 p-2.5 rounded-r text-xs text-blue-900">
                            <strong>Actionable Verification:</strong> {c.actionableStep}
                          </div>
                        )}
                      </div>
                    ))
                  ) : (
                    <p className="text-xs text-slate-400 italic">No diagnostic causes recorded.</p>
                  )}
                </div>

                {/* Pillar 2 */}
                <div className="space-y-3">
                  <div className="border-b border-slate-200 pb-2 flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] flex items-center justify-center font-bold">2</span>
                      Pillar 2: What Information Is Missing (Seller Central Reports)
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-500">{activeMissingMetrics.length} Reports</span>
                  </div>

                  <div className="overflow-x-auto border border-slate-200 rounded-lg">
                    <table className="w-full text-left text-xs border-collapse">
                      <thead>
                        <tr className="bg-slate-900 text-white">
                          <th className="p-2.5 font-bold uppercase text-[10px]">Metric / Report</th>
                          <th className="p-2.5 font-bold uppercase text-[10px]">Priority</th>
                          <th className="p-2.5 font-bold uppercase text-[10px]">Seller Central Path</th>
                          <th className="p-2.5 font-bold uppercase text-[10px]">Diagnostic Value</th>
                          <th className="p-2.5 font-bold uppercase text-[10px]">Status</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-slate-200">
                        {activeMissingMetrics.map((m) => (
                          <tr key={m.id} className="hover:bg-slate-50">
                            <td className="p-2.5 font-semibold text-slate-900">{m.metricName}</td>
                            <td className="p-2.5">
                              <span className={`px-1.5 py-0.5 text-[9px] font-bold rounded ${
                                m.priority === 'CRITICAL' ? 'bg-red-100 text-red-800' : m.priority === 'HIGH' ? 'bg-amber-100 text-amber-800' : 'bg-blue-100 text-blue-800'
                              }`}>
                                {m.priority}
                              </span>
                            </td>
                            <td className="p-2.5">
                              <code className="text-[10px] font-mono bg-slate-100 px-1.5 py-0.5 rounded text-slate-800">
                                {m.sellerCentralLocation}
                              </code>
                            </td>
                            <td className="p-2.5 text-slate-600">{m.whyItMatters}</td>
                            <td className="p-2.5">
                              {m.userValue && m.userValue.trim() ? (
                                <span className="px-1.5 py-0.5 text-[9px] font-semibold bg-emerald-100 text-emerald-800 rounded">
                                  Provided: {m.userValue}
                                </span>
                              ) : (
                                <span className="px-1.5 py-0.5 text-[9px] font-semibold bg-slate-100 text-slate-500 rounded">
                                  Unconfirmed
                                </span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>

                {/* Pillar 3 */}
                <div className="space-y-3">
                  <div className="border-b border-slate-200 pb-2 flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] flex items-center justify-center font-bold">3</span>
                      Pillar 3: Practical Recommendations (Phased Action Plan)
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-500">{activeRecommendations.length} Action Phases</span>
                  </div>

                  {activeRecommendations.map((r, i) => (
                    <div key={r.id || i} className="bg-white border border-slate-200 rounded-lg p-4 space-y-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <span className="text-[10px] font-bold uppercase text-blue-600 tracking-wider">Phase {i + 1}</span>
                          <h4 className="text-xs sm:text-sm font-bold text-slate-900">{r.title}</h4>
                        </div>
                        <div className="flex flex-wrap items-center gap-1.5">
                          <span className="px-2 py-0.5 text-[10px] font-semibold bg-blue-50 text-blue-800 rounded border border-blue-200">
                            {r.timeframe}
                          </span>
                          <span className="px-2 py-0.5 text-[10px] font-semibold bg-slate-100 text-slate-700 rounded">
                            Effort: {r.effort}
                          </span>
                          <span className="px-2 py-0.5 text-[10px] font-semibold bg-emerald-50 text-emerald-800 rounded border border-emerald-200">
                            {r.complianceLevel}
                          </span>
                        </div>
                      </div>

                      <p className="text-xs text-slate-700">{r.summary}</p>

                      {r.sopSteps && r.sopSteps.length > 0 && (
                        <div className="bg-slate-50 border border-slate-200 rounded-md p-3">
                          <span className="text-[10px] font-bold uppercase text-slate-600 block mb-1.5">Standard Operating Procedure (SOP):</span>
                          <ol className="list-decimal list-inside space-y-1 text-xs text-slate-700">
                            {r.sopSteps.map((s, idx) => (
                              <li key={idx} className="leading-relaxed">{s}</li>
                            ))}
                          </ol>
                        </div>
                      )}

                      <div className="bg-emerald-50/70 border-l-2 border-emerald-500 p-2.5 rounded-r text-xs text-emerald-900">
                        <strong>Expected Strategic Impact:</strong> {r.expectedImpact}
                      </div>
                    </div>
                  ))}
                </div>

                {/* Pillar 4 */}
                <div className="space-y-3">
                  <div className="border-b border-slate-200 pb-2 flex items-center justify-between">
                    <h3 className="text-sm font-extrabold text-slate-900 uppercase tracking-wide flex items-center gap-2">
                      <span className="w-5 h-5 rounded-full bg-slate-900 text-white text-[10px] flex items-center justify-center font-bold">4</span>
                      Pillar 4: Risks & Things to Verify (TOS & Financial Safeguards)
                    </h3>
                    <span className="text-[11px] font-semibold text-slate-500">{activeRisks.length} Risk Safeguards</span>
                  </div>

                  {activeRisks.map((rk, i) => (
                    <div key={rk.id || i} className="bg-red-50/30 border border-red-200 border-l-4 border-l-red-600 rounded-lg p-4 space-y-2">
                      <div className="flex items-center justify-between gap-2">
                        <h4 className="text-xs sm:text-sm font-bold text-red-950 flex items-center gap-2">
                          <AlertTriangle className="w-4 h-4 text-red-600" />
                          {rk.title}
                        </h4>
                        <span className="px-2 py-0.5 text-[10px] font-bold bg-red-600 text-white rounded uppercase">
                          {rk.severity}
                        </span>
                      </div>

                      <p className="text-[11px] text-slate-500">
                        <strong>Amazon Policy Reference:</strong> {rk.amazonPolicyReference}
                      </p>

                      <p className="text-xs text-slate-800">
                        <strong>Danger Explanation:</strong> {rk.dangerExplanation}
                      </p>

                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 pt-1 text-xs">
                        <div className="bg-white border border-slate-200 rounded p-2.5 text-slate-700">
                          <strong>How to Verify:</strong> {rk.howToVerify}
                        </div>
                        <div className="bg-emerald-50 border border-emerald-200 rounded p-2.5 text-emerald-900">
                          <strong>Safe Compliant Alternative:</strong> {rk.safeAlternative}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>

                {/* Summary Directives Banner */}
                <div className="bg-slate-900 text-white rounded-xl p-5 border-l-4 border-l-amber-500">
                  <h3 className="text-xs sm:text-sm font-extrabold uppercase tracking-wide text-amber-400 mb-2.5">
                    Summary Directives & Compliance Mandates
                  </h3>
                  <ol className="list-decimal list-inside space-y-2 text-xs text-slate-200 leading-relaxed">
                    <li><strong className="text-white">Strict Zero-Tolerance Policy:</strong> Never offer incentives, refunds, gift cards, or conditional "review gating" language in package inserts or buyer messages (Amazon Section 3 BSA).</li>
                    <li><strong className="text-white">Social Proof & Vine Program:</strong> If brand-registered and review count is under 30, enroll up to 30 units in Amazon Vine via Advertising &gt; Vine.</li>
                    <li><strong className="text-white">Automated TOS-Compliant Review Requests:</strong> Trigger the native Amazon "Request a Review" API 5–7 days post-delivery via authorized SP-API tools or Seller Central.</li>
                    <li><strong className="text-white">Voice of the Customer (VOC):</strong> Mine competitor 1-star and 2-star reviews to address common product flaws in your listing bullets and A+ Content before scaling PPC.</li>
                    <li><strong className="text-white">Unit Economics Discipline:</strong> Calculate break-even ACoS and target contribution margin before launching aggressive competitor conquesting campaigns.</li>
                  </ol>
                </div>
              </div>
            </div>
          ) : (
            /* Markdown Raw View */
            <pre className="text-xs font-mono bg-slate-900 text-slate-200 p-5 rounded-xl border border-slate-800 overflow-x-auto whitespace-pre-wrap leading-relaxed max-w-3xl mx-auto shadow-inner">
              {formattedReport}
            </pre>
          )}
        </div>

        {/* Modal Action Bar / Footer */}
        <div className="p-4 sm:p-5 border-t border-slate-200 bg-white flex flex-wrap items-center justify-between gap-3 shadow-md">
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 hidden sm:inline">
              A4 consulting format • 100% Policy Compliant
            </span>
            {pdfProgressText && (
              <span className="text-xs font-medium text-amber-700 bg-amber-50 px-2 py-1 rounded border border-amber-200 flex items-center gap-1.5 animate-pulse">
                <Loader2 className="w-3 h-3 animate-spin" />
                {pdfProgressText}
              </span>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2 w-full sm:w-auto justify-end">
            <button
              onClick={handlePrint}
              className="px-3 py-2 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
              title="Print directly or save as vector PDF using system dialog"
            >
              <Printer className="w-3.5 h-3.5" />
              Print / Save PDF (A4)
            </button>
            <button
              onClick={handleDownloadMarkdown}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
              title="Download raw Markdown report file"
            >
              <Download className="w-3.5 h-3.5" />
              Download .md
            </button>
            <button
              onClick={handleCopyMarkdown}
              className="px-3 py-2 text-xs font-medium text-slate-700 bg-white hover:bg-slate-100 border border-slate-200 rounded-lg transition-colors flex items-center gap-1.5"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied!' : 'Copy Text'}
            </button>

            {/* Primary Action Button */}
            <button
              onClick={handleDownloadPDF}
              disabled={isGeneratingPDF}
              className="px-4 py-2 text-xs font-bold text-slate-950 bg-amber-400 hover:bg-amber-300 active:bg-amber-500 rounded-lg shadow-sm hover:shadow transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              title="Download professional consulting PDF"
            >
              {isGeneratingPDF ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin text-slate-950" />
                  Generating PDF...
                </>
              ) : (
                <>
                  <Download className="w-4 h-4 text-slate-950" />
                  Download Professional Audit Report (PDF)
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
