import React, { useState, useMemo } from 'react';
import { User, AuditRecord, FBACaseContext, MarketplaceCode } from '../types';
import {
  FileText,
  Sparkles,
  Lock,
  CheckCircle2,
  Clock,
  PlusCircle,
  Search,
  Filter,
  ArrowRight,
  ExternalLink,
  ShieldCheck,
  User as UserIcon,
  Download,
  AlertCircle,
  ShoppingBag,
  HelpCircle,
  RefreshCw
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
  // New Audit Form State (strictly starts empty for fresh cases)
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
      setFormError('Please describe the Amazon customer problem statement or diagnostic goal.');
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
      {/* Dashboard Top Header & Stats */}
      <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 pb-6 border-b border-slate-100">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="bg-blue-100 text-blue-800 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
                Client Workspace
              </span>
              <span className="text-xs text-slate-400">Authenticated Session</span>
            </div>
            <h1 className="text-2xl font-bold tracking-tight text-slate-900">
              Welcome back, <span className="text-blue-700">{user.name}</span>
            </h1>
            <p className="text-xs text-slate-500 mt-0.5">
              Account: <span className="font-mono text-slate-700">{user.email}</span> • Data isolation active
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              id="btn-nav-new-audit-header"
              type="button"
              onClick={() => setActiveDashboardTab('new-audit')}
              className="px-4 py-2.5 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-xl shadow-md hover:shadow-lg transition flex items-center gap-2 cursor-pointer"
            >
              <PlusCircle className="w-4 h-4" />
              <span>New Audit</span>
            </button>
          </div>
        </div>

        {/* Metric Cards Bar */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pt-6">
          <div className="bg-slate-50 border border-slate-100 rounded-xl p-3.5">
            <span className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider block mb-1">
              Total Audits
            </span>
            <span className="text-2xl font-bold text-slate-900">{audits.length}</span>
          </div>

          <div className="bg-blue-50/60 border border-blue-100 rounded-xl p-3.5">
            <span className="text-[11px] font-semibold text-blue-700 uppercase tracking-wider block mb-1">
              Free Summaries
            </span>
            <span className="text-2xl font-bold text-blue-900">{freeAuditsCount}</span>
          </div>

          <div className="bg-emerald-50/60 border border-emerald-100 rounded-xl p-3.5">
            <span className="text-[11px] font-semibold text-emerald-700 uppercase tracking-wider block mb-1">
              Paid Full Reports
            </span>
            <span className="text-2xl font-bold text-emerald-900">{paidAuditsCount}</span>
          </div>

          <div className="bg-amber-50/60 border border-amber-100 rounded-xl p-3.5">
            <span className="text-[11px] font-semibold text-amber-700 uppercase tracking-wider block mb-1">
              Audit Price
            </span>
            <span className="text-2xl font-bold text-amber-900">299৳</span>
          </div>
        </div>
      </div>

      {/* Dashboard Sub-Navigation Tabs */}
      <div className="flex border-b border-slate-200 bg-white rounded-xl p-1 shadow-xs overflow-x-auto gap-1">
        <button
          id="tab-dash-new-audit"
          type="button"
          onClick={() => setActiveDashboardTab('new-audit')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition shrink-0 cursor-pointer ${
            activeDashboardTab === 'new-audit'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <PlusCircle className="w-3.5 h-3.5" />
          <span>New Audit</span>
        </button>

        <button
          id="tab-dash-my-audits"
          type="button"
          onClick={() => setActiveDashboardTab('my-audits')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition shrink-0 cursor-pointer ${
            activeDashboardTab === 'my-audits'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <FileText className="w-3.5 h-3.5" />
          <span>My Audits ({audits.length})</span>
        </button>

        <button
          id="tab-dash-free-summaries"
          type="button"
          onClick={() => setActiveDashboardTab('free-summaries')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition shrink-0 cursor-pointer ${
            activeDashboardTab === 'free-summaries'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <Sparkles className="w-3.5 h-3.5 text-blue-300" />
          <span>Free Summaries ({freeAuditsCount})</span>
        </button>

        <button
          id="tab-dash-paid-reports"
          type="button"
          onClick={() => setActiveDashboardTab('paid-reports')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition shrink-0 cursor-pointer ${
            activeDashboardTab === 'paid-reports'
              ? 'bg-blue-600 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <CheckCircle2 className="w-3.5 h-3.5 text-emerald-300" />
          <span>Paid Full Reports ({paidAuditsCount})</span>
        </button>

        <button
          id="tab-dash-profile"
          type="button"
          onClick={() => setActiveDashboardTab('profile')}
          className={`flex items-center gap-2 px-4 py-2 text-xs font-semibold rounded-lg transition shrink-0 ml-auto cursor-pointer ${
            activeDashboardTab === 'profile'
              ? 'bg-slate-800 text-white shadow-xs'
              : 'text-slate-600 hover:text-slate-900 hover:bg-slate-50'
          }`}
        >
          <UserIcon className="w-3.5 h-3.5" />
          <span>Profile & Security</span>
        </button>
      </div>

      {/* VIEW 1: NEW AUDIT INTAKE FORM */}
      {activeDashboardTab === 'new-audit' && (
        <div id="view-new-audit-form" className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Start a Completely New FBA Audit</h2>
              <p className="text-xs text-slate-500">
                Enter your target ASIN and problem statement. A Free Summary will be instantly generated, with the option to unlock the 299৳ Full Audit Report.
              </p>
            </div>
            <button
              type="button"
              id="btn-clear-new-audit-form"
              onClick={handleResetForm}
              className="text-xs text-slate-500 hover:text-slate-800 flex items-center gap-1 self-start sm:self-auto cursor-pointer"
            >
              <RefreshCw className="w-3.5 h-3.5" />
              <span>Clear Form</span>
            </button>
          </div>

          {formError && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{formError}</span>
            </div>
          )}

          <form onSubmit={handleCreateAuditSubmit} className="space-y-5">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* ASIN */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Target ASIN <span className="text-slate-400 font-normal">(10 chars)</span>
                </label>
                <input
                  id="input-new-audit-asin"
                  type="text"
                  value={newAsin}
                  onChange={(e) => setNewAsin(e.target.value)}
                  placeholder="e.g. B08N5WRWNW"
                  maxLength={10}
                  className="w-full px-3 py-2 text-sm font-mono uppercase border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>

              {/* Marketplace */}
              <div>
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Target Marketplace <span className="text-red-500">*</span>
                </label>
                <select
                  id="select-new-audit-marketplace"
                  value={newMarketplace}
                  onChange={(e) => setNewMarketplace(e.target.value as MarketplaceCode)}
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none bg-white"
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
                <label className="block text-xs font-semibold text-slate-800 mb-1">
                  Product Category
                </label>
                <input
                  id="input-new-audit-category"
                  type="text"
                  value={newCategory}
                  onChange={(e) => setNewCategory(e.target.value)}
                  placeholder="e.g. Kitchen & Dining"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                />
              </div>
            </div>

            {/* Problem Statement */}
            <div>
              <label className="block text-xs font-semibold text-slate-800 mb-1">
                Customer Problem Statement / Diagnostic Bottleneck <span className="text-red-500">*</span>
              </label>
              <textarea
                id="textarea-new-audit-problem"
                required
                rows={3}
                value={newProblem}
                onChange={(e) => setNewProblem(e.target.value)}
                placeholder="e.g. Competitor has 500+ reviews while my listing has only 12 reviews despite running PPC campaigns. Conversion rate dropped from 14% to 6%."
                className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none leading-relaxed"
              />
              <p className="text-[11px] text-slate-500 mt-1">
                Clearly state what is happening (e.g. review gap, PPC bleed, keyword ranking loss, return rates).
              </p>
            </div>

            {/* Optional Additional Metrics Toggle */}
            <div className="pt-2">
              <button
                type="button"
                id="btn-toggle-advanced-inputs"
                onClick={() => setShowAdvanced(!showAdvanced)}
                className="text-xs text-blue-600 hover:text-blue-800 font-semibold flex items-center gap-1 cursor-pointer"
              >
                <span>{showAdvanced ? '▼ Hide Optional Seller Central Metrics' : '▶ Add Known Metrics (Review counts, orders, launch date)'}</span>
              </button>

              {showAdvanced && (
                <div className="grid grid-cols-1 sm:grid-cols-4 gap-3 mt-3 p-4 bg-slate-50 rounded-xl border border-slate-200">
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Estimated Launch Date</label>
                    <input
                      type="date"
                      value={newLaunchDate}
                      onChange={(e) => setNewLaunchDate(e.target.value)}
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Monthly Unit Sales</label>
                    <input
                      type="number"
                      value={newMonthlyUnits}
                      onChange={(e) => setNewMonthlyUnits(e.target.value)}
                      placeholder="e.g. 150"
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Current Review Count</label>
                    <input
                      type="number"
                      value={newCurrentReviews}
                      onChange={(e) => setNewCurrentReviews(e.target.value)}
                      placeholder="e.g. 14"
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                    />
                  </div>
                  <div>
                    <label className="block text-[11px] font-semibold text-slate-600 mb-1">Competitor Review Count</label>
                    <input
                      type="number"
                      value={newCompetitorReviews}
                      onChange={(e) => setNewCompetitorReviews(e.target.value)}
                      placeholder="e.g. 500"
                      className="w-full px-2.5 py-1.5 text-xs border border-slate-300 rounded-md bg-white"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Submit Action */}
            <div className="pt-4 flex flex-col sm:flex-row items-center gap-3">
              <button
                id="btn-submit-new-audit"
                type="submit"
                disabled={isSubmittingAudit}
                className="w-full sm:w-auto px-6 py-3 bg-blue-600 hover:bg-blue-700 text-white text-xs font-bold rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isSubmittingAudit ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    <span>Run Diagnostic & Generate Free Summary</span>
                  </>
                )}
              </button>

              <span className="text-xs text-slate-500">
                Generates instant Free Summary • Full 4-Pillar Report available for 299৳
              </span>
            </div>
          </form>
        </div>
      )}

      {/* VIEW 2: MY AUDITS / AUDIT HISTORY (or Free / Paid views) */}
      {(activeDashboardTab === 'my-audits' || activeDashboardTab === 'free-summaries' || activeDashboardTab === 'paid-reports') && (
        <div id="view-my-audits-list" className="bg-white border border-slate-200 rounded-2xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h2 className="text-lg font-bold text-slate-900">
                {activeDashboardTab === 'my-audits' && 'Audit History & Case Files'}
                {activeDashboardTab === 'free-summaries' && 'Free Summary Reports'}
                {activeDashboardTab === 'paid-reports' && 'Unlocked Full Reports (299৳)'}
              </h2>
              <p className="text-xs text-slate-500">
                Showing {filteredAudits.length} of {audits.length} recorded cases under your client profile.
              </p>
            </div>

            {/* Filter & Search Bar */}
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="w-3.5 h-3.5 text-slate-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  placeholder="Search ASIN or issue..."
                  className="pl-8 pr-3 py-1.5 text-xs border border-slate-300 rounded-lg focus:ring-1 focus:ring-blue-500 outline-none w-44 sm:w-56"
                />
              </div>

              <select
                value={filterMarketplace}
                onChange={(e) => setFilterMarketplace(e.target.value)}
                className="px-2.5 py-1.5 text-xs border border-slate-300 rounded-lg bg-white outline-none"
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

          {/* Audits Table */}
          {filteredAudits.length === 0 ? (
            <div className="text-center py-12 bg-slate-50 rounded-xl border border-dashed border-slate-200 space-y-3">
              <FileText className="w-8 h-8 text-slate-400 mx-auto" />
              <p className="text-xs font-semibold text-slate-700">No audit records found in this category.</p>
              <button
                type="button"
                onClick={() => setActiveDashboardTab('new-audit')}
                className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold rounded-lg shadow-xs transition inline-flex items-center gap-1.5 cursor-pointer"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>Create Your First Audit</span>
              </button>
            </div>
          ) : (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="border-b border-slate-200 bg-slate-50/80 text-slate-600 font-semibold uppercase tracking-wider text-[11px]">
                    <th className="py-3 px-3">Audit Date</th>
                    <th className="py-3 px-3">Target ASIN</th>
                    <th className="py-3 px-3">Marketplace</th>
                    <th className="py-3 px-3">Problem Statement</th>
                    <th className="py-3 px-3">Free Summary</th>
                    <th className="py-3 px-3">Full Report</th>
                    <th className="py-3 px-3 text-right">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredAudits.map((audit) => (
                    <tr key={audit.id} className="hover:bg-slate-50/70 transition-colors">
                      {/* Date */}
                      <td className="py-3 px-3 text-slate-500 whitespace-nowrap">
                        {new Date(audit.createdAt).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric',
                        })}
                      </td>

                      {/* ASIN */}
                      <td className="py-3 px-3 font-mono font-bold text-slate-900">
                        {audit.asin || 'Listing'}
                      </td>

                      {/* Marketplace */}
                      <td className="py-3 px-3">
                        <span className="bg-slate-100 text-slate-800 px-2 py-0.5 rounded text-[11px] font-semibold">
                          {audit.marketplace}
                        </span>
                      </td>

                      {/* Problem Statement */}
                      <td className="py-3 px-3 text-slate-700 max-w-xs truncate" title={audit.customerProblem}>
                        {audit.customerProblem}
                      </td>

                      {/* Free Summary status */}
                      <td className="py-3 px-3">
                        <button
                          type="button"
                          onClick={() => onSelectAudit(audit, 'free')}
                          className="inline-flex items-center gap-1 text-blue-600 hover:text-blue-800 font-semibold cursor-pointer"
                        >
                          <Sparkles className="w-3.5 h-3.5 text-blue-500" />
                          <span>View Summary</span>
                        </button>
                      </td>

                      {/* Full Report status */}
                      <td className="py-3 px-3">
                        {audit.isPaid ? (
                          <span className="inline-flex items-center gap-1 text-emerald-700 font-bold bg-emerald-50 border border-emerald-200 px-2 py-0.5 rounded-full text-[11px]">
                            <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                            <span>Paid (Unlocked)</span>
                          </span>
                        ) : (
                          <span className="inline-flex items-center gap-1 text-amber-800 font-semibold bg-amber-50 border border-amber-200 px-2 py-0.5 rounded-full text-[11px]">
                            <Lock className="w-3 h-3 text-amber-600" />
                            <span>299৳ (Locked)</span>
                          </span>
                        )}
                      </td>

                      {/* Action Buttons */}
                      <td className="py-3 px-3 text-right whitespace-nowrap space-x-2">
                        {audit.isPaid ? (
                          <>
                            <button
                              type="button"
                              onClick={() => onSelectAudit(audit, 'full')}
                              className="px-2.5 py-1 bg-blue-600 hover:bg-blue-700 text-white rounded-md text-[11px] font-semibold transition cursor-pointer"
                            >
                              Full Report
                            </button>
                            <button
                              type="button"
                              onClick={() => onExportPDF(audit)}
                              className="px-2.5 py-1 bg-slate-800 hover:bg-slate-900 text-white rounded-md text-[11px] font-semibold transition cursor-pointer inline-flex items-center gap-1"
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
                              className="px-2.5 py-1 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-md text-[11px] font-semibold transition cursor-pointer"
                            >
                              Free Summary
                            </button>
                            <button
                              type="button"
                              onClick={() => onUnlockAudit(audit)}
                              className="px-2.5 py-1 bg-amber-500 hover:bg-amber-600 text-slate-950 rounded-md text-[11px] font-bold transition cursor-pointer inline-flex items-center gap-1 shadow-xs"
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
        <div id="view-client-profile" className="bg-white border border-slate-200 rounded-2xl p-6 sm:p-8 shadow-xs space-y-6">
          <div className="flex items-center justify-between pb-4 border-b border-slate-100">
            <div>
              <h2 className="text-lg font-bold text-slate-900">Client Profile & Privacy Settings</h2>
              <p className="text-xs text-slate-500">
                Manage your credentials, tenant authorization, and audit history.
              </p>
            </div>
            <button
              id="btn-profile-logout"
              type="button"
              onClick={onLogout}
              className="px-4 py-2 bg-red-50 hover:bg-red-100 text-red-700 border border-red-200 text-xs font-semibold rounded-xl transition cursor-pointer"
            >
              Sign Out
            </button>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Full Name</label>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-900">
                  {user.name}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Registered Email Address</label>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-sm font-mono text-slate-900">
                  {user.email}
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-500 mb-1">Client ID</label>
                <div className="p-2.5 bg-slate-50 border border-slate-200 rounded-lg text-xs font-mono text-slate-600">
                  {user.id}
                </div>
              </div>
            </div>

            <div className="bg-slate-50 border border-slate-200 rounded-xl p-5 space-y-3">
              <div className="flex items-center gap-2 text-xs font-bold text-slate-900">
                <ShieldCheck className="w-4 h-4 text-emerald-600" />
                <span>Multi-Tenant Data Protection Policy</span>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed">
                Your target ASINs, sales volumes, diagnostic problem statements, and paid audit reports are encrypted and strictly isolated to your account. No other client or third party can access your marketplace strategy.
              </p>
              <div className="pt-2 text-xs text-slate-500">
                Member since: <span className="font-semibold text-slate-700">{new Date(user.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
