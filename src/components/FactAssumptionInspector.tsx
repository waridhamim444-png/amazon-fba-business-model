import React, { useState } from 'react';
import { ShieldCheck, AlertCircle, CheckCircle2, FileQuestion, Filter, Search, Edit3 } from 'lucide-react';
import { FBACaseContext } from '../types';

interface FactAssumptionInspectorProps {
  caseContext: FBACaseContext;
  onOpenAdvisor: (prompt: string) => void;
}

export const FactAssumptionInspector: React.FC<FactAssumptionInspectorProps> = ({
  caseContext,
  onOpenAdvisor,
}) => {
  const [filter, setFilter] = useState<'all' | 'facts' | 'assumptions' | 'unverified'>('all');

  const asinDisplay = caseContext.asin || 'UNASSIGNED';

  const ledgerItems = [
    {
      id: 'f-1',
      type: 'VERIFIED_FACT',
      statement: `Target ASIN under review is "${asinDisplay}".`,
      evidence: caseContext.asin
        ? 'Explicitly confirmed in case setup as the primary listing identifier.'
        : 'Pending confirmation by seller.',
      verificationStatus: caseContext.asin ? 'VERIFIED' : 'PENDING',
      actionableAdvice: 'Use ASIN for indexing, catalog lookup, and Seller Central inventory tracking.'
    },
    {
      id: 'f-2',
      type: 'VERIFIED_FACT',
      statement: `Target Marketplace is "${caseContext.marketplace}" (${caseContext.marketplace === 'USA' ? 'Amazon.com' : `Amazon ${caseContext.marketplace}`}).`,
      evidence: 'Confirmed in marketplace selection.',
      verificationStatus: 'VERIFIED',
      actionableAdvice: 'Subject to regional Federal Trade Commission / consumer endorsement guides and Amazon Section 3 TOS.'
    },
    {
      id: 'f-3',
      type: 'VERIFIED_FACT',
      statement: caseContext.customerProblem
        ? `Seller reported problem: "${caseContext.customerProblem}"`
        : 'No specific customer problem statement entered yet.',
      evidence: 'Direct problem reported by the seller.',
      verificationStatus: caseContext.customerProblem ? 'VERIFIED' : 'PENDING',
      actionableAdvice: 'Audit scope is strictly bounded to solving this specific symptom without hallucinating unconfirmed metrics.'
    },
    {
      id: 'a-1',
      type: 'ASSUMPTION',
      statement: 'Competitor listing has an earlier launch date and longer sales history.',
      evidence: 'Logical hypothesis; Amazon review counts compound over lifetime orders. Needs Seller confirmation.',
      verificationStatus: 'NEEDS_VERIFICATION',
      actionableAdvice: 'Verify launch date on Keepa or CamelCamelCamel.'
    },
    {
      id: 'a-2',
      type: 'ASSUMPTION',
      statement: 'Competitor has higher daily unit sales volume fueling higher organic review velocity.',
      evidence: 'Standard Amazon review mathematical correlation: review velocity = monthly units * review rate %.',
      verificationStatus: 'NEEDS_VERIFICATION',
      actionableAdvice: 'Compare estimated BSR or Search Query Performance market share.'
    },
    {
      id: 'a-3',
      type: 'ASSUMPTION',
      statement: 'Competitor utilized Amazon Vine to get their first 30 reviews with green badges.',
      evidence: 'Standard launch SOP for brand-registered sellers in US marketplace.',
      verificationStatus: 'NEEDS_VERIFICATION',
      actionableAdvice: 'Inspect competitor listing reviews for the green "Vine Customer Review of Free Product" badge.'
    },
    {
      id: 'a-4',
      type: 'ASSUMPTION',
      statement: 'Competitor may be pooling reviews across multiple child variations (parent-child family).',
      evidence: 'Common Amazon listing architecture where colors/sizes share review aggregates.',
      verificationStatus: 'NEEDS_VERIFICATION',
      actionableAdvice: 'Check dropdown variations on competitor product detail page.'
    },
    {
      id: 'm-1',
      type: 'MISSING_DATA',
      statement: `Exact Monthly Unit Volume and Revenue for ASIN ${asinDisplay}.`,
      evidence: 'Not provided in initial prompt. Never hallucinated or assumed.',
      verificationStatus: 'UNAVAILABLE_WITHOUT_REPORT',
      actionableAdvice: 'Extract from Seller Central > Business Reports > Detail Page Sales & Traffic.'
    },
    {
      id: 'm-2',
      type: 'MISSING_DATA',
      statement: `Unit Session Percentage (Conversion Rate) for ASIN ${asinDisplay}.`,
      evidence: 'Not provided in initial prompt. Crucial for diagnosing conversion bottlenecks.',
      verificationStatus: 'UNAVAILABLE_WITHOUT_REPORT',
      actionableAdvice: 'Check Business Reports By ASIN.'
    },
    {
      id: 'm-3',
      type: 'MISSING_DATA',
      statement: 'Current Star Rating and Exact Numerical Review Count for Both ASINs.',
      evidence: 'Not provided in initial prompt. Prevents calculating exact review parity timeline.',
      verificationStatus: 'UNAVAILABLE_WITHOUT_REPORT',
      actionableAdvice: 'Record live review totals and star rating (e.g. 4.2 vs 4.7) from product page.'
    }
  ];

  const filteredItems = ledgerItems.filter((item) => {
    if (filter === 'facts') return item.type === 'VERIFIED_FACT';
    if (filter === 'assumptions') return item.type === 'ASSUMPTION';
    if (filter === 'unverified') return item.type === 'MISSING_DATA';
    return true;
  });

  return (
    <div className="space-y-6">
      {/* Header Card */}
      <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-6 sm:p-7 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#EBE1CD]">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <ShieldCheck className="w-5 h-5 text-[#8C6221]" />
              <h3 className="text-base sm:text-lg font-bold text-[#1C1510]">
                Fact vs. Assumption Verification Ledger
              </h3>
            </div>
            <p className="text-xs text-[#6B5A4B]">
              Zero tolerance for hallucination. Every statement is categorized as verified evidence, hypothesis, or missing Seller Central data.
            </p>
          </div>

          <span className="self-start sm:self-auto px-3 py-1 text-xs font-bold bg-[#FAF4EB] text-[#7A5318] border border-[#DFCBB0] rounded-lg">
            Anti-Hallucination Protocol Active
          </span>
        </div>

        {/* Filter Pills */}
        <div className="flex flex-wrap items-center gap-2 mt-5">
          <button
            onClick={() => setFilter('all')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors cursor-pointer ${
              filter === 'all'
                ? 'bg-[#1C1510] text-[#E6CA65] border border-[#C59A3F]/40 shadow-xs'
                : 'bg-[#FAF7F2] text-[#6B5A4B] hover:text-[#1C1510] border border-[#E0D4BD]'
            }`}
          >
            All Ledger Items ({ledgerItems.length})
          </button>
          <button
            onClick={() => setFilter('facts')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
              filter === 'facts'
                ? 'bg-[#1C1510] text-[#E6CA65] border border-[#C59A3F]/40 shadow-xs'
                : 'bg-[#FAF4EB] text-[#7A5318] hover:bg-[#F2E5D0] border border-[#DFCBB0]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#C59A3F]" />
            Verified Facts (3)
          </button>
          <button
            onClick={() => setFilter('assumptions')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
              filter === 'assumptions'
                ? 'bg-[#1C1510] text-[#E6CA65] border border-[#C59A3F]/40 shadow-xs'
                : 'bg-[#FAF4EB] text-[#7A5318] hover:bg-[#F2E5D0] border border-[#DFCBB0]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#C59A3F]" />
            Hypotheses / Assumptions (4)
          </button>
          <button
            onClick={() => setFilter('unverified')}
            className={`px-3.5 py-1.5 text-xs font-bold rounded-lg transition-colors flex items-center gap-1.5 cursor-pointer ${
              filter === 'unverified'
                ? 'bg-[#1C1510] text-[#E6CA65] border border-[#C59A3F]/40 shadow-xs'
                : 'bg-[#FAF7F2] text-[#6B5A4B] hover:bg-[#EBE1CD] border border-[#E0D4BD]'
            }`}
          >
            <span className="w-2 h-2 rounded-full bg-[#8A7A6B]" />
            Missing Data Points (3)
          </button>
        </div>
      </div>

      {/* Ledger Table */}
      <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs sm:text-sm">
            <thead className="bg-[#1C1510] text-[#D5C6AA] font-bold uppercase text-[11px] tracking-wider border-b border-[#382B1E]">
              <tr>
                <th className="py-3.5 px-4 sm:px-6">Status & Type</th>
                <th className="py-3.5 px-4 sm:px-6">Statement / Claim</th>
                <th className="py-3.5 px-4 sm:px-6">Evidence / Verification Basis</th>
                <th className="py-3.5 px-4 sm:px-6">Strategic Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#EBE1CD] bg-white">
              {filteredItems.map((item) => (
                <tr key={item.id} className="hover:bg-[#FAF6EE] transition-colors">
                  <td className="py-4 px-4 sm:px-6 whitespace-nowrap align-top">
                    {item.type === 'VERIFIED_FACT' && (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-[#FAF4EB] text-[#7A5318] border border-[#DFCBB0]">
                        <CheckCircle2 className="w-3.5 h-3.5 mr-1 text-[#8C6221]" />
                        VERIFIED FACT
                      </span>
                    )}
                    {item.type === 'ASSUMPTION' && (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-[#FAF4EB] text-[#8C6221] border border-[#C59A3F]/50">
                        <AlertCircle className="w-3.5 h-3.5 mr-1 text-[#C59A3F]" />
                        ASSUMPTION
                      </span>
                    )}
                    {item.type === 'MISSING_DATA' && (
                      <span className="inline-flex items-center px-2.5 py-1 rounded-md text-xs font-bold bg-[#FAF7F2] text-[#6B5A4B] border border-[#E0D4BD]">
                        <FileQuestion className="w-3.5 h-3.5 mr-1 text-[#8A7A6B]" />
                        MISSING DATA
                      </span>
                    )}
                  </td>
                  <td className="py-4 px-4 sm:px-6 font-bold text-[#1C1510] align-top max-w-xs sm:max-w-sm leading-relaxed">
                    {item.statement}
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-[#4A3C2F] text-xs align-top max-w-xs leading-relaxed">
                    {item.evidence}
                  </td>
                  <td className="py-4 px-4 sm:px-6 text-xs align-top">
                    <span className="text-[#3D2B13] block mb-1.5 font-semibold leading-relaxed">
                      {item.actionableAdvice}
                    </span>
                    <button
                      onClick={() =>
                        onOpenAdvisor(
                          `Can you help me verify or take action on this statement: "${item.statement}" for ASIN ${asinDisplay}?`
                        )
                      }
                      className="text-[11px] font-bold text-[#8C6221] hover:text-[#5E3F0E] hover:underline cursor-pointer"
                    >
                      Consult Advisor →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
