import React from 'react';
import { AuditRecord, FBACaseContext } from '../types';
import { ShieldAlert, AlertTriangle, CheckCircle2, Lock, Sparkles, ArrowRight, FileText, BarChart3, RefreshCw } from 'lucide-react';

interface FreeAuditSummaryViewProps {
  audit: AuditRecord;
  caseContext: FBACaseContext;
  onUnlockFullReport: () => void;
  onNewAudit: () => void;
}

export function FreeAuditSummaryView({
  audit,
  caseContext,
  onUnlockFullReport,
  onNewAudit,
}: FreeAuditSummaryViewProps) {
  const summary = audit.freeSummary;

  return (
    <div id="free-audit-summary-section" className="space-y-6 animate-in fade-in duration-200">
      {/* Top Banner: Free Summary Label */}
      <div className="bg-gradient-to-r from-slate-900 via-slate-800 to-blue-950 rounded-2xl p-6 text-white border border-slate-700 shadow-xl flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="bg-blue-500/20 text-blue-300 border border-blue-400/30 text-[11px] font-bold uppercase tracking-wider px-2.5 py-0.5 rounded-full">
              FREE AUDIT SUMMARY
            </span>
            <span className="text-xs text-slate-400 font-mono">ID: {audit.id}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white">
            High-Level Diagnostic: ASIN <span className="text-amber-400 font-mono">{audit.asin || 'Listing'}</span>
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl">
            Marketplace: <strong className="text-white">{audit.marketplace}</strong> • Category: <strong className="text-white">{audit.category}</strong> • Status: <strong className="text-emerald-400">{summary?.overallStatus || 'Active Audit'}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2 w-full md:w-auto">
          <button
            id="btn-free-summary-new-audit"
            type="button"
            onClick={onNewAudit}
            className="flex-1 md:flex-initial px-4 py-2.5 bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold rounded-xl border border-slate-600 transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>New Audit</span>
          </button>
          
          <button
            id="btn-free-summary-unlock-top"
            type="button"
            onClick={onUnlockFullReport}
            className="flex-1 md:flex-initial px-5 py-2.5 bg-gradient-to-r from-amber-500 to-amber-600 hover:from-amber-600 hover:to-amber-700 text-slate-950 text-xs font-bold rounded-xl shadow-lg hover:shadow-xl transition flex items-center justify-center gap-2 cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-slate-950" />
            <span>Unlock Full Report — 299৳</span>
          </button>
        </div>
      </div>

      {/* High-Level Executive Takeaway */}
      <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs">
        <div className="flex items-center gap-2 mb-2 text-xs font-bold text-slate-900 uppercase tracking-wider">
          <BarChart3 className="w-4 h-4 text-blue-600" />
          <span>Executive Diagnostic Overview</span>
        </div>
        <p className="text-sm text-slate-700 leading-relaxed">
          {summary?.executiveTakeaway || 'Analysis completed with identified strategic bottlenecks and Seller Central missing data points.'}
        </p>
        <div className="mt-3 pt-3 border-t border-slate-100 flex flex-wrap items-center gap-4 text-xs text-slate-500">
          <div>Customer Problem Evaluated: <span className="font-semibold text-slate-800">"{audit.customerProblem}"</span></div>
        </div>
      </div>

      {/* 4 Summary Pillars Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Box 1: Primary Causes Identified */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-slate-900 flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-blue-600 inline-block" />
                1. Top Identified Root Causes
              </span>
              <span className="text-[11px] font-medium text-slate-400">Summary</span>
            </div>
            <ul className="space-y-2 text-xs text-slate-700">
              {summary?.highLevelCauses.map((cause, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-slate-50 p-2.5 rounded-lg border border-slate-100">
                  <span className="font-bold text-blue-600 text-xs mt-0.5">•</span>
                  <span>{cause}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3 pt-2 text-[11px] text-slate-400">
            Full root-cause mathematical breakdown & fact/assumption isolation in Full Report.
          </div>
        </div>

        {/* Box 2: Key Missing Reports & Metrics */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-amber-900 flex items-center gap-1.5">
                <AlertTriangle className="w-3.5 h-3.5 text-amber-600" />
                2. Critical Missing Seller Central Data
              </span>
              <span className="text-[11px] font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full">
                Action Required
              </span>
            </div>
            <ul className="space-y-2 text-xs text-slate-700">
              {summary?.keyMissingReports.map((metric, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-amber-50/50 p-2.5 rounded-lg border border-amber-100 text-amber-950">
                  <span className="font-bold text-amber-600 text-xs mt-0.5">⚠️</span>
                  <span><strong>{metric}:</strong> Required from Seller Central to verify exact flywheel discrepancy.</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3 pt-2 text-[11px] text-slate-400">
            Interactive inputs & report navigation map available in Full Report.
          </div>
        </div>

        {/* Box 3: High-Level Recommendations */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-emerald-900 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600" />
                3. High-ROI Actionable Focus
              </span>
              <span className="text-[11px] font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full">
                TOS Compliant
              </span>
            </div>
            <ul className="space-y-2 text-xs text-slate-700">
              {summary?.highLevelRecommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-emerald-50/50 p-2.5 rounded-lg border border-emerald-100 text-emerald-950">
                  <span className="font-bold text-emerald-600 text-xs mt-0.5">✓</span>
                  <span>{rec}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3 pt-2 text-[11px] text-slate-400">
            Phased 3-stage SOP execution timetable detailed in Full Report.
          </div>
        </div>

        {/* Box 4: Major Risks & Guardrails */}
        <div className="bg-white border border-slate-200 rounded-2xl p-5 shadow-xs flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3">
              <span className="text-xs font-bold uppercase tracking-wider text-red-900 flex items-center gap-1.5">
                <ShieldAlert className="w-3.5 h-3.5 text-red-600" />
                4. Primary Risk Guardrails
              </span>
              <span className="text-[11px] font-medium text-red-700 bg-red-50 px-2 py-0.5 rounded-full">
                Policy Safety
              </span>
            </div>
            <ul className="space-y-2 text-xs text-slate-700">
              {summary?.majorRisks.map((risk, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-red-50/50 p-2.5 rounded-lg border border-red-100 text-red-950">
                  <span className="font-bold text-red-600 text-xs mt-0.5">🛡️</span>
                  <span>{risk}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3 pt-2 text-[11px] text-slate-400">
            Detailed Amazon Section 3 BSA & review-gating rules in Full Report.
          </div>
        </div>
      </div>

      {/* Prominent Paid Unlock Callout Card */}
      <div className="bg-gradient-to-br from-blue-950 via-slate-900 to-indigo-950 rounded-2xl p-6 sm:p-8 text-white border-2 border-amber-500/30 shadow-2xl relative overflow-hidden">
        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 bg-amber-400 text-slate-950 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-md shadow-xs">
              <Lock className="w-3.5 h-3.5" />
              <span>FULL AUDIT REPORT — 299৳</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-white tracking-tight">
              Unlock the Complete 4-Pillar Amazon FBA Diagnostic Audit & PDF
            </h3>
            <p className="text-xs sm:text-sm text-slate-300 leading-relaxed">
              Unlock deep-dive root causes, the interactive Seller Central missing data matrix, step-by-step SOP phased implementation checklists, and the certified high-fidelity A4 corporate PDF export for ASIN <strong className="text-white font-mono">{audit.asin || 'Listing'}</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
            <button
              id="btn-unlock-full-audit-action"
              type="button"
              onClick={onUnlockFullReport}
              className="px-8 py-3.5 bg-amber-400 hover:bg-amber-300 text-slate-950 text-sm font-black rounded-xl shadow-xl hover:shadow-2xl transition flex items-center justify-center gap-2 cursor-pointer"
            >
              <span>Unlock Full Audit (299৳)</span>
              <ArrowRight className="w-4 h-4" />
            </button>
            <div className="text-[11px] text-slate-400 text-center">
              <span>Instant unlock via bKash, Nagad, Card</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
