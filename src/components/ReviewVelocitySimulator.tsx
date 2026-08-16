import React, { useState } from 'react';
import { Calculator, TrendingUp, Sparkles, AlertCircle, ArrowRight, ShieldCheck } from 'lucide-react';
import { SimulatorState } from '../types';

export const ReviewVelocitySimulator: React.FC = () => {
  const [params, setParams] = useState<SimulatorState>({
    currentReviews: 12,
    competitorReviews: 180,
    monthlyOrders: 250,
    organicReviewRate: 1.2, // 1.2%
    enableRequestReviewAPI: true, // +0.8%
    vineUnitsEnrolled: 30, // up to 30 reviews
    averageSalePrice: 29.99,
  });

  // Calculations
  const effectiveReviewRatePercent =
    params.organicReviewRate + (params.enableRequestReviewAPI ? 0.8 : 0.0);
  const organicReviewsPerMonth = (params.monthlyOrders * (effectiveReviewRatePercent / 100));

  // Estimated vine yield (~80% of enrolled units leave reviews)
  const estimatedVineReviews = Math.round(params.vineUnitsEnrolled * 0.85);

  // Remaining review gap
  const initialReviewGap = Math.max(0, params.competitorReviews - params.currentReviews);
  const gapAfterVine = Math.max(0, initialReviewGap - estimatedVineReviews);

  // Months to catch up
  const monthsToCatchUp =
    organicReviewsPerMonth > 0 ? (gapAfterVine / organicReviewsPerMonth).toFixed(1) : '∞';

  // Projection milestones
  const projection3Months = Math.round(
    params.currentReviews + estimatedVineReviews + organicReviewsPerMonth * 3
  );
  const projection6Months = Math.round(
    params.currentReviews + estimatedVineReviews + organicReviewsPerMonth * 6
  );
  const projection12Months = Math.round(
    params.currentReviews + estimatedVineReviews + organicReviewsPerMonth * 12
  );

  return (
    <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-6 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#EBE1CD]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <Calculator className="w-5 h-5 text-[#8C6221]" />
            <h3 className="text-base sm:text-lg font-bold text-[#1C1510]">
              Review Velocity & Amazon Vine Feasibility Simulator
            </h3>
          </div>
          <p className="text-xs text-[#6B5A4B]">
            Simulate realistic, compliant review generation timelines based on unit sales velocity, Vine enrollment, and automated review requests.
          </p>
        </div>
        <span className="self-start sm:self-auto px-3 py-1 text-xs font-bold bg-[#FAF4EB] text-[#7A5318] border border-[#DFCBB0] rounded-lg">
          100% Policy-Safe Model
        </span>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Controls Column */}
        <div className="lg:col-span-6 space-y-4 bg-[#FAF8F4] p-5 sm:p-6 rounded-xl border border-[#E0D4BD]">
          <div className="text-xs font-bold text-[#2A2016] uppercase tracking-wider mb-2 flex items-center gap-1.5">
            <span className="w-1.5 h-3 bg-[#C59A3F] rounded-xs" />
            <span>Simulation Parameters</span>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-bold text-[#2A2016] mb-1">
                Your Current Reviews
              </label>
              <input
                type="number"
                min="0"
                value={params.currentReviews}
                onChange={(e) =>
                  setParams({ ...params, currentReviews: Math.max(0, parseInt(e.target.value) || 0) })
                }
                className="w-full text-xs font-bold bg-white border border-[#D5C7AF] rounded-lg p-2.5 focus:ring-2 focus:ring-[#C59A3F] focus:outline-none text-[#1C1510]"
              />
            </div>
            <div>
              <label className="block text-xs font-bold text-[#2A2016] mb-1">
                Competitor Target
              </label>
              <input
                type="number"
                min="1"
                value={params.competitorReviews}
                onChange={(e) =>
                  setParams({ ...params, competitorReviews: Math.max(1, parseInt(e.target.value) || 1) })
                }
                className="w-full text-xs font-bold bg-white border border-[#D5C7AF] rounded-lg p-2.5 focus:ring-2 focus:ring-[#C59A3F] focus:outline-none text-[#1C1510]"
              />
            </div>
          </div>

          <div>
            <div className="flex justify-between text-xs font-bold text-[#2A2016] mb-1.5">
              <span>Monthly Order Volume (Units)</span>
              <span className="text-[#8C6221] font-black">{params.monthlyOrders} units/mo</span>
            </div>
            <input
              type="range"
              min="20"
              max="2000"
              step="10"
              value={params.monthlyOrders}
              onChange={(e) => setParams({ ...params, monthlyOrders: parseInt(e.target.value) })}
              className="w-full accent-[#C59A3F]"
            />
            <div className="flex justify-between text-[10px] text-[#806E5E] font-medium mt-1">
              <span>20 (Low)</span>
              <span>500 (Medium)</span>
              <span>2,000 (High Velocity)</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <div>
              <label className="block text-xs font-bold text-[#2A2016] mb-1">
                Organic Review Rate (%)
              </label>
              <select
                value={params.organicReviewRate}
                onChange={(e) =>
                  setParams({ ...params, organicReviewRate: parseFloat(e.target.value) })
                }
                className="w-full text-xs font-bold bg-white border border-[#D5C7AF] rounded-lg p-2 focus:ring-2 focus:ring-[#C59A3F] focus:outline-none text-[#1C1510]"
              >
                <option value="0.8">0.8% (Conservative/Commodity)</option>
                <option value="1.2">1.2% (Amazon Standard Average)</option>
                <option value="1.8">1.8% (High-Emotion/Gift Product)</option>
                <option value="2.5">2.5% (Exceptional Experience)</option>
              </select>
            </div>

            <div>
              <label className="block text-xs font-bold text-[#2A2016] mb-1">
                Amazon Vine Enrollment
              </label>
              <select
                value={params.vineUnitsEnrolled}
                onChange={(e) =>
                  setParams({ ...params, vineUnitsEnrolled: parseInt(e.target.value) })
                }
                className="w-full text-xs font-bold bg-white border border-[#D5C7AF] rounded-lg p-2 focus:ring-2 focus:ring-[#C59A3F] focus:outline-none text-[#1C1510]"
              >
                <option value="0">None (0 units - $0 fee)</option>
                <option value="2">2 units (Free Tier - $0 fee)</option>
                <option value="10">10 units ($75 Amazon fee)</option>
                <option value="30">30 units ($200 Amazon fee - Recommended)</option>
              </select>
            </div>
          </div>

          <div className="pt-3 border-t border-[#EBE1CD]">
            <label className="flex items-center gap-2 cursor-pointer">
              <input
                type="checkbox"
                checked={params.enableRequestReviewAPI}
                onChange={(e) =>
                  setParams({ ...params, enableRequestReviewAPI: e.target.checked })
                }
                className="w-4 h-4 accent-[#C59A3F] rounded-sm focus:ring-[#C59A3F]"
              />
              <span className="text-xs text-[#1C1510] font-bold">
                Automate Amazon "Request a Review" Button (+0.8% review rate lift)
              </span>
            </label>
            <p className="text-[11px] text-[#6B5A4B] mt-1 ml-6 leading-relaxed">
              Dispatches native 1-click Amazon rating requests between 5 and 30 days post-delivery.
            </p>
          </div>
        </div>

        {/* Results & Projections Column */}
        <div className="lg:col-span-6 flex flex-col justify-between space-y-4">
          {/* Key Metric Badges */}
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            <div className="bg-[#FAF4EB] border border-[#DFCBB0] rounded-xl p-3.5 text-center">
              <span className="text-[11px] font-bold text-[#4B3410] uppercase block mb-0.5">
                Effective Review Rate
              </span>
              <span className="text-xl font-black text-[#1C1510]">
                {effectiveReviewRatePercent.toFixed(1)}%
              </span>
              <span className="text-[10px] text-[#7A5318] block mt-0.5 font-semibold">
                of total buyers
              </span>
            </div>

            <div className="bg-[#FAF4EB] border border-[#DFCBB0] rounded-xl p-3.5 text-center">
              <span className="text-[11px] font-bold text-[#4B3410] uppercase block mb-0.5">
                Monthly New Reviews
              </span>
              <span className="text-xl font-black text-[#1C1510]">
                +{organicReviewsPerMonth.toFixed(1)}
              </span>
              <span className="text-[10px] text-[#7A5318] block mt-0.5 font-semibold">
                organic reviews/mo
              </span>
            </div>

            <div className="bg-[#FAF4EB] border border-[#DFCBB0] rounded-xl p-3.5 text-center col-span-2 sm:col-span-1">
              <span className="text-[11px] font-bold text-[#4B3410] uppercase block mb-0.5">
                Estimated Vine Yield
              </span>
              <span className="text-xl font-black text-[#8C6221]">
                +{estimatedVineReviews}
              </span>
              <span className="text-[10px] text-[#7A5318] block mt-0.5 font-semibold">
                in 3–6 weeks
              </span>
            </div>
          </div>

          {/* Timeline to Target Review Count (Deep Espresso Card) */}
          <div className="bg-[#17110C] text-[#FAF7F2] rounded-2xl p-5 sm:p-6 border border-[#382B1E] shadow-md">
            <div className="flex items-center justify-between mb-2">
              <span className="text-xs font-bold text-[#E6CA65] uppercase tracking-wider">
                Trajectory to Close Gap ({initialReviewGap} reviews behind)
              </span>
              <span className="text-xs bg-[#241A13] px-2.5 py-0.5 rounded font-mono text-[#D5C6AA] border border-[#382B1E]">
                Target: {params.competitorReviews}
              </span>
            </div>

            <div className="text-2xl font-black text-[#FAF7F2] flex items-baseline gap-2">
              <span className="text-[#E6CA65]">{monthsToCatchUp} Months</span>
              <span className="text-xs font-normal text-[#A89885]">
                to match competitor review volume
              </span>
            </div>

            {/* Trajectory Milestone Bars */}
            <div className="mt-4 pt-4 border-t border-[#2E2218] space-y-2.5 text-xs">
              <div className="flex justify-between items-center text-[#D5C6AA]">
                <span>In 3 Months (with Vine):</span>
                <span className="font-bold text-[#E6CA65]">{projection3Months} Reviews</span>
              </div>
              <div className="w-full bg-[#241A13] rounded-full h-2 overflow-hidden border border-[#382B1E]">
                <div
                  className="bg-gradient-to-r from-[#D4AF37] to-[#B3872F] h-2 rounded-full"
                  style={{
                    width: `${Math.min(100, (projection3Months / params.competitorReviews) * 100)}%`,
                  }}
                />
              </div>

              <div className="flex justify-between items-center text-[#D5C6AA] pt-1">
                <span>In 6 Months:</span>
                <span className="font-bold text-[#E6CA65]">{projection6Months} Reviews</span>
              </div>
              <div className="w-full bg-[#241A13] rounded-full h-2 overflow-hidden border border-[#382B1E]">
                <div
                  className="bg-gradient-to-r from-[#D4AF37] to-[#B3872F] h-2 rounded-full"
                  style={{
                    width: `${Math.min(100, (projection6Months / params.competitorReviews) * 100)}%`,
                  }}
                />
              </div>

              <div className="flex justify-between items-center text-[#D5C6AA] pt-1">
                <span>In 12 Months:</span>
                <span className="font-bold text-[#E6CA65]">{projection12Months} Reviews</span>
              </div>
              <div className="w-full bg-[#241A13] rounded-full h-2 overflow-hidden border border-[#382B1E]">
                <div
                  className="bg-gradient-to-r from-[#D4AF37] to-[#B3872F] h-2 rounded-full"
                  style={{
                    width: `${Math.min(100, (projection12Months / params.competitorReviews) * 100)}%`,
                  }}
                />
              </div>
            </div>
          </div>

          <div className="p-3.5 bg-[#FAF4EB] border border-[#DFCBB0] rounded-xl text-xs text-[#3D2B13] flex items-start gap-2.5">
            <ShieldCheck className="w-4 h-4 text-[#8C6221] shrink-0 mt-0.5" />
            <div>
              <strong className="block font-bold text-[#1C1510] mb-0.5">Strategic Advisory Note:</strong>
              Do not chase competitor review parity by breaking Amazon TOS. Leveraging Vine for the first 30 reviews combined with optimized PPC and Request-a-Review automation creates sustainable, compound review momentum.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
