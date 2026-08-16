import React, { useState, useMemo } from 'react';
import { User, AuditRecord, FBACaseContext, MarketplaceCode } from '../types';
import {
  FileText,
  Sparkles,
  Lock,
  CheckCircle2,
  PlusCircle,
  Search,
  Filter,
  ArrowRight,
  ShieldCheck,
  User as UserIcon,
  Download,
  AlertCircle,
  RefreshCw,
  Compass,
  TrendingUp,
  Award
} from 'lucide-react';

interface ClientDashboardProps {
  user: User;
  audits: AuditRecord[];
  activeDashboardTab: 'new-audit' | 'my-audits' | 'free-summaries' | 'paid-reports' | 'profile';
  setActiveDashboardTab: (tab: 'new-audit' | 'my-audits' | 'free-summaries' | 'paid-reports' | 'profile') => void;
  onSelectAudit: (audit: AuditRecord, viewMode: 'free' | 'full') => void;
  onUnlockAudit: (audit: AuditRecord) => void;
  onStartNewAudit: (newContext: FBACaseContext) => void;
  onExportPDF: (audit: AuditRecord) => void;
  onLogout: () => void;
  isSubmittingAudit: boolean;
}

const MARKETPLACES: MarketplaceCode[] = ['USA', 'UK', 'DE', 'CA', 'JP', 'AU'];

export function ClientDashboard({
  user,
  audits,
  activeDashboardTab,
  setActiveDashboardTab,
  onSelectAudit,
  onUnlockAudit,
  onStartNewAudit,
  onExportPDF,
  onLogout,
  isSubmittingAudit,
}: ClientDashboardProps) {
  // New Audit Form State
  const [newAsin, setNewAsin] = useState('');
  const [newMarketplace, setNewMarketplace] = useState<MarketplaceCode>('USA');
  const [newCategory, setNewCategory] = useState('Consumer Electronics & Accessories');
  const [newProblem, setNewProblem] = useState('');
  const [newLaunchDate, setNewLaunchDate] = useState('');
  const [newMonthlyUnits, setNewMonthlyUnits] = useState<string>('');
  const [newCurrentReviews, setNewCurrentReviews] = useState<string>('');
  const [newCompetitorReviews, setNewCompetitorReviews] = useState<string>('');
  const [showAdvanced, setShowAdvanced] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);

  // Search & Filter state for My Audits
  const [searchTerm, setSearchTerm] = useState('');
  const [filterMarketplace, setFilterMarketplace] = useState<string>('ALL');

  const filteredAudits = useMemo(() => {
    return audits.filter((audit) => {
      // Tab filter
      if (activeDashboardTab === 'free-summaries' && audit.isPaid) return false;
      if (activeDashboardTab === 'paid-reports' && !audit.isPaid) return false;

      // Text search
      const matchesSearch =
        (audit.asin || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (audit.customerProblem || '').toLowerCase().includes(searchTerm.toLowerCase()) ||
        (audit.category || '').toLowerCase().includes(searchTerm.toLowerCase());

      // Marketplace filter
      const matchesMkt = filterMarketplace === 'ALL' || audit.marketplace === filterMarketplace;

      return matchesSearch && matchesMkt;
    });
  }, [audits, activeDashboardTab, searchTerm, filterMarketplace]);

  const paidAuditsCount = audits.filter((a) => a.isPaid).length;
  const freeAuditsCount = audits.filter((a) => !a.isPaid).length;

  const handleCreateAuditSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!newProblem.trim()) {
      setFormError('Please describe the Amazon customer problem statement or diagnostic bottleneck.');
      return;
    }

    const context: FBACaseContext = {
      asin: newAsin.trim().toUpperCase(),
      marketplace: newMarketplace,
      category: newCategory.trim(),
      customerProblem: newProblem.trim(),
      launchDateEstimated: newLaunchDate.trim() || undefined,
      sellerUnitsPerMonth: newMonthlyUnits ? parseInt(newMonthlyUnits, 10) : undefined,
      sellerReviewCount: newCurrentReviews ? parseInt(newCurrentReviews, 10) : undefined,
      competitorReviewCount: newCompetitorReviews ? parseInt(newCompetitorReviews, 10) : undefined,
    };

    onStartNewAudit(context);
  };

  const handleResetForm = () => {
    setNewAsin('');
    setNewMarketplace('USA');
    setNewCategory('Consumer Electronics & Accessories');
    setNewProblem('');
    setNewLaunchDate('');
    setNewMonthlyUnits('');
    setNewCurrentReviews('');
    setNewCompetitorReviews('');
    setFormError(null);
  };

  return (
    <div id="client-dashboard-root" className="space-y-6">
      {/* Executive Welcome & Key KPI Cards */}
      <div className="bg-[#FAF7F2] border border-[#E2D7C3] rounded-2xl p-6 sm:p-7 shadow-sm relative overflow-hidden">
        {/* Subtle diagonal gold accent line */}
        <div className="absolute top-0 right-0 w-48 h-48 bg-gradient-to-bl from-[#D4AF37]/10 via-transparent to-transparent pointer-events-none" />

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-[#E8DFC9]">
          <div>
            <div className="flex items-center gap-2 mb-1.5">
              <span className="bg-[#271E17] text-[#E6CA65] border border-[#C59A3F]/50 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-md shadow-2xs">
                Executive Workspace
              </span>
              <span className="text-xs text-[#8A7A6B] font-mono">Tenant ID: {user.id.slice(0, 10)}...</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold tracking-tight text-[#1C1510]">
              Welcome back, <span className="text-[#996515] font-serif">{user.name}</span>
            </h1>
            <p className="text-xs text-[#6B5A4B] mt-1">
              Account: <span className="font-mono font-semibold text-[#2C2117]">{user.email}</span> • Multi-tenant data isolation active
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn-nav-new-audit-header"
              type="button"
              onClick={() => setActiveDashboardTab('new-audit')}
              className="px-5 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] hover:to-[#C59A3F] text-[#140E09] text-xs font-bold rounded-xl shadow-md hover:shadow-lg transition flex items-center gap-2 cursor-pointer border border-[#E6CA65]/40"
            >
              <PlusCircle className="w-4 h-4 text-[#140E09]" />
              <span>Start New Audit</span>
            </button>
          </div>
        </div>

        {/* Executive Metric Cards Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
          <div className="bg-[#FFFFFF] border border-[#E4D9C5] rounded-xl p-4 shadow-2xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-[#806E5E] uppercase tracking-wider">
                Total Case Files
              </span>
              <FileText className="w-4 h-4 text-[#806E5E]" />
            </div>
            <span className="text-2xl sm:text-3xl font-black text-[#1C1510]">{audits.length}</span>
          </div>

          <div className="bg-[#FAF4EB] border border-[#DFCBB0] rounded-xl p-4 shadow-2xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-[#8C6221] uppercase tracking-wider">
                Free Summaries
              </span>
              <Sparkles className="w-4 h-4 text-[#C59A3F]" />
            </div>
            <span className="text-2xl sm:text-3xl font-black text-[#664612]">{freeAuditsCount}</span>
          </div>

          <div className="bg-[#241A13] border border-[#C59A3F]/50 rounded-xl p-4 text-[#FAF7F2] shadow-sm">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-[#D4AF37] uppercase tracking-wider">
                Paid Full Reports
              </span>
              <CheckCircle2 className="w-4 h-4 text-[#D4AF37]" />
            </div>
            <span className="text-2xl sm:text-3xl font-black text-[#E6CA65]">{paidAuditsCount}</span>
          </div>

          <div className="bg-[#FFFFFF] border border-[#DFCBB0] rounded-xl p-4 shadow-2xs">
            <div className="flex items-center justify-between mb-1.5">
              <span className="text-[11px] font-bold text-[#8C6221] uppercase tracking-wider">
                Full Audit Price
              </span>
              <Award className="w-4 h-4 text-[#C59A3F]" />
            </div>
            <div className="flex items-baseline gap-1">
              <span className="text-2xl sm:text-3xl font-black text-[#1C1510]">299৳</span>
              <span className="text-[11px] font-semibold text-[#806E5E]">BDT / Case</span>
            </div>
          </div>
        </div>
      </div>

      {/* Dashboard Sub-Navigation Tabs (Espresso / Gold theme) */}
      <div className="flex border border-[#E0D4BE] bg-[#FFFFFF] rounded-xl p-1.5 shadow-2xs overflow-x-auto gap-1">
        <button
          id="tab-dash-new-audit"
          type="button"
          onClick={() => setActiveDashboardTab('new-audit')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer ${
            activeDashboardTab === 'new-audit'
              ? 'bg-[#1C1510] text-[#E6CA65] shadow-xs border border-[#C59A3F]/40'
              : 'text-[#615143] hover:text-[#1C1510] hover:bg-[#F5EFE4]'
          }`}
        >
          <PlusCircle className="w-3.5 h-3.5 text-[#C59A3F]" />
          <span>New Audit Intake</span>
        </button>

        <button
          id="tab-dash-my-audits"
          type="button"
          onClick={() => setActiveDashboardTab('my-audits')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer ${
            activeDashboardTab === 'my-audits'
              ? 'bg-[#1C1510] text-[#E6CA65] shadow-xs border border-[#C59A3F]/40'
              : 'text-[#615143] hover:text-[#1C1510] hover:bg-[#F5EFE4]'
          }`}
        >
          <FileText className="w-3.5 h-3.5 text-[#C59A3F]" />
          <span>My Audits ({audits.length})</span>
        </button>

        <button
          id="tab-dash-free-summaries"
          type="button"
          onClick={() => setActiveDashboardTab('free-summaries')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer ${
            activeDashboardTab === 'free-summaries'
              ? 'bg-[#1C1510] text-[#E6CA65] shadow-xs border border-[#C59A3F]/40'
              : 'text-[#615143] hover:text-[#1C1510] hover:bg-[#F5EFE4]'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-[#C59A3F]" />
          <span>Free Summaries ({freeAuditsCount})</span>
        </button>

        <button
          id="tab-dash-paid-reports"
          type="button"
          onClick={() => setActiveDashboardTab('paid-reports')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-lg transition shrink-0 cursor-pointer ${
            activeDashboardTab === 'paid-reports'
              ? 'bg-[#1C1510] text-[#E6CA65] shadow-xs border border-[#C59A3F]/40'
              : 'text-[#615143] hover:text-[#1C1510] hover:bg-[#F5EFE4]'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-[#D4AF37]" />
          <span>Paid Full Reports ({paidAuditsCount})</span>
        </button>

        <button
          id="tab-dash-profile"
          type="button"
          onClick={() => setActiveDashboardTab('profile')}
          className={`flex items-center gap-2 px-4 py-2.5 text-xs font-bold rounded-lg transition shrink-0 ml-auto cursor-pointer ${
            activeDashboardTab === 'profile'
              ? 'bg-[#1C1510] text-[#E6CA65] shadow-xs border border-[#C59A3F]/40'
              : 'text-[#615143] hover:text-[#1C1510] hover:bg-[#F5EFE4]'
          }`}
        >
          <UserIcon className="w-3.5 h-3.5 text-[#C59A3F]" />
          <span>Profile & Privacy</span>
        </button>
      </div>

      {/* VIEW 1: NEW AUDIT INTAKE FORM */}
      {activeDashboardTab === 'new-audit' && (
        <div id="view-new-audit-form" className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6 relative">
          {/* Subtle gold line on left border */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#EBE1CD]">
            <div className="flex items-start gap-3">
              <div className="w-1.5 h-8 bg-[#C59A3F] rounded-xs mt-0.5 shrink-0" />
              <div>
                <h2 className="text-lg sm:text-xl font-bold text-[#1C1510]">
                  Start a New Amazon FBA Case Diagnostic
                </h2>
                <p className="text-xs text-[#6B5A4B] mt-0.5">
                  Enter your target ASIN and problem statement. A Free Summary is generated immediately, with the full 4-Pillar SOP unlocked for 299৳.
                </p>
              </div>
            </div>

            <button
              type="button"
              id="btn-clear-new-audit-form"
              onClick={handleResetForm}
              className="text-xs text-[#7A6959] hover:text-[#1C1510] flex items-center gap-1.5 self-start sm:self-auto px-3 py-1.5 bg-[#FAF7F2] hover:bg-[#F4EFE6] border border-[#E0D4BD] rounded-lg transition cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Clear Form</span>
            </button>
          </div>

          {formError && (
            <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#991B1B]">
              <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
              <span className="font-medium">{formError}</span>
            </div>
          )}

          <form onSubmit={handleCreateAuditSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* ASIN */}
              <div>
                <label className="block text-xs font-bold text-[#2A2016] mb-1.5">
                  Target ASIN <span className="text-[#806E5E] font-normal">(10 alphanumeric characters)</span>
                </label>
                <input
                  id="input-new-audit-asin"
                  type="text"
                  value={newAsin}
                  onChange={(e) => setNewAsin(e.target.value)}
                  placeholder="e.g. B08N5WRWNW"
                  maxLength={10}
                  className="w-full px-3.5 py-2.5 text-sm font-mono uppercase bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] outline-none text-[#1C1510] font-bold"
                />
              </div>

              {/* Marketplace */}
              <div>
                <label className="block text-xs font-bold text-[#2A2016] mb-1.5">
                  Target Marketplace <span className="text-[#991B1B]">*</span>
                </label>
                <select
                  id="select-new-audit-marketplace"
                  value={newMarketplace}
                  onChange={(e) => setNewMarketplace(e.target.value as MarketplaceCode)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] outline-none text-[#1C1510] font-semibold"
                >
                  {MARKETPLACES.map((mkt) => (
                    <option key={mkt} value={mkt}>
                      Amazon {mkt === 'USA' ? 'USA (Amazon.com)' : mkt}
                    </option>
                  ))}
                </select>
              </div>

              {/* Category */}
              <div>
                <label className="block text-xs font-bold text-[#2A2016] mb-1.5">
                  Product Category
                </label>
                <input
                  id="input-new-audit-category"
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="e.g. Kitchen & Dining"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] outline-none text-[#1C1510]"
                />
              </div>
            </div>

            {/* Problem Statement */}
            <div>
              <label className="block text-xs font-bold text-[#2A2016] mb-1.5">
                Customer Problem Statement / Diagnostic Bottleneck <span className="text-[#991B1B]">*</span>
              </label>
              <textarea
                id="textarea-new-audit-problem"
                required
                rows={3}
                value={newProblem}
                onChange={(e) => setNewProblem(e.target.value)}
                placeholder="e.g. Competitor has 500+ reviews while my listing has only 12 reviews despite running PPC campaigns. Conversion rate dropped from 14% to 6%."
                className="w-full px-3.5 py-2.5 text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] outline-none text-[#1C1510] leading-relaxed"
              />
              <p className="text-[11px] text-[#6B5A4B] mt-1">
                Clearly describe what is occurring (e.g. review count gap, PPC spend bleed, keyword drop, high return rates).
              </p>
            </div>

            {/* Optional Additional Metrics Toggle */}
            <div className="pt-2">
              <button
                type="button"
                id="btn-toggle-advanced-inputs"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-xs text-[#8C6221] hover:text-[#5E3F0E] font-bold flex items-center gap-1.5 cursor-pointer"
              >
                <span>{showAdvanced ? '▼ Hide Known Seller Central Metrics' : '▶ Add Known Metrics (Review counts, orders, launch date)'}</span>
              </button>

              {showAdvanced && (
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-3 p-4 bg-[#FAF7F2] rounded-xl border border-[#E0D4BD]">
                  <div>
                    <label className="block text-[11px] font-bold text-[#554538] mb-1">Estimated Launch Date</label>
                    <input
                      type="date"
                      value={newLaunchDate}
                      onChange={(e) => setNewLaunchDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs border border-[#D5C7AF] rounded-lg bg-white text-[#1C1510]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#554538] mb-1">Monthly Unit Sales</label>
                    <input
                      type="number"
                      value={newMonthlyUnits}
                      onChange={(e) => setNewMonthlyUnits(e.target.value)}
                      placeholder="e.g. 150"
                      className="w-full px-2.5 py-1.5 text-xs border border-[#D5C7AF] rounded-lg bg-white text-[#1C1510]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#554538] mb-1">Current Review Count</label>
                    <input
                      type="number"
                      value={newCurrentReviews}
                      onChange={(e) => setNewCurrentReviews(e.target.value)}
                      placeholder="e.g. 14"
                      className="w-full px-2.5 py-1.5 text-xs border border-[#D5C7AF] rounded-lg bg-white text-[#1C1510]"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-bold text-[#554538] mb-1">Competitor Review Count</label>
                    <input
                      type="number"
                      value={newCompetitorReviews}
                      onChange={(e) => setNewCompetitorReviews(e.target.value)}
                      placeholder="e.g. 500"
                      className="w-full px-2.5 py-1.5 text-xs border border-[#D5C7AF] rounded-lg bg-white text-[#1C1510]"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Submit Action (Prominent Golden Brown Button) */}
            <div className="pt-4 flex flex-col sm:flex-row items-center gap-3">
              <button
                id="btn-submit-new-audit"
                type="submit"
                disabled={isSubmittingAudit}
                className="w-full sm:w-auto px-7 py-3.5 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] hover:to-[#C59A3F] text-[#140E09] text-xs font-black rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 border border-[#E6CA65]/40"
              >
                {isSubmittingAudit ? (
                  <span className="inline-block w-4 h-4 border-2 border-[#140E09] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4 text-[#140E09]" />
                    <span>Run Diagnostic & Generate Free Summary</span>
                  </>
                )}
              </button>

              <span className="text-xs text-[#6B5A4B]">
                Generates instant Free Summary • Full 4-Pillar Report unlocked for 299৳
              </span>
            </div>
          </form>
        </div>
      )}

      {/* VIEW 2: MY AUDITS / AUDIT HISTORY */}
      {(activeDashboardTab === 'my-audits' || activeDashboardTab === 'free-summaries' || activeDashboardTab === 'paid-reports') && (
        <div id="view-my-audits-list" className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-6 shadow-sm space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-[#1C1510]">
                {activeDashboardTab === 'my-audits' && 'Audit History & Case Files'}
                {activeDashboardTab === 'free-summaries' && 'Free Summary Reports'}
                {activeDashboardTab === 'paid-reports' && 'Unlocked Full Reports (299৳)'}
              </h2>
              <p className="text-xs text-[#6B5A4B]">
                Showing {filteredAudits.length} of {audits.length} recorded cases under your client profile.
              </p>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-[#8A7A6B] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search ASIN or keyword..."
                  className="pl-8 pr-3 py-1.5 text-xs bg-[#FAF7F2] border border-[#D5C7AF] rounded-lg focus:ring-1 focus:ring-[#C59A3F] outline-none w-44 sm:w-56 text-[#1C1510]"
                />
              </div>

              <select
                value={filterMarketplace}
                onChange={(e) => setFilterMarketplace(e.target.value)}
                className="px-2.5 py-1.5 text-xs bg-[#FAF7F2] border border-[#D5C7AF] rounded-lg outline-none text-[#1C1510] font-medium"
              >
                <option value="ALL">All Mkts</option>
                {MARKETPLACES.map((mkt) => (
                  <option key={mkt} value={mkt}>
                    {mkt}
                  </option>
                ))}
              </select>
            </div>
          </div>

          {/* Audits Table (High-End Dark Table Header with Warm Cream Rows) */}
          {filteredAudits.length === 0 ? (
            <div className="text-center py-12 bg-[#FAF7F2] rounded-xl border border-dashed border-[#DFCBB0] space-y-3">
              <FileText className="w-8 h-8 text-[#A89885] mx-auto" />
              <p className="text-xs font-bold text-[#4A3C2F]">No audit records found in this category.</p>
              <button
                type="button"
                onClick={() => setActiveDashboardTab('new-audit')}
                className="px-4 py-2 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] text-[#140E09] text-xs font-bold rounded-lg shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Create Your First Audit</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto rounded-xl border border-[#E0D4BD]">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-[#382B1E] bg-[#1C1510] text-[#D5C6AA] font-bold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-3.5">Audit Date</th>
                    <th className="py-3 px-3.5">Target ASIN</th>
                    <th className="py-3 px-3.5">Marketplace</th>
                    <th className="py-3 px-3.5">Problem Statement</th>
                    <th className="py-3 px-3.5">Free Summary</th>
                    <th className="py-3 px-3.5">Full Report</th>
                    <th className="py-3 px-3.5 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#EBE1CD] bg-white">
                  {filteredAudits.map((audit) => (
                    <tr key={audit.id} className="hover:bg-[#FAF6EE] transition-colors">
                      {/* Date */}
                      <td className="py-3 px-3.5 text-[#6B5A4B] whitespace-nowrap">
                        {new Date(audit.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>

                      {/* ASIN */}
                      <td className="py-3 px-3.5 font-mono font-bold text-[#1C1510]">
                        {audit.asin || 'Listing'}
                      </td>

                      {/* Marketplace */}
                      <td className="py-3 px-3.5">
                        <span className="bg-[#FAF4EB] border border-[#DFCBB0] text-[#7A5318] px-2 py-0.5 rounded text-[11px] font-bold">
                          {audit.marketplace}
                        </span>
                      </td>

                      {/* Problem Statement */}
                      <td className="py-3 px-3.5 text-[#3D3023] max-w-xs truncate font-medium" title={audit.customerProblem}>
                        {audit.customerProblem}
                      </td>

                      {/* Free Summary status */}
                      <td className="py-3 px-3.5">
                        <button
                          type="button"
                          onClick={() => onSelectAudit(audit, 'free')}
                          className="inline-flex items-center gap-1 text-[#8C6221] hover:text-[#5E3F0E] font-bold cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-[#C59A3F]" />
                          <span>View Summary</span>
                        </button>
                      </td>

                      {/* Full Report status */}
                      <td className="py-3 px-3.5">
                        {audit.isPaid ? (
                          <span className="inline-flex items-center gap-1 text-[#1C1510] font-extrabold bg-[#FAF4EB] border border-[#C59A3F] px-2.5 py-0.5 rounded-full text-[11px]">
                            <CheckCircle2 className="w-3 h-3 text-[#B38022]" />
                            <span>Paid (Unlocked)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-[#5E3F0E] font-semibold bg-[#FAF4EB] border border-[#DFCBB0] px-2.5 py-0.5 rounded-full text-[11px]">
                            <Lock className="w-3 h-3 text-[#8C6221]" />
                            <span>299৳ (Locked)</span>
                          </span>
                        )}
                      </td>

                      {/* Action Buttons */}
                      <td className="py-3 px-3.5 text-right whitespace-nowrap space-x-2">
                        {audit.isPaid ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onSelectAudit(audit, 'full')}
                              className="px-2.5 py-1 bg-[#1C1510] hover:bg-[#2F2318] text-[#E6CA65] border border-[#C59A3F]/50 rounded-md text-[11px] font-bold transition cursor-pointer"
                            >
                              Full Report
                            </button>
                            <button
                              type="button"
                              onClick={() => onExportPDF(audit)}
                              className="px-2.5 py-1 bg-[#FAF7F2] hover:bg-[#F2ECE1] text-[#2A2016] border border-[#D5C7AF] rounded-md text-[11px] font-semibold transition cursor-pointer inline-flex items-center gap-1"
                            >
                              <Download className="w-3 h-3" />
                              <span>PDF</span>
                            </button>
                          </>
                        ) : (
                          <>
                            <button
                              type="button"
                              onClick={() => onSelectAudit(audit, 'free')}
                              className="px-2.5 py-1 bg-[#FAF7F2] hover:bg-[#F2ECE1] text-[#3D3023] border border-[#D5C7AF] rounded-md text-[11px] font-semibold transition cursor-pointer"
                            >
                              Free Summary
                            </button>
                            <button
                              type="button"
                              onClick={() => onUnlockAudit(audit)}
                              className="px-2.5 py-1 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] text-[#140E09] rounded-md text-[11px] font-black transition cursor-pointer inline-flex items-center gap-1 shadow-2xs border border-[#E6CA65]/40"
                            >
                              <Lock className="w-3 h-3" />
                              <span>Unlock 299৳</span>
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* VIEW 3: PROFILE & ACCOUNT */}
      {activeDashboardTab === 'profile' && (
        <div id="view-client-profile" className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-6 sm:p-8 shadow-sm space-y-6">
          <div className="flex items-center justify-between pb-5 border-b border-[#EBE1CD]">
            <div className="flex items-start gap-3">
              <div className="w-1.5 h-8 bg-[#C59A3F] rounded-xs mt-0.5 shrink-0" />
              <div>
                <h2 className="text-lg font-bold text-[#1C1510]">Client Profile & Security</h2>
                <p className="text-xs text-[#6B5A4B]">
                  Manage your credentials, tenant authorization, and enterprise data privacy.
                </p>
              </div>
            </div>
            <button
              id="btn-profile-logout"
              type="button"
              onClick={onLogout}
              className="px-4 py-2 bg-[#FEF2F2] hover:bg-[#FEE2E2] text-[#991B1B] border border-[#FCA5A5] text-xs font-bold rounded-xl transition cursor-pointer"
            >
              Sign Out
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-[#6B5A4B] mb-1">Full Name</label>
                <div className="p-3 bg-[#FAF7F2] border border-[#D5C7AF] rounded-xl text-sm font-bold text-[#1C1510]">
                  {user.name}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B5A4B] mb-1">Registered Email Address</label>
                <div className="p-3 bg-[#FAF7F2] border border-[#D5C7AF] rounded-xl text-sm font-mono text-[#1C1510]">
                  {user.email}
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#6B5A4B] mb-1">Client ID</label>
                <div className="p-3 bg-[#FAF7F2] border border-[#D5C7AF] rounded-xl text-xs font-mono text-[#6B5A4B]">
                  {user.id}
                </div>
              </div>
            </div>

            {/* Espresso Policy Guard Box */}
            <div className="bg-[#1C1510] border border-[#C59A3F]/40 rounded-xl p-5 text-[#FAF7F2] space-y-3 shadow-md relative overflow-hidden">
              <div className="flex items-center gap-2 text-xs font-bold text-[#E6CA65]">
                <ShieldCheck className="w-4 h-4 text-[#D4AF37]" />
                <span>Multi-Tenant Data Protection Architecture</span>
              </div>
              <p className="text-xs text-[#D5C6AA] leading-relaxed">
                Your target ASINs, sales volumes, diagnostic problem statements, and paid audit reports are encrypted and strictly isolated to your account. No other client or competitor can access your marketplace diagnostic files.
              </p>
              <div className="pt-2 text-xs text-[#8A7A6B] border-t border-[#34271C]">
                Member since: <span className="font-semibold text-[#E6CA65]">{new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
