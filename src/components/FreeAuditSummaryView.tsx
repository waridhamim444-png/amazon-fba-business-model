import React from 'react';
import { AuditRecord, FBACaseContext } from '../types';
import { ShieldAlert, AlertTriangle, CheckCircle2, Lock, Sparkles, ArrowRight, FileText, BarChart3, RefreshCw, Compass } from 'lucide-react';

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
      {/* Top Banner: Free Summary Label (Dark Espresso & Gold Header) */}
      <div className="bg-[#1C1510] rounded-2xl p-6 sm:p-7 text-[#FAF7F2] border border-[#C59A3F]/50 shadow-md flex flex-col md:flex-row items-start md:items-center justify-between gap-4 relative overflow-hidden">
        {/* Subtle decorative gold light */}
        <div className="absolute -top-12 -right-12 w-48 h-48 bg-[#D4AF37]/10 rounded-full blur-2xl pointer-events-none" />

        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-[#2D2115] text-[#E6CA65] border border-[#C59A3F]/60 text-[11px] font-extrabold uppercase tracking-wider px-2.5 py-0.5 rounded-md shadow-2xs">
              FREE AUDIT SUMMARY
            </span>
            <span className="text-xs text-[#8A7A6B] font-mono">CASE #{audit.id.slice(0, 8)}</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black tracking-tight text-[#FAF7F2]">
            High-Level Diagnostic: ASIN <span className="text-[#E6CA65] font-mono">{audit.asin || 'Listing'}</span>
          </h2>
          <p className="text-xs text-[#D5C6AA] mt-1 max-w-2xl">
            Marketplace: <strong className="text-[#FAF7F2] font-semibold">{audit.marketplace}</strong> • Category: <strong className="text-[#FAF7F2] font-semibold">{audit.category}</strong> • Status: <strong className="text-[#E6CA65]">{summary?.overallStatus || 'Active Diagnostic'}</strong>
          </p>
        </div>

        <div className="flex items-center gap-2.5 w-full md:w-auto">
          <button
            id="btn-free-summary-new-audit"
            type="button"
            onClick={onNewAudit}
            className="flex-1 md:flex-initial px-4 py-2.5 bg-[#2A2016] hover:bg-[#382B1E] text-[#D5C6AA] hover:text-[#FAF7F2] text-xs font-bold rounded-xl border border-[#48392B] transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <RefreshCw className="w-3.5 h-3.5" />
            <span>New Audit</span>
          </button>
          
          <button
            id="btn-free-summary-unlock-top"
            type="button"
            onClick={onUnlockFullReport}
            className="flex-1 md:flex-initial px-5 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] hover:to-[#C59A3F] text-[#140E09] text-xs font-black rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer border border-[#E6CA65]/40"
          >
            <Sparkles className="w-4 h-4 text-[#140E09]" />
            <span>Unlock Full Report — 299৳</span>
          </button>
        </div>
      </div>

      {/* High-Level Executive Takeaway Card (Clean Warm Cream with Gold Accent) */}
      <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-6 shadow-sm">
        <div className="flex items-center gap-2.5 mb-2.5 text-xs font-bold text-[#1C1510] uppercase tracking-wider">
          <div className="w-1.5 h-4 bg-[#C59A3F] rounded-xs" />
          <BarChart3 className="w-4 h-4 text-[#8C6221]" />
          <span>Executive Diagnostic Overview</span>
        </div>
        <p className="text-sm text-[#2D2218] leading-relaxed font-medium">
          {summary?.executiveTakeaway || 'Analysis completed with identified strategic bottlenecks and Seller Central missing data points.'}
        </p>
        <div className="mt-3.5 pt-3 border-t border-[#EBE1CD] flex flex-wrap items-center gap-4 text-xs text-[#6B5A4B]">
          <div>Problem Statement Evaluated: <span className="font-semibold text-[#1C1510]">"{audit.customerProblem}"</span></div>
        </div>
      </div>

      {/* 4 Summary Pillars Grid (Sophisticated Cream/Beige Cards with Sharp Badges) */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Box 1: Primary Causes Identified */}
        <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3.5 pb-2 border-b border-[#F2ECE1]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1C1510] flex items-center gap-2">
                <span className="w-2 h-2 rounded-full bg-[#C59A3F] inline-block" />
                1. Top Identified Root Causes
              </span>
              <span className="text-[11px] font-semibold text-[#8A7A6B] bg-[#FAF7F2] px-2 py-0.5 rounded border border-[#E0D4BD]">Summary</span>
            </div>
            <ul className="space-y-2.5 text-xs text-[#2D2218]">
              {summary?.highLevelCauses.map((cause, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-[#FAF7F2] p-3 rounded-xl border border-[#EBE1CD]">
                  <span className="font-bold text-[#8C6221] text-xs mt-0.5">▪</span>
                  <span className="font-medium text-[#2A2016]">{cause}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3.5 pt-2.5 text-[11px] text-[#806E5E] border-t border-[#F2ECE1]">
            Detailed root-cause mathematical breakdown & fact/assumption isolation available in Full Report.
          </div>
        </div>

        {/* Box 2: Key Missing Reports & Metrics */}
        <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3.5 pb-2 border-b border-[#F2ECE1]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1C1510] flex items-center gap-2">
                <AlertTriangle className="w-3.5 h-3.5 text-[#C59A3F]" />
                2. Critical Missing Seller Central Data
              </span>
              <span className="text-[11px] font-bold text-[#7A5318] bg-[#FAF4EB] border border-[#DFCBB0] px-2 py-0.5 rounded">
                Action Required
              </span>
            </div>
            <ul className="space-y-2.5 text-xs text-[#2D2218]">
              {summary?.keyMissingReports.map((metric, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-[#FAF4EB] p-3 rounded-xl border border-[#E0D4BD] text-[#3D2B13]">
                  <span className="font-bold text-[#C59A3F] text-xs mt-0.5">⚠️</span>
                  <span><strong className="text-[#1C1510]">{metric}:</strong> Required from Seller Central to verify exact flywheel discrepancy.</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3.5 pt-2.5 text-[11px] text-[#806E5E] border-t border-[#F2ECE1]">
            Interactive input matrix & report navigation map available in Full Report.
          </div>
        </div>

        {/* Box 3: High-Level Recommendations */}
        <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3.5 pb-2 border-b border-[#F2ECE1]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1C1510] flex items-center gap-2">
                <CheckCircle2 className="w-3.5 h-3.5 text-[#8C6221]" />
                3. High-ROI Strategic Focus
              </span>
              <span className="text-[11px] font-bold text-[#4B3B2B] bg-[#FAF7F2] border border-[#E0D4BD] px-2 py-0.5 rounded">
                TOS Compliant
              </span>
            </div>
            <ul className="space-y-2.5 text-xs text-[#2D2218]">
              {summary?.highLevelRecommendations.map((rec, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-[#FAF7F2] p-3 rounded-xl border border-[#EBE1CD] text-[#2A2016]">
                  <span className="font-bold text-[#8C6221] text-xs mt-0.5">✓</span>
                  <span className="font-medium">{rec}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3.5 pt-2.5 text-[11px] text-[#806E5E] border-t border-[#F2ECE1]">
            Phased 3-stage SOP execution timeline detailed in Full Report.
          </div>
        </div>

        {/* Box 4: Major Risks & Guardrails */}
        <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-5 shadow-sm flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-3.5 pb-2 border-b border-[#F2ECE1]">
              <span className="text-xs font-bold uppercase tracking-wider text-[#1C1510] flex items-center gap-2">
                <ShieldAlert className="w-3.5 h-3.5 text-[#991B1B]" />
                4. Primary Risk Guardrails
              </span>
              <span className="text-[11px] font-bold text-[#991B1B] bg-[#FEF2F2] border border-[#FCA5A5] px-2 py-0.5 rounded">
                Policy Safety
              </span>
            </div>
            <ul className="space-y-2.5 text-xs text-[#2D2218]">
              {summary?.majorRisks.map((risk, idx) => (
                <li key={idx} className="flex items-start gap-2 bg-[#FEF2F2]/60 p-3 rounded-xl border border-[#FCA5A5]/60 text-[#7F1D1D]">
                  <span className="font-bold text-[#DC2626] text-xs mt-0.5">🛡️</span>
                  <span className="font-medium">{risk}</span>
                </li>
              ))}
            </ul>
          </div>
          <div className="mt-3.5 pt-2.5 text-[11px] text-[#806E5E] border-t border-[#F2ECE1]">
            Detailed Amazon Section 3 BSA & review-gating guidelines in Full Report.
          </div>
        </div>
      </div>

      {/* Prominent Paid Unlock Callout Card (Deep Espresso Luxury Card with Gold Accents) */}
      <div className="bg-[#17110C] rounded-2xl p-7 sm:p-9 text-[#FAF7F2] border-2 border-[#C59A3F] shadow-xl relative overflow-hidden">
        {/* Subtle decorative gold sheen */}
        <div className="absolute top-0 right-0 w-80 h-80 bg-gradient-to-bl from-[#D4AF37]/15 via-transparent to-transparent pointer-events-none" />

        <div className="relative z-10 flex flex-col lg:flex-row items-start lg:items-center justify-between gap-6">
          <div className="space-y-2.5 max-w-2xl">
            <div className="inline-flex items-center gap-1.5 bg-[#2B2014] text-[#E6CA65] border border-[#C59A3F]/60 text-xs font-black uppercase tracking-wider px-3 py-1 rounded-md shadow-xs">
              <Lock className="w-3.5 h-3.5 text-[#D4AF37]" />
              <span>FULL AUDIT REPORT — 299৳</span>
            </div>
            <h3 className="text-xl sm:text-2xl font-black text-[#FAF7F2] tracking-tight">
              Unlock the Complete 4-Pillar Amazon FBA Diagnostic Audit & PDF
            </h3>
            <p className="text-xs sm:text-sm text-[#D5C6AA] leading-relaxed">
              Unlock deep-dive root causes, the interactive Seller Central missing data matrix, step-by-step SOP phased implementation checklists, and the certified high-fidelity corporate PDF export for ASIN <strong className="text-[#E6CA65] font-mono">{audit.asin || 'Listing'}</strong>.
            </p>
          </div>

          <div className="flex flex-col sm:flex-row lg:flex-col items-stretch sm:items-center gap-3 w-full lg:w-auto shrink-0">
            <button
              id="btn-unlock-full-audit-action"
              type="button"
              onClick={onUnlockFullReport}
              className="px-8 py-4 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] hover:to-[#C59A3F] text-[#140E09] text-sm font-black rounded-xl shadow-xl hover:shadow-2xl transition flex items-center justify-center gap-2 cursor-pointer border border-[#E6CA65]/40"
            >
              <span>Unlock Full Audit (299৳)</span>
              <ArrowRight className="w-4 h-4 text-[#140E09]" />
            </button>
            <div className="text-[11px] text-[#A89885] text-center font-medium">
              <span>Instant unlock via bKash, Nagad, Card</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
