import React, { useState, useEffect, useRef } from 'react';
import {
  HelpCircle,
  AlertTriangle,
  CheckCircle2,
  ShieldAlert,
  FileText,
  ArrowRight,
  RefreshCw,
  Sparkles,
  PlusCircle,
  Edit3,
  Loader2,
  Globe,
  Tag,
  Check,
  FileSpreadsheet,
  RotateCcw
} from 'lucide-react';
import { FBACaseContext, MarketplaceCode } from '../types';
import { CASE_PRESETS, CasePreset } from '../data/fbaCaseData';

interface CaseOverviewCardProps {
  caseContext: FBACaseContext;
  hasActiveAnalysis: boolean;
  isAnalyzing: boolean;
  onOpenAdvisor: () => void;
  onFillMissingData: () => void;
  onResetCase: () => void;
  onRunAnalysis: (newContext: FBACaseContext) => void;
  onLoadPreset: (preset: CasePreset) => void;
  missingDataCount: number;
  onOpenAutomatedDataEntry?: () => void;
}

export const CaseOverviewCard: React.FC<CaseOverviewCardProps> = ({
  caseContext,
  hasActiveAnalysis,
  isAnalyzing,
  onOpenAdvisor,
  onFillMissingData,
  onResetCase,
  onRunAnalysis,
  onLoadPreset,
  missingDataCount,
  onOpenAutomatedDataEntry,
}) => {
  const [isEditing, setIsEditing] = useState<boolean>(!hasActiveAnalysis || !caseContext.asin);
  const [inputAsin, setInputAsin] = useState<string>(caseContext.asin || '');
  const [inputMarketplace, setInputMarketplace] = useState<MarketplaceCode>(caseContext.marketplace || 'USA');
  const [inputProblem, setInputProblem] = useState<string>(caseContext.customerProblem || '');
  const [inputCategory, setInputCategory] = useState<string>(caseContext.category || '');

  const asinInputRef = useRef<HTMLInputElement>(null);

  // Sync state whenever caseContext or hasActiveAnalysis changes
  useEffect(() => {
    setInputAsin(caseContext.asin || '');
    setInputMarketplace(caseContext.marketplace || 'USA');
    setInputProblem(caseContext.customerProblem || '');
    setInputCategory(caseContext.category || '');

    if (!hasActiveAnalysis || !caseContext.asin) {
      setIsEditing(true);
    }
  }, [caseContext, hasActiveAnalysis]);

  const handleSubmit = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!inputProblem.trim() && !inputAsin.trim()) return;

    onRunAnalysis({
      ...caseContext,
      asin: inputAsin.trim().toUpperCase() || 'UNASSIGNED_ASIN',
      marketplace: inputMarketplace,
      customerProblem: inputProblem.trim() || 'General Amazon FBA listing performance and review diagnostic.',
      category: inputCategory.trim() || undefined,
    });
    setIsEditing(false);
  };

  const handleSelectPreset = (preset: CasePreset) => {
    setInputAsin(preset.asin);
    setInputMarketplace(preset.marketplace);
    setInputProblem(preset.problem);
    setInputCategory(preset.category);
    onLoadPreset(preset);
    setIsEditing(false);
  };

  const handleStartNewCase = () => {
    setInputAsin('');
    setInputMarketplace('USA');
    setInputProblem('');
    setInputCategory('');
    setIsEditing(true);
    onResetCase();
    setTimeout(() => {
      asinInputRef.current?.focus();
    }, 50);
  };

  const handleClearInputsOnly = () => {
    setInputAsin('');
    setInputProblem('');
    setInputCategory('');
    setInputMarketplace('USA');
    asinInputRef.current?.focus();
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-6 sm:p-7 shadow-sm mb-6 transition-all">
      {/* If in Editing / Intake Mode */}
      {isEditing ? (
        <div>
          {/* Header */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#EBE1CD]">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="px-2.5 py-0.5 text-xs font-bold bg-[#FAF4EB] text-[#7A5318] border border-[#DFCBB0] rounded-md flex items-center gap-1.5 shadow-2xs">
                  <Sparkles className="w-3.5 h-3.5 text-[#C59A3F]" />
                  Case Intake & Problem Definition
                </span>
                <span className="text-xs text-[#7A6959]">
                  Enter any ASIN and problem statement to generate an anti-hallucination diagnostic
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[#1C1510]">
                {caseContext.asin ? 'Edit Case Parameters' : 'Start Fresh Amazon FBA Case Analysis'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              {onOpenAutomatedDataEntry && (
                <button
                  type="button"
                  onClick={onOpenAutomatedDataEntry}
                  className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-[#5E3F0E] bg-[#FAF4EB] hover:bg-[#F2E5D0] border border-[#DFCBB0] rounded-lg transition-colors cursor-pointer"
                  title="Import from Google Sheets / CSV format"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-[#C59A3F]" />
                  Import from CSV / Sheets
                </button>
              )}
              <button
                type="button"
                onClick={handleStartNewCase}
                className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-[#1C1510] bg-[#FAF7F2] hover:bg-[#F2ECE1] border border-[#D5C7AF] rounded-lg transition-colors cursor-pointer"
                title="Start a completely new blank case"
              >
                <PlusCircle className="w-3.5 h-3.5 mr-1.5 text-[#C59A3F]" />
                New Case
              </button>
              {hasActiveAnalysis && caseContext.asin && (
                <button
                  type="button"
                  onClick={() => setIsEditing(false)}
                  className="text-xs font-semibold text-[#6B5A4B] hover:text-[#1C1510] px-3 py-1.5 rounded-lg border border-[#D5C7AF] hover:bg-[#FAF7F2] transition-colors cursor-pointer"
                >
                  Cancel & View Active Case
                </button>
              )}
            </div>
          </div>

          {/* Preset Chips */}
          <div className="mt-5 pt-1">
            <label className="block text-xs font-bold text-[#6B5A4B] uppercase tracking-wider mb-2.5">
              Quick Case Presets (One-Click Setup)
            </label>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
              {CASE_PRESETS.map((preset) => {
                const isCurrent = caseContext.asin === preset.asin && caseContext.customerProblem === preset.problem;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handleSelectPreset(preset)}
                    className={`text-left p-3.5 rounded-xl border text-xs transition-all cursor-pointer ${
                      isCurrent
                        ? 'border-[#C59A3F] bg-[#FAF4EB] text-[#1C1510] shadow-xs ring-1 ring-[#C59A3F]'
                        : 'border-[#E0D4BD] hover:border-[#C59A3F]/60 hover:bg-[#FAF7F2] text-[#3D3023]'
                    }`}
                  >
                    <div className="flex items-center justify-between gap-1 mb-1.5">
                      <span className="font-bold text-[#1C1510] truncate">{preset.name}</span>
                      <span className="px-1.5 py-0.5 text-[10px] font-mono font-bold bg-[#FAF7F2] border border-[#D5C7AF] text-[#4A3B2C] rounded shrink-0">
                        {preset.asin}
                      </span>
                    </div>
                    <span className="inline-block px-1.5 py-0.5 text-[10px] font-semibold bg-[#F0E8D9] text-[#7A5318] rounded mb-2">
                      {preset.badge}
                    </span>
                    <p className="text-[11px] text-[#6B5A4B] line-clamp-2 leading-relaxed">
                      "{preset.problem}"
                    </p>
                  </button>
                );
              })}
            </div>
          </div>

          {/* Custom Input Form */}
          <form onSubmit={handleSubmit} className="mt-5 space-y-4 pt-4 border-t border-[#EBE1CD]">
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              {/* ASIN Input */}
              <div>
                <label className="block text-xs font-bold text-[#2A2016] mb-1.5">
                  Target ASIN (Amazon Standard Identification Number)
                </label>
                <input
                  ref={asinInputRef}
                  type="text"
                  value={inputAsin}
                  onChange={(e) => setInputAsin(e.target.value.toUpperCase())}
                  placeholder="e.g. B08N5WRWNW"
                  maxLength={10}
                  className="w-full text-xs font-mono font-bold uppercase bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] focus:outline-hidden text-[#1C1510]"
                />
                <p className="text-[11px] text-[#806E5E] mt-1">10-character alphanumeric Amazon identifier</p>
              </div>

              {/* Marketplace Selector */}
              <div>
                <label className="block text-xs font-bold text-[#2A2016] mb-1.5">
                  Amazon Marketplace
                </label>
                <select
                  value={inputMarketplace}
                  onChange={(e) => setInputMarketplace(e.target.value as MarketplaceCode)}
                  className="w-full text-xs bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] focus:outline-hidden text-[#1C1510] font-semibold"
                >
                  <option value="USA">Amazon.com (USA)</option>
                  <option value="UK">Amazon.co.uk (United Kingdom)</option>
                  <option value="DE">Amazon.de (Germany)</option>
                  <option value="CA">Amazon.ca (Canada)</option>
                  <option value="JP">Amazon.co.jp (Japan)</option>
                  <option value="AU">Amazon.com.au (Australia)</option>
                </select>
                <p className="text-[11px] text-[#806E5E] mt-1">Sets regional review policy & TOS rules</p>
              </div>

              {/* Product Category (Optional) */}
              <div>
                <label className="block text-xs font-bold text-[#2A2016] mb-1.5">
                  Product Category (Optional)
                </label>
                <input
                  type="text"
                  value={inputCategory}
                  onChange={(e) => setInputCategory(e.target.value)}
                  placeholder="e.g. Home & Kitchen / Electronics"
                  className="w-full text-xs bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl px-3.5 py-2.5 focus:bg-white focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] focus:outline-hidden text-[#1C1510]"
                />
                <p className="text-[11px] text-[#806E5E] mt-1">Helps benchmark standard conversion rates</p>
              </div>
            </div>

            {/* Problem Statement Area */}
            <div>
              <label className="block text-xs font-bold text-[#2A2016] mb-1.5">
                Customer Problem Statement / Diagnostic Goal <span className="text-[#991B1B]">*</span>
              </label>
              <textarea
                value={inputProblem}
                onChange={(e) => setInputProblem(e.target.value)}
                rows={3}
                placeholder="Describe your current listing problem (e.g. 'My competitor has 10x more reviews than my listing, and I want to understand what I can improve compliantly' or 'Our conversion rate dropped after competitor launched low-price variation')..."
                className="w-full text-xs sm:text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl p-3.5 focus:bg-white focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] focus:outline-hidden text-[#1C1510] leading-relaxed"
              />
            </div>

            {/* Form Action Buttons */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2">
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={handleClearInputsOnly}
                  className="inline-flex items-center px-3 py-2 text-xs font-semibold text-[#6B5A4B] hover:text-[#1C1510] bg-[#FAF7F2] hover:bg-[#F2ECE1] border border-[#D5C7AF] rounded-lg transition-colors cursor-pointer"
                >
                  <RotateCcw className="w-3.5 h-3.5 mr-1.5" />
                  Clear Inputs
                </button>
                <button
                  type="button"
                  onClick={handleStartNewCase}
                  className="inline-flex items-center px-3 py-2 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FCA5A5] rounded-lg transition-colors cursor-pointer"
                >
                  <RefreshCw className="w-3.5 h-3.5 mr-1.5 text-[#DC2626]" />
                  Reset Full Case
                </button>
              </div>

              <div className="flex items-center gap-2">
                <button
                  type="submit"
                  disabled={isAnalyzing || (!inputProblem.trim() && !inputAsin.trim())}
                  className="inline-flex items-center px-5 py-2.5 text-xs font-bold text-[#140E09] bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] hover:to-[#C59A3F] rounded-xl shadow-md transition-colors disabled:opacity-40 cursor-pointer disabled:cursor-not-allowed border border-[#E6CA65]/40"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 mr-1.5 animate-spin text-[#140E09]" />
                      Running FBA Diagnostic...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-3.5 h-3.5 mr-1.5 text-[#140E09]" />
                      Run 4-Pillar FBA Diagnostic
                    </>
                  )}
                </button>
              </div>
            </div>
          </form>
        </div>
      ) : (
        /* Active Case Display */
        <div>
          {/* Top Banner / Case Title */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-[#EBE1CD]">
            <div>
              <div className="flex flex-wrap items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 text-xs font-bold bg-[#FAF4EB] text-[#7A5318] border border-[#DFCBB0] rounded-md flex items-center gap-1.5 shadow-2xs">
                  <Check className="w-3.5 h-3.5 text-[#C59A3F]" />
                  Active Case Analysis
                </span>
                <span className="px-2.5 py-0.5 text-xs font-semibold bg-[#FAF7F2] text-[#4A3B2C] border border-[#E0D4BD] rounded-md">
                  Marketplace: {caseContext.marketplace}
                </span>
                <span className="px-2.5 py-0.5 text-xs font-mono font-bold bg-[#241A13] text-[#E6CA65] border border-[#C59A3F]/50 rounded-md">
                  ASIN: {caseContext.asin || 'UNASSIGNED'}
                </span>
              </div>
              <h2 className="text-base sm:text-lg font-bold text-[#1C1510]">
                {caseContext.customerProblem.includes('review')
                  ? 'Competitor Review Gap & Listing Growth Diagnostic'
                  : 'Amazon FBA Root-Cause Problem Diagnostic'}
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleStartNewCase}
                className="inline-flex items-center px-3.5 py-1.5 text-xs font-bold text-[#140E09] bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] rounded-lg shadow-2xs transition-colors cursor-pointer border border-[#E6CA65]/30"
                title="Start a new case with blank inputs"
              >
                <PlusCircle className="w-3.5 h-3.5 mr-1.5 text-[#140E09]" />
                + New Case
              </button>
              <button
                type="button"
                onClick={() => setIsEditing(true)}
                className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-[#3D3023] bg-[#FAF7F2] hover:bg-[#F2ECE1] border border-[#D5C7AF] rounded-lg transition-colors cursor-pointer"
                title="Edit ASIN, Marketplace, or Problem Statement"
              >
                <Edit3 className="w-3.5 h-3.5 mr-1.5 text-[#8C6221]" />
                Edit / Switch ASIN
              </button>
              {onOpenAutomatedDataEntry && (
                <button
                  type="button"
                  onClick={onOpenAutomatedDataEntry}
                  className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-[#5E3F0E] bg-[#FAF4EB] hover:bg-[#F2E5D0] border border-[#DFCBB0] rounded-lg transition-colors cursor-pointer"
                  title="Import cases from Google Sheets / CSV"
                >
                  <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5 text-[#C59A3F]" />
                  Import (CSV)
                </button>
              )}
              <button
                type="button"
                onClick={handleStartNewCase}
                className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-[#991B1B] bg-[#FEF2F2] hover:bg-[#FEE2E2] border border-[#FCA5A5] rounded-lg transition-colors cursor-pointer"
                title="Clear current case and start fresh"
              >
                <RefreshCw className="w-3.5 h-3.5 mr-1.5 text-[#DC2626]" />
                Reset Case
              </button>
              <button
                type="button"
                onClick={onFillMissingData}
                className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-[#3D3023] bg-[#FAF7F2] hover:bg-[#F2ECE1] border border-[#D5C7AF] rounded-lg transition-colors cursor-pointer"
              >
                <FileText className="w-3.5 h-3.5 mr-1.5 text-[#8C6221]" />
                Missing Data ({missingDataCount})
              </button>
              <button
                type="button"
                onClick={onOpenAdvisor}
                className="inline-flex items-center px-3.5 py-1.5 text-xs font-bold text-[#FAF7F2] bg-[#1C1510] hover:bg-[#2E2218] border border-[#C59A3F]/50 rounded-lg shadow-2xs transition-colors cursor-pointer"
              >
                <Sparkles className="w-3.5 h-3.5 mr-1.5 text-[#E6CA65]" />
                <span>AI Advisor</span>
                <ArrowRight className="w-3.5 h-3.5 ml-1 text-[#E6CA65]" />
              </button>
            </div>
          </div>

          {/* Customer Problem Statement */}
          <div className="mt-4 grid grid-cols-1 lg:grid-cols-3 gap-4">
            <div className="lg:col-span-2 bg-[#FAF8F4] border border-[#E0D4BD] rounded-xl p-4">
              <div className="flex items-center justify-between mb-1.5">
                <div className="flex items-center gap-2 text-xs font-bold text-[#7A6959] uppercase tracking-wider">
                  <HelpCircle className="w-4 h-4 text-[#C59A3F]" />
                  Customer Problem Statement
                </div>
                <button
                  type="button"
                  onClick={() => setIsEditing(true)}
                  className="text-xs text-[#8C6221] hover:text-[#5E3F0E] font-bold inline-flex items-center gap-1 hover:underline cursor-pointer"
                >
                  <Edit3 className="w-3 h-3" />
                  Change Problem
                </button>
              </div>
              <p className="text-sm font-semibold text-[#1C1510] italic leading-relaxed">
                "{caseContext.customerProblem}"
              </p>
              <div className="mt-3 pt-3 border-t border-[#EBE1CD] flex flex-wrap items-center gap-2 text-xs text-[#6B5A4B]">
                <span className="font-bold text-[#1C1510]">Diagnostic Scope:</span>
                <span>Identify structural drivers</span>
                <span>•</span>
                <span>Highlight missing Seller Central reports</span>
                <span>•</span>
                <span>Deliver 100% compliant review acceleration strategy</span>
              </div>
            </div>

            {/* Fact vs Assumption Guardrails Policy */}
            <div className="bg-[#FAF4EB] border border-[#DFCBB0] rounded-xl p-4">
              <div className="flex items-center gap-1.5 text-xs font-bold text-[#664612] mb-2">
                <CheckCircle2 className="w-4 h-4 text-[#8C6221] shrink-0" />
                Anti-Hallucination & Policy Protocol
              </div>
              <ul className="text-xs text-[#523A14] space-y-1.5">
                <li className="flex items-start gap-1.5">
                  <span className="text-[#8C6221] font-bold">•</span>
                  <span><strong>Zero Data Invention:</strong> Real sales numbers, BSR, and fees are never assumed without seller reports.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-[#8C6221] font-bold">•</span>
                  <span><strong>Strict Fact Separation:</strong> Clear labels distinguish user-confirmed facts from hypotheses.</span>
                </li>
                <li className="flex items-start gap-1.5">
                  <span className="text-[#8C6221] font-bold">•</span>
                  <span><strong>Zero TOS Tolerance:</strong> Strictly safe compliant Amazon mechanisms (Vine, Request-a-Review).</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
