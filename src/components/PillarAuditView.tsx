import React, { useState } from 'react';
import {
  HelpCircle,
  FileQuestion,
  Lightbulb,
  AlertTriangle,
  CheckCircle2,
  ExternalLink,
  ChevronDown,
  ChevronUp,
  Shield,
  Layers,
  TrendingUp,
  Check,
  Edit3,
  Clock,
  Sparkles,
  Lock
} from 'lucide-react';
import {
  AuditItem,
  MissingMetricItem,
  RecommendationStep,
  RiskVerificationItem,
  FBACaseContext
} from '../types';

interface PillarAuditViewProps {
  possibleCauses: AuditItem[];
  missingMetrics: MissingMetricItem[];
  recommendations: RecommendationStep[];
  risks: RiskVerificationItem[];
  caseContext: FBACaseContext;
  onUpdateMissingMetric: (id: string, value: string) => void;
  onOpenAdvisorWithPrompt: (prompt: string) => void;
}

export const PillarAuditView: React.FC<PillarAuditViewProps> = ({
  possibleCauses,
  missingMetrics,
  recommendations,
  risks,
  caseContext,
  onUpdateMissingMetric,
  onOpenAdvisorWithPrompt,
}) => {
  const [activeSection, setActiveSection] = useState<'all' | 'causes' | 'missing' | 'recommendations' | 'risks'>('all');
  const [expandedSOPs, setExpandedSOPs] = useState<Record<string, boolean>>({
    'rec-1': true,
    'rec-2': true,
  });
  const [editingMetricId, setEditingMetricId] = useState<string | null>(null);
  const [tempMetricValue, setTempMetricValue] = useState<string>('');

  const toggleSOP = (id: string) => {
    setExpandedSOPs((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleStartEdit = (metric: MissingMetricItem) => {
    setEditingMetricId(metric.id);
    setTempMetricValue(metric.userValue || '');
  };

  const handleSaveEdit = (id: string) => {
    onUpdateMissingMetric(id, tempMetricValue);
    setEditingMetricId(null);
  };

  return (
    <div className="space-y-7">
      {/* If empty state after reset */}
      {possibleCauses.length === 0 && recommendations.length === 0 ? (
        <div className="bg-[#FFFFFF] border border-dashed border-[#DFCBB0] rounded-2xl p-8 sm:p-12 text-center shadow-xs">
          <div className="w-12 h-12 rounded-2xl bg-[#FAF4EB] border border-[#DFCBB0] flex items-center justify-center mx-auto text-[#C59A3F] mb-4">
            <Sparkles className="w-6 h-6" />
          </div>
          <h3 className="text-base font-bold text-[#1C1510] mb-1">
            Fresh Case Ready for Diagnostic
          </h3>
          <p className="text-xs sm:text-sm text-[#6B5A4B] max-w-md mx-auto mb-6">
            The previous case was cleared. Configure your target ASIN and problem statement in the intake box above, or run a diagnostic on one of our pre-built benchmark cases.
          </p>
          <button
            onClick={() => {
              window.scrollTo({ top: 0, behavior: 'smooth' });
            }}
            className="inline-flex items-center px-4 py-2 text-xs font-bold text-[#140E09] bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] rounded-xl shadow-xs transition-colors cursor-pointer border border-[#E6CA65]/30"
          >
            <Edit3 className="w-3.5 h-3.5 mr-1.5" />
            Set Up Case & Run Diagnostic
          </button>
        </div>
      ) : (
        <>
          {/* Section Quick Jump Filter (Espresso & Gold Badges) */}
          <div className="flex flex-wrap items-center gap-1.5 p-1.5 bg-[#FFFFFF] rounded-xl border border-[#E0D4BD] shadow-2xs">
            <button
              onClick={() => setActiveSection('all')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                activeSection === 'all'
                  ? 'bg-[#1C1510] text-[#E6CA65] shadow-xs border border-[#C59A3F]/40'
                  : 'text-[#6B5A4B] hover:text-[#1C1510] hover:bg-[#FAF7F2]'
              }`}
            >
              Full 4-Pillar Diagnostic
            </button>
            <button
              onClick={() => setActiveSection('causes')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSection === 'causes'
                  ? 'bg-[#1C1510] text-[#E6CA65] shadow-xs border border-[#C59A3F]/40'
                  : 'text-[#6B5A4B] hover:text-[#1C1510] hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#C59A3F]" />
              1. Root Causes ({possibleCauses.length})
            </button>
            <button
              onClick={() => setActiveSection('missing')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSection === 'missing'
                  ? 'bg-[#1C1510] text-[#E6CA65] shadow-xs border border-[#C59A3F]/40'
                  : 'text-[#6B5A4B] hover:text-[#1C1510] hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#C59A3F]" />
              2. Information Missing ({missingMetrics.length})
            </button>
            <button
              onClick={() => setActiveSection('recommendations')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSection === 'recommendations'
                  ? 'bg-[#1C1510] text-[#E6CA65] shadow-xs border border-[#C59A3F]/40'
                  : 'text-[#6B5A4B] hover:text-[#1C1510] hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#C59A3F]" />
              3. Practical Recommendations ({recommendations.length})
            </button>
            <button
              onClick={() => setActiveSection('risks')}
              className={`px-3.5 py-2 text-xs font-bold rounded-lg transition-all flex items-center gap-1.5 cursor-pointer ${
                activeSection === 'risks'
                  ? 'bg-[#1C1510] text-[#E6CA65] shadow-xs border border-[#C59A3F]/40'
                  : 'text-[#6B5A4B] hover:text-[#1C1510] hover:bg-[#FAF7F2]'
              }`}
            >
              <span className="w-2 h-2 rounded-full bg-[#991B1B]" />
              4. Risks & Verification ({risks.length})
            </button>
          </div>

          {/* PILLAR 1: POSSIBLE CAUSES */}
          {(activeSection === 'all' || activeSection === 'causes') && (
            <section id="pillar-causes" className="bg-[#FFFFFF] rounded-2xl border border-[#E0D4BD] p-6 sm:p-7 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#EBE1CD]">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-xl bg-[#241A13] text-[#E6CA65] border border-[#C59A3F]/40 text-xs font-extrabold flex items-center justify-center">
                      1
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-[#1C1510]">
                      Possible Causes (Root Cause Diagnostics)
                    </h3>
                  </div>
                  <p className="text-xs text-[#6B5A4B] mt-1">
                    Marketplace mechanics explaining why a competitor's listing accumulated significantly more reviews.
                  </p>
                </div>
                <span className="self-start sm:self-auto px-3 py-1 text-xs font-bold bg-[#FAF4EB] text-[#7A5318] border border-[#DFCBB0] rounded-lg">
                  {possibleCauses.length} Strategic Hypotheses Evaluated
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {possibleCauses.map((cause) => (
                  <div
                    key={cause.id}
                    className="border border-[#E0D4BD] rounded-xl p-5 hover:border-[#C59A3F]/60 transition-colors bg-[#FAF8F4] flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="px-2 py-0.5 text-xs font-bold rounded-md bg-[#FFFFFF] border border-[#E0D4BD] text-[#3D2B13]">
                          {cause.category}
                        </span>
                        <span
                          className={`px-2 py-0.5 text-xs font-bold rounded-md ${
                            cause.impactLevel === 'CRITICAL'
                              ? 'bg-[#FEF2F2] text-[#991B1B] border border-[#FCA5A5]'
                              : cause.impactLevel === 'HIGH'
                              ? 'bg-[#FAF4EB] text-[#7A5318] border border-[#DFCBB0]'
                              : 'bg-[#FAF7F2] text-[#6B5A4B] border border-[#E0D4BD]'
                          }`}
                        >
                          {cause.impactLevel} Impact
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-[#1C1510] mb-2 flex items-center gap-1.5">
                        {cause.title}
                      </h4>

                      <p className="text-xs text-[#4A3C2F] leading-relaxed mb-3.5">
                        {cause.description}
                      </p>
                    </div>

                    <div className="pt-3.5 border-t border-[#EBE1CD] space-y-2">
                      <div className="text-xs text-[#6B5A4B] flex items-start gap-1">
                        <span className="font-bold text-[#1C1510] shrink-0">Rationale:</span>
                        <span>{cause.sourceOrRationale}</span>
                      </div>
                      {cause.actionableStep && (
                        <div className="text-xs text-[#4A310E] bg-[#FAF4EB] p-2.5 rounded-lg border border-[#DFCBB0] flex items-start gap-1.5">
                          <span className="font-bold text-[#8C6221] shrink-0">Verification Protocol:</span>
                          <span className="font-medium">{cause.actionableStep}</span>
                        </div>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}

          {/* PILLAR 2: WHAT INFORMATION IS MISSING */}
          {(activeSection === 'all' || activeSection === 'missing') && (
            <section id="pillar-missing" className="bg-[#FFFFFF] rounded-2xl border border-[#E0D4BD] p-6 sm:p-7 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#EBE1CD]">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-xl bg-[#241A13] text-[#E6CA65] border border-[#C59A3F]/40 text-xs font-extrabold flex items-center justify-center">
                      2
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-[#1C1510]">
                      What Information is Missing (Required Seller Data)
                    </h3>
                  </div>
                  <p className="text-xs text-[#6B5A4B] mt-1">
                    To deliver a definitive numerical strategy, the following Seller Central reports & metrics must be verified.
                  </p>
                </div>
                <div className="text-xs text-[#7A5318] bg-[#FAF4EB] px-3 py-1.5 rounded-lg border border-[#DFCBB0] font-bold">
                  Anti-Hallucination Guard: {missingMetrics.filter((m) => !m.userValue).length} Unconfirmed Metrics
                </div>
              </div>

              <div className="overflow-x-auto rounded-xl border border-[#E0D4BD]">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#382B1E] bg-[#1C1510] text-[#D5C6AA] font-bold uppercase tracking-wider text-[11px]">
                      <th className="py-3 px-4">Metric & Priority</th>
                      <th className="py-3 px-4">Where to Find in Seller Central</th>
                      <th className="py-3 px-4">Strategic Impact</th>
                      <th className="py-3 px-4 w-48">Your Actual Data (Optional)</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#EBE1CD] text-xs bg-white">
                    {missingMetrics.map((metric) => (
                      <tr key={metric.id} className="hover:bg-[#FAF6EE] transition-colors">
                        <td className="py-3.5 px-4 align-top">
                          <div className="font-bold text-[#1C1510] mb-1">{metric.metricName}</div>
                          <span
                            className={`inline-block px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider ${
                              metric.priority === 'CRITICAL'
                                ? 'bg-[#FEF2F2] text-[#991B1B] border border-[#FCA5A5]'
                                : metric.priority === 'HIGH'
                                ? 'bg-[#FAF4EB] text-[#7A5318] border border-[#DFCBB0]'
                                : 'bg-[#FAF7F2] text-[#6B5A4B] border border-[#E0D4BD]'
                            }`}
                          >
                            {metric.priority}
                          </span>
                        </td>
                        <td className="py-3.5 px-4 align-top font-mono text-[#3D2B13] bg-[#FAF8F4]">
                          {metric.sellerCentralLocation}
                        </td>
                        <td className="py-3.5 px-4 align-top text-[#4A3C2F] leading-relaxed">
                          {metric.whyItMatters}
                        </td>
                        <td className="py-3.5 px-4 align-top">
                          {editingMetricId === metric.id ? (
                            <div className="space-y-1.5">
                              <input
                                type="text"
                                value={tempMetricValue}
                                onChange={(e) => setTempMetricValue(e.target.value)}
                                placeholder="e.g. 450 units/mo, 14% CVR"
                                className="w-full text-xs border border-[#C59A3F] rounded-md p-1.5 focus:outline-hidden focus:ring-1 focus:ring-[#C59A3F] bg-white text-[#1C1510]"
                                autoFocus
                              />
                              <div className="flex gap-1">
                                <button
                                  onClick={() => handleSaveEdit(metric.id)}
                                  className="px-2.5 py-1 bg-[#1C1510] text-[#E6CA65] rounded-md text-[10px] font-bold border border-[#C59A3F]/50 flex items-center cursor-pointer"
                                >
                                  <Check className="w-3 h-3 mr-1" />
                                  Save
                                </button>
                                <button
                                  onClick={() => setEditingMetricId(null)}
                                  className="px-2 py-1 bg-[#FAF7F2] text-[#6B5A4B] rounded-md text-[10px] hover:bg-[#EBE1CD] cursor-pointer"
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          ) : (
                            <div className="flex items-center justify-between group">
                              {metric.userValue ? (
                                <span className="font-bold text-[#1C1510] bg-[#FAF4EB] px-2 py-1 rounded-md border border-[#C59A3F]/50">
                                  {metric.userValue}
                                </span>
                              ) : (
                                <span className="text-[#A89885] italic">Not provided</span>
                              )}
                              <button
                                onClick={() => handleStartEdit(metric)}
                                className="text-[#8C6221] hover:text-[#5E3F0E] opacity-70 group-hover:opacity-100 transition-opacity p-1 cursor-pointer"
                                title="Add your metric"
                              >
                                <Edit3 className="w-3.5 h-3.5" />
                              </button>
                            </div>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </section>
          )}

          {/* PILLAR 3: PRACTICAL RECOMMENDATIONS */}
          {(activeSection === 'all' || activeSection === 'recommendations') && (
            <section id="pillar-recommendations" className="bg-[#FFFFFF] rounded-2xl border border-[#E0D4BD] p-6 sm:p-7 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#EBE1CD]">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-xl bg-[#241A13] text-[#E6CA65] border border-[#C59A3F]/40 text-xs font-extrabold flex items-center justify-center">
                      3
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-[#1C1510]">
                      Practical Recommendations (Step-by-Step Action Plan)
                    </h3>
                  </div>
                  <p className="text-xs text-[#6B5A4B] mt-1">
                    Phased, high-impact strategies to bridge the social proof gap while remaining 100% compliant with Amazon TOS.
                  </p>
                </div>
                <span className="self-start sm:self-auto px-3 py-1 text-xs font-bold bg-[#FAF4EB] text-[#7A5318] border border-[#DFCBB0] rounded-lg">
                  {recommendations.length} Phased Milestones
                </span>
              </div>

              <div className="space-y-4">
                {recommendations.map((rec) => {
                  const isExpanded = expandedSOPs[rec.id];
                  return (
                    <div
                      key={rec.id}
                      className="border border-[#E0D4BD] rounded-xl overflow-hidden hover:border-[#C59A3F]/60 transition-all bg-[#FFFFFF]"
                    >
                      <div className="p-5 sm:p-6 bg-[#FAF8F4]">
                        <div className="flex flex-wrap items-center justify-between gap-2 mb-2.5">
                          <div className="flex items-center gap-2">
                            <span className="px-2.5 py-0.5 text-xs font-bold bg-[#1C1510] text-[#E6CA65] border border-[#C59A3F]/40 rounded-md">
                              {rec.timeframe}
                            </span>
                            <span className="px-2 py-0.5 text-xs font-bold bg-[#FAF4EB] text-[#7A5318] border border-[#DFCBB0] rounded-md">
                              {rec.complianceLevel}
                            </span>
                          </div>
                          <span className="text-xs text-[#6B5A4B] font-medium">
                            Effort: <strong className="text-[#1C1510]">{rec.effort}</strong>
                          </span>
                        </div>

                        <h4 className="text-sm sm:text-base font-bold text-[#1C1510] mb-1.5">
                          {rec.title}
                        </h4>

                        <p className="text-xs sm:text-sm text-[#4A3C2F] mb-3.5 leading-relaxed">
                          {rec.summary}
                        </p>

                        <div className="flex items-center justify-between pt-3.5 border-t border-[#EBE1CD]">
                          <div className="text-xs text-[#7A5318] font-bold flex items-center gap-1.5">
                            <TrendingUp className="w-3.5 h-3.5 text-[#C59A3F]" />
                            <span>Expected Outcome: {rec.expectedImpact}</span>
                          </div>

                          <div className="flex items-center gap-2">
                            <button
                              onClick={() => onOpenAdvisorWithPrompt(`Can you give me a detailed execution plan for "${rec.title}" on ASIN ${caseContext.asin}?`)}
                              className="px-3 py-1.5 text-xs text-[#140E09] bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] rounded-lg font-bold transition-colors flex items-center cursor-pointer border border-[#E6CA65]/30 shadow-2xs"
                            >
                              <Sparkles className="w-3 h-3 mr-1 text-[#140E09]" />
                              Deep Dive with AI
                            </button>
                            <button
                              onClick={() => toggleSOP(rec.id)}
                              className="px-3 py-1.5 text-xs text-[#3D2B13] bg-[#FAF7F2] hover:bg-[#EBE1CD] rounded-lg font-bold transition-colors flex items-center cursor-pointer border border-[#D5C7AF]"
                            >
                              {isExpanded ? 'Hide Steps' : 'View Action Steps'}
                              {isExpanded ? (
                                <ChevronUp className="w-3.5 h-3.5 ml-1" />
                              ) : (
                                <ChevronDown className="w-3.5 h-3.5 ml-1" />
                              )}
                            </button>
                          </div>
                        </div>
                      </div>

                      {/* Collapsible Action Steps SOP */}
                      {isExpanded && (
                        <div className="bg-[#FAF4EB] p-5 border-t border-[#E0D4BD]">
                          <div className="text-xs font-bold text-[#4B3410] uppercase tracking-wider mb-2.5 flex items-center gap-1.5">
                            <span className="w-1.5 h-3.5 bg-[#C59A3F] rounded-xs" />
                            <span>Step-by-Step Standard Operating Procedure (SOP)</span>
                          </div>
                          <ol className="list-decimal list-inside space-y-2 text-xs text-[#2A1E11]">
                            {rec.sopSteps.map((step, idx) => (
                              <li key={idx} className="leading-relaxed font-medium">
                                <span>{step}</span>
                              </li>
                            ))}
                          </ol>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </section>
          )}

          {/* PILLAR 4: RISKS & VERIFICATION */}
          {(activeSection === 'all' || activeSection === 'risks') && (
            <section id="pillar-risks" className="bg-[#FFFFFF] rounded-2xl border border-[#E0D4BD] p-6 sm:p-7 shadow-sm space-y-5">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 pb-4 border-b border-[#EBE1CD]">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span className="w-7 h-7 rounded-xl bg-[#241A13] text-[#E6CA65] border border-[#C59A3F]/40 text-xs font-extrabold flex items-center justify-center">
                      4
                    </span>
                    <h3 className="text-base sm:text-lg font-bold text-[#1C1510]">
                      Risks & Things to Verify (Policy & Financial Safeguards)
                    </h3>
                  </div>
                  <p className="text-xs text-[#6B5A4B] mt-1">
                    Crucial Amazon TOS checkpoints and commercial pitfalls to avoid while pursuing review growth.
                  </p>
                </div>
                <span className="self-start sm:self-auto px-3 py-1 text-xs font-bold bg-[#FEF2F2] text-[#991B1B] border border-[#FCA5A5] rounded-lg">
                  {risks.length} Critical Guardrails
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {risks.map((risk) => (
                  <div
                    key={risk.id}
                    className="border border-[#FCA5A5]/60 bg-[#FEF2F2]/30 rounded-xl p-5 flex flex-col justify-between"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 mb-2.5">
                        <span className="px-2 py-0.5 text-xs font-bold rounded-md bg-[#FEF2F2] text-[#991B1B] border border-[#FCA5A5]">
                          {risk.severity.replace('_', ' ')}
                        </span>
                        <span className="text-[11px] text-[#7F1D1D] font-mono font-semibold">
                          {risk.amazonPolicyReference}
                        </span>
                      </div>

                      <h4 className="text-sm font-bold text-[#1C1510] mb-2">
                        {risk.title}
                      </h4>

                      <p className="text-xs text-[#4A3C2F] leading-relaxed mb-3.5">
                        {risk.dangerExplanation}
                      </p>
                    </div>

                    <div className="space-y-2.5 pt-3.5 border-t border-[#FCA5A5]/50 text-xs">
                      <div className="bg-[#FFFFFF] p-3 rounded-lg border border-[#E0D4BD] text-[#2A2016]">
                        <strong className="text-[#1C1510] block mb-0.5">Verification Checklist:</strong>
                        {risk.howToVerify}
                      </div>
                      <div className="bg-[#FAF4EB] p-3 rounded-lg border border-[#DFCBB0] text-[#3D2B13]">
                        <strong className="text-[#7A5318] block mb-0.5">Safe Compliant Alternative:</strong>
                        {risk.safeAlternative}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </section>
          )}
        </>
      )}
    </div>
  );
};
