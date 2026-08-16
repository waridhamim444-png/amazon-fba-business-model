import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { CaseOverviewCard } from './components/CaseOverviewCard';
import { PillarAuditView } from './components/PillarAuditView';
import { FactAssumptionInspector } from './components/FactAssumptionInspector';
import { ReviewVelocitySimulator } from './components/ReviewVelocitySimulator';
import { ComplianceChecker } from './components/ComplianceChecker';
import { AIAdvisorChat } from './components/AIAdvisorChat';
import { AutomatedDataEntry } from './components/AutomatedDataEntry';
import { ExportModal } from './components/ExportModal';
import { AuthModal } from './components/AuthModal';
import { PaymentModal } from './components/PaymentModal';
import { ClientDashboard } from './components/ClientDashboard';
import { FreeAuditSummaryView } from './components/FreeAuditSummaryView';
import {
  INITIAL_CASE,
  EMPTY_CASE,
  BASELINE_POSSIBLE_CAUSES,
  MISSING_METRICS_LIST,
  PRACTICAL_RECOMMENDATIONS,
  RISKS_AND_VERIFICATION,
  CASE_PRESETS,
  CasePreset,
  generateCustomDiagnostic,
} from './data/fbaCaseData';
import {
  FBACaseContext,
  MissingMetricItem,
  AuditItem,
  RecommendationStep,
  RiskVerificationItem,
  User,
  AuditRecord,
} from './types';
import {
  apiGetMe,
  apiGetAudits,
  apiCreateAudit,
  apiGetAuditById,
  clearStoredAuth,
  getStoredUser,
} from './utils/api';
import { CheckCircle2, AlertCircle, X, Sparkles, Lock, ArrowRight, ShieldCheck } from 'lucide-react';

export default function App() {
  // Auth state
  const [currentUser, setCurrentUser] = useState<User | null>(getStoredUser());
  const [isAuthOpen, setIsAuthOpen] = useState<boolean>(false);
  const [authMode, setAuthMode] = useState<'login' | 'signup'>('login');

  // Audits state for logged-in user
  const [userAudits, setUserAudits] = useState<AuditRecord[]>([]);
  const [activeAudit, setActiveAudit] = useState<AuditRecord | null>(null);

  // Active case context
  const [caseContext, setCaseContext] = useState<FBACaseContext>(EMPTY_CASE);
  const [possibleCauses, setPossibleCauses] = useState<AuditItem[]>([]);
  const [missingMetrics, setMissingMetrics] = useState<MissingMetricItem[]>(MISSING_METRICS_LIST);
  const [recommendations, setRecommendations] = useState<RecommendationStep[]>([]);
  const [risks, setRisks] = useState<RiskVerificationItem[]>([]);

  const [hasActiveAnalysis, setHasActiveAnalysis] = useState<boolean>(false);
  const [isAnalyzing, setIsAnalyzing] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<string>('dashboard');
  const [dashboardSubTab, setDashboardSubTab] = useState<'new-audit' | 'my-audits' | 'free-summaries' | 'paid-reports' | 'profile'>('new-audit');

  // Modals
  const [isExportOpen, setIsExportOpen] = useState<boolean>(false);
  const [isPaymentOpen, setIsPaymentOpen] = useState<boolean>(false);
  const [auditToPay, setAuditToPay] = useState<AuditRecord | null>(null);

  const [advisorInitialPrompt, setAdvisorInitialPrompt] = useState<string>('');
  const [toast, setToast] = useState<{ type: 'success' | 'info' | 'error'; message: string } | null>(null);

  const showToast = (message: string, type: 'success' | 'info' | 'error' = 'info') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4500);
  };

  // Check auth session on load
  useEffect(() => {
    async function loadUserSession() {
      try {
        const user = await apiGetMe();
        if (user) {
          setCurrentUser(user);
          loadAudits();
        }
      } catch (err) {
        console.error('Session load error:', err);
      }
    }
    loadUserSession();
  }, []);

  // Fetch audits for user
  const loadAudits = async () => {
    try {
      const audits = await apiGetAudits();
      setUserAudits(audits);
    } catch (err) {
      console.error('Failed to load user audits:', err);
    }
  };

  const handleUpdateMissingMetric = (id: string, value: string) => {
    setMissingMetrics((prev) =>
      prev.map((m) => (m.id === id ? { ...m, userValue: value } : m))
    );
  };

  // Reset Case Handler: Clears current ASIN, user problem, analysis results, and restores the app to a fresh case
  const handleResetCase = () => {
    setCaseContext(EMPTY_CASE);
    setPossibleCauses([]);
    setMissingMetrics(MISSING_METRICS_LIST.map((m) => ({ ...m, userValue: undefined })));
    setRecommendations([]);
    setRisks([]);
    setHasActiveAnalysis(false);
    setActiveAudit(null);
    setAdvisorInitialPrompt('');
    setActiveTab('dashboard');
    setDashboardSubTab('new-audit');
    showToast('New case ready. ASIN and problem statement have been completely cleared.', 'info');
  };

  // Run Analysis on any Custom Case
  const handleRunAnalysis = async (newContext: FBACaseContext) => {
    setIsAnalyzing(true);
    setCaseContext(newContext);

    try {
      let createdAudit: AuditRecord | null = null;

      // If user is logged in, persist audit to server database
      if (currentUser) {
        try {
          createdAudit = await apiCreateAudit(newContext);
          await loadAudits();
        } catch (apiErr) {
          console.warn('API audit save fallback:', apiErr);
        }
      }

      // Generate structured diagnostic locally for fast UI update
      const diagnostic = generateCustomDiagnostic(newContext);

      if (!createdAudit) {
        // Local temporary audit record
        const freeSummary = {
          highLevelCauses: diagnostic.causes.slice(0, 3).map((c) => c.title),
          keyMissingReports: diagnostic.missingMetrics.slice(0, 3).map((m) => m.metricName),
          highLevelRecommendations: diagnostic.recommendations.slice(0, 2).map((r) => r.title),
          majorRisks: diagnostic.risks.slice(0, 2).map((rk) => rk.title),
          overallStatus: 'Needs Attention' as const,
          completionScore: 68,
          executiveTakeaway: `Initial diagnostic for ASIN ${newContext.asin || 'Listing'} indicates ${diagnostic.causes.length} primary operational/conversion bottlenecks. Unlock Full Audit for detailed SOP steps.`,
        };

        createdAudit = {
          id: 'aud_local_' + Math.random().toString(36).substring(2, 7),
          userId: currentUser?.id || 'guest',
          asin: newContext.asin,
          marketplace: newContext.marketplace,
          category: newContext.category || 'General',
          customerProblem: newContext.customerProblem,
          createdAt: new Date().toISOString(),
          updatedAt: new Date().toISOString(),
          status: 'completed',
          isPaid: false,
          priceBDT: 299,
          freeSummary,
        };
      }

      setActiveAudit(createdAudit);
      setPossibleCauses(diagnostic.causes);
      setMissingMetrics(diagnostic.missingMetrics);
      setRecommendations(diagnostic.recommendations);
      setRisks(diagnostic.risks);
      setHasActiveAnalysis(true);

      // Navigate to Free Summary
      setActiveTab('free-summary');
      showToast(`FREE AUDIT SUMMARY generated for ASIN ${newContext.asin || 'Listing'}.`, 'success');
    } catch (err: any) {
      showToast('Diagnostic completed with fallback heuristics.', 'info');
    } finally {
      setIsAnalyzing(false);
    }
  };

  // Load a preset case
  const handleLoadPreset = (preset: CasePreset) => {
    const newContext: FBACaseContext = {
      asin: preset.asin,
      marketplace: preset.marketplace,
      customerProblem: preset.problem,
      category: preset.category,
    };

    setCaseContext(newContext);

    if (preset.id === 'benchmark-review-gap') {
      setPossibleCauses(BASELINE_POSSIBLE_CAUSES);
      setMissingMetrics(MISSING_METRICS_LIST);
      setRecommendations(PRACTICAL_RECOMMENDATIONS);
      setRisks(RISKS_AND_VERIFICATION);
    } else {
      const diagnostic = generateCustomDiagnostic(newContext);
      setPossibleCauses(diagnostic.causes);
      setMissingMetrics(diagnostic.missingMetrics);
      setRecommendations(diagnostic.recommendations);
      setRisks(diagnostic.risks);
    }

    setHasActiveAnalysis(true);
    setActiveTab('audit');
    showToast(`Loaded preset case: "${preset.name}".`, 'success');
  };

  const handleSelectAuditFromHistory = async (audit: AuditRecord, viewMode: 'free' | 'full') => {
    try {
      let fullRecord = audit;
      if (audit.isPaid && currentUser) {
        try {
          const remote = await apiGetAuditById(audit.id);
          if (remote) fullRecord = remote;
        } catch (err) {
          console.warn('Could not refresh audit from server:', err);
        }
      }

      setActiveAudit(fullRecord);
      setCaseContext({
        asin: fullRecord.asin,
        marketplace: fullRecord.marketplace,
        category: fullRecord.category,
        customerProblem: fullRecord.customerProblem,
      });

      const diagnostic = generateCustomDiagnostic({
        asin: fullRecord.asin,
        marketplace: fullRecord.marketplace,
        category: fullRecord.category,
        customerProblem: fullRecord.customerProblem,
      });

      setPossibleCauses(fullRecord.fullAudit?.causes || diagnostic.causes);
      setMissingMetrics(fullRecord.fullAudit?.missingMetrics || diagnostic.missingMetrics);
      setRecommendations(fullRecord.fullAudit?.recommendations || diagnostic.recommendations);
      setRisks(fullRecord.fullAudit?.risks || diagnostic.risks);
      setHasActiveAnalysis(true);

      if (viewMode === 'full' && fullRecord.isPaid) {
        setActiveTab('audit');
      } else {
        setActiveTab('free-summary');
      }
    } catch (err) {
      console.error('Error selecting audit:', err);
    }
  };

  const handleTriggerUnlock = (audit?: AuditRecord) => {
    if (!currentUser) {
      setAuthMode('signup');
      setIsAuthOpen(true);
      showToast('Please sign in or create an account to unlock and save your full audit.', 'info');
      return;
    }

    const target = audit || activeAudit;
    if (target) {
      setAuditToPay(target);
      setIsPaymentOpen(true);
    }
  };

  const handlePaymentSuccess = (updatedAudit: AuditRecord) => {
    setActiveAudit(updatedAudit);
    loadAudits();
    showToast(`299৳ payment verified! FULL AUDIT REPORT unlocked for ASIN ${updatedAudit.asin || 'Listing'}.`, 'success');
    setActiveTab('audit');
  };

  const handleLogout = () => {
    clearStoredAuth();
    setCurrentUser(null);
    setUserAudits([]);
    setActiveAudit(null);
    setCaseContext(EMPTY_CASE);
    setPossibleCauses([]);
    setRecommendations([]);
    setRisks([]);
    setHasActiveAnalysis(false);
    setActiveTab('dashboard');
    showToast('You have been signed out.', 'info');
  };

  const handleOpenAdvisorWithPrompt = (promptText: string) => {
    setAdvisorInitialPrompt(promptText);
    setActiveTab('ai-advisor');
  };

  const missingDataCount = missingMetrics.filter((m) => !m.userValue).length;
  const isCurrentAuditPaid = Boolean(activeAudit?.isPaid);

  return (
    <div className="min-h-screen bg-[#FAF7F2] text-[#1C1510] flex flex-col font-sans selection:bg-[#E6CA65]/30 selection:text-[#1C1510] relative">
      {/* Toast Notification Banner */}
      {toast && (
        <div className="fixed bottom-5 right-5 z-50 max-w-md bg-[#1C1510] text-[#FAF7F2] px-5 py-3.5 rounded-2xl shadow-2xl border border-[#C59A3F]/50 flex items-center justify-between gap-3 animate-in fade-in slide-in-from-bottom-2 duration-200">
          <div className="flex items-center gap-2.5 text-xs font-medium">
            {toast.type === 'success' ? (
              <CheckCircle2 className="w-4 h-4 text-[#E6CA65] shrink-0" />
            ) : toast.type === 'error' ? (
              <AlertCircle className="w-4 h-4 text-[#F87171] shrink-0" />
            ) : (
              <Sparkles className="w-4 h-4 text-[#D4AF37] shrink-0" />
            )}
            <span className="text-[#FAF7F2]">{toast.message}</span>
          </div>
          <button
            onClick={() => setToast(null)}
            className="text-[#D5C6AA] hover:text-white p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* App Header with Auth & Navigation */}
      <Header
        asin={caseContext.asin}
        marketplace={caseContext.marketplace}
        user={currentUser}
        isPaidAudit={isCurrentAuditPaid}
        onOpenAuth={() => {
          setAuthMode('login');
          setIsAuthOpen(true);
        }}
        onLogout={handleLogout}
        onOpenDashboard={() => setActiveTab('dashboard')}
        onExportClick={() => setIsExportOpen(true)}
        onResetCase={handleResetCase}
        activeTab={activeTab}
        setActiveTab={setActiveTab}
      />

      {/* Main Container */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8">
        {/* VIEW: CLIENT DASHBOARD */}
        {activeTab === 'dashboard' && (
          currentUser ? (
            <ClientDashboard
              user={currentUser}
              audits={userAudits}
              activeDashboardTab={dashboardSubTab}
              setActiveDashboardTab={setDashboardSubTab}
              onSelectAudit={handleSelectAuditFromHistory}
              onUnlockAudit={(audit) => handleTriggerUnlock(audit)}
              onStartNewAudit={handleRunAnalysis}
              onExportPDF={(audit) => {
                handleSelectAuditFromHistory(audit, 'full');
                setIsExportOpen(true);
              }}
              onLogout={handleLogout}
              isSubmittingAudit={isAnalyzing}
            />
          ) : (
            <div className="space-y-6">
              {/* Guest Welcome & Sign In Callout */}
              <div className="bg-[#1C1510] rounded-3xl p-7 sm:p-9 text-[#FAF7F2] border border-[#382B1E] shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-6 relative overflow-hidden">
                <div className="absolute top-0 right-0 w-96 h-96 bg-[#C59A3F]/5 rounded-full blur-3xl pointer-events-none" />
                <div className="relative z-10">
                  <div className="flex items-center gap-2 mb-2">
                    <span className="bg-gradient-to-r from-[#D4AF37] to-[#B3872F] text-[#140E09] text-[10px] font-black uppercase tracking-wider px-3 py-1 rounded-full inline-block shadow-xs border border-[#E6CA65]/30">
                      Amazon FBA Client Platform
                    </span>
                    <span className="text-xs text-[#D5C6AA] font-mono flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5 text-[#E6CA65]" />
                      Strict Anti-Hallucination
                    </span>
                  </div>
                  <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#FAF7F2] font-serif">
                    Sign In to Access Your FBA Audit Workspace
                  </h2>
                  <p className="text-xs sm:text-sm text-[#D5C6AA] mt-1.5 max-w-2xl leading-relaxed">
                    Create private Amazon ASIN audits, view Free Summaries, unlock certified Full Audit Reports for 299৳, and export high-fidelity consulting PDFs.
                  </p>
                </div>
                <div className="flex items-center gap-3 w-full md:w-auto relative z-10">
                  <button
                    id="btn-guest-login"
                    type="button"
                    onClick={() => {
                      setAuthMode('login');
                      setIsAuthOpen(true);
                    }}
                    className="flex-1 md:flex-initial px-5 py-2.5 bg-[#FAF7F2] hover:bg-white text-[#1C1510] text-xs font-bold rounded-xl shadow-md transition cursor-pointer border border-[#E0D4BD]"
                  >
                    Client Sign In
                  </button>
                  <button
                    id="btn-guest-signup"
                    type="button"
                    onClick={() => {
                      setAuthMode('signup');
                      setIsAuthOpen(true);
                    }}
                    className="flex-1 md:flex-initial px-5 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] hover:to-[#C59A3F] text-[#140E09] text-xs font-black rounded-xl shadow-md transition cursor-pointer border border-[#E6CA65]/30"
                  >
                    Create Account
                  </button>
                </div>
              </div>

              {/* Guest Quick Case Intake Form */}
              <CaseOverviewCard
                caseContext={caseContext}
                hasActiveAnalysis={hasActiveAnalysis}
                isAnalyzing={isAnalyzing}
                onOpenAdvisor={() => {
                  setAdvisorInitialPrompt(
                    `Can you guide me on diagnosing ASIN ${caseContext.asin || 'my listing'} against my competitor review gap?`
                  );
                  setActiveTab('ai-advisor');
                }}
                onFillMissingData={() => {
                  setActiveTab('audit');
                  const el = document.getElementById('pillar-missing');
                  el?.scrollIntoView({ behavior: 'smooth' });
                }}
                onResetCase={handleResetCase}
                onRunAnalysis={handleRunAnalysis}
                onLoadPreset={handleLoadPreset}
                missingDataCount={missingDataCount}
                onOpenAutomatedDataEntry={() => setActiveTab('automated-data-entry')}
              />
            </div>
          )
        )}

        {/* VIEW: FREE AUDIT SUMMARY */}
        {activeTab === 'free-summary' && (
          activeAudit ? (
            <FreeAuditSummaryView
              audit={activeAudit}
              caseContext={caseContext}
              onUnlockFullReport={() => handleTriggerUnlock(activeAudit)}
              onNewAudit={handleResetCase}
            />
          ) : (
            <div className="text-center py-14 bg-white rounded-3xl border border-[#E0D4BD] p-8 space-y-4 shadow-sm">
              <div className="w-12 h-12 rounded-2xl bg-[#FAF4EB] border border-[#DFCBB0] flex items-center justify-center mx-auto text-[#8C6221]">
                <Sparkles className="w-6 h-6" />
              </div>
              <h3 className="text-base font-bold text-[#1C1510]">No Active Audit Selected</h3>
              <p className="text-xs text-[#6B5A4B] max-w-md mx-auto leading-relaxed">
                Please enter a target ASIN and problem statement to generate a fresh Free Summary.
              </p>
              <button
                type="button"
                onClick={() => {
                  setActiveTab('dashboard');
                  setDashboardSubTab('new-audit');
                }}
                className="px-5 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] text-[#140E09] text-xs font-black rounded-xl cursor-pointer shadow-xs border border-[#E6CA65]/30"
              >
                Start New Audit
              </button>
            </div>
          )
        )}

        {/* VIEW: FULL 4-PILLAR AUDIT REPORT (299৳) */}
        {activeTab === 'audit' && (
          <div className="space-y-6">
            {/* If the current audit is unpaid, display prominent unlock header */}
            {!isCurrentAuditPaid && (
              <div className="bg-[#FAF4EB] border-2 border-[#C59A3F]/50 rounded-2xl p-5 sm:p-6 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 shadow-xs">
                <div className="flex items-center gap-3.5">
                  <div className="p-3 bg-[#241A13] text-[#E6CA65] border border-[#C59A3F]/40 rounded-xl shrink-0">
                    <Lock className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-black text-[#1C1510]">
                      FULL AUDIT REPORT — 299৳ (Payment Required for Complete Unlock)
                    </h3>
                    <p className="text-xs text-[#6B5A4B] mt-0.5 leading-relaxed">
                      You are previewing the diagnostic structure. Complete the 299৳ payment to unlock all detailed SOP action steps and official certified PDF download.
                    </p>
                  </div>
                </div>

                <button
                  type="button"
                  id="btn-pillar-unlock-299"
                  onClick={() => handleTriggerUnlock(activeAudit || undefined)}
                  className="px-5 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] hover:to-[#C59A3F] text-[#140E09] text-xs font-black rounded-xl shadow-xs transition flex items-center gap-1.5 shrink-0 cursor-pointer border border-[#E6CA65]/30"
                >
                  <Sparkles className="w-4 h-4" />
                  <span>Unlock Full Report (299৳)</span>
                </button>
              </div>
            )}

            {/* Case Overview Intake (allows switching or editing ASIN) */}
            <CaseOverviewCard
              caseContext={caseContext}
              hasActiveAnalysis={hasActiveAnalysis}
              isAnalyzing={isAnalyzing}
              onOpenAdvisor={() => {
                setAdvisorInitialPrompt(
                  `Can you guide me on diagnosing ASIN ${caseContext.asin || 'my listing'} against my competitor review gap?`
                );
                setActiveTab('ai-advisor');
              }}
              onFillMissingData={() => {
                const el = document.getElementById('pillar-missing');
                el?.scrollIntoView({ behavior: 'smooth' });
              }}
              onResetCase={handleResetCase}
              onRunAnalysis={handleRunAnalysis}
              onLoadPreset={handleLoadPreset}
              missingDataCount={missingDataCount}
              onOpenAutomatedDataEntry={() => setActiveTab('automated-data-entry')}
            />

            {/* 4-Pillar Diagnostic Component */}
            <PillarAuditView
              possibleCauses={possibleCauses}
              missingMetrics={missingMetrics}
              recommendations={recommendations}
              risks={risks}
              caseContext={caseContext}
              onUpdateMissingMetric={handleUpdateMissingMetric}
              onOpenAdvisorWithPrompt={handleOpenAdvisorWithPrompt}
            />
          </div>
        )}

        {/* Tab: Automated Data Entry (CSV & Google Sheets) */}
        {activeTab === 'automated-data-entry' && (
          <AutomatedDataEntry
            onSelectCase={(newCase) => {
              handleRunAnalysis(newCase);
            }}
            onOpenAdvisor={handleOpenAdvisorWithPrompt}
          />
        )}

        {/* Tab: Fact vs Assumption Inspector */}
        {activeTab === 'facts-assumptions' && (
          <FactAssumptionInspector
            caseContext={caseContext}
            onOpenAdvisor={handleOpenAdvisorWithPrompt}
          />
        )}

        {/* Tab: Review Velocity & Vine Feasibility Simulator */}
        {activeTab === 'simulator' && <ReviewVelocitySimulator />}

        {/* Tab: Amazon Review TOS Compliance Checker */}
        {activeTab === 'compliance' && <ComplianceChecker />}

        {/* Tab: AI FBA Advisor Deep Dive Chat */}
        {activeTab === 'ai-advisor' && (
          <AIAdvisorChat
            caseContext={caseContext}
            initialPrompt={advisorInitialPrompt}
          />
        )}
      </main>

      {/* Footer */}
      <footer className="border-t border-[#E0D4BD] bg-[#FFFFFF] py-5 mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B5A4B]">
          <div className="flex items-center gap-2">
            <div className="w-4 h-4 rounded-full bg-[#C59A3F] text-[#140E09] flex items-center justify-center text-[10px] font-black">
              ★
            </div>
            <span className="font-semibold text-[#1C1510]">Amazon FBA Business Analysis Assistant</span>
            <span>• Enterprise Client Platform</span>
          </div>
          <div className="flex items-center space-x-3 text-[11px] font-medium text-[#8A7A6B]">
            <span>Marketplace: Amazon.com (USA)</span>
            <span>•</span>
            <span>TOS Compliance: Section 3 BSA & Customer Reviews Policy</span>
          </div>
        </div>
      </footer>

      {/* Auth Modal */}
      <AuthModal
        isOpen={isAuthOpen}
        onClose={() => setIsAuthOpen(false)}
        initialMode={authMode}
        onSuccess={(user) => {
          setCurrentUser(user);
          loadAudits();
          showToast(`Welcome, ${user.name}! Your account is active.`, 'success');
        }}
      />

      {/* Payment Modal */}
      <PaymentModal
        isOpen={isPaymentOpen}
        onClose={() => setIsPaymentOpen(false)}
        audit={auditToPay}
        onPaymentSuccess={handlePaymentSuccess}
      />

      {/* Export Report Modal */}
      <ExportModal
        isOpen={isExportOpen}
        onClose={() => setIsExportOpen(false)}
        caseContext={caseContext}
        causes={possibleCauses}
        missingMetrics={missingMetrics}
        recommendations={recommendations}
        risks={risks}
        isPaid={isCurrentAuditPaid}
        onUnlock={() => handleTriggerUnlock(activeAudit || undefined)}
      />
    </div>
  );
}
