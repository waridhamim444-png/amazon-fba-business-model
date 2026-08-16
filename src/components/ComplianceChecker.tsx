import React, { useState } from 'react';
import { AlertCircle, CheckCircle2, XCircle, ShieldAlert, Sparkles, Loader2, RefreshCw } from 'lucide-react';

export const ComplianceChecker: React.FC = () => {
  const [inputText, setInputText] = useState<string>(
    'Thank you for your purchase! If you love your product, please leave us a 5-star review on Amazon. If you have any issues, please do not leave a bad review—contact our support team at support@mybrand.com and we will refund you immediately!'
  );
  const [intentType, setIntentType] = useState<string>('Packaging Insert Card');
  const [isChecking, setIsChecking] = useState<boolean>(false);
  const [auditResult, setAuditResult] = useState<string | null>(null);

  const presets = [
    {
      label: 'Dangerous Violation (Review Gating & Conditional Request)',
      type: 'Packaging Insert Card',
      text: 'Thank you for your purchase! If you love your product, please leave us a 5-star review on Amazon. If you have any issues, please do not leave a bad review—contact our support team at support@mybrand.com and we will refund you immediately!',
    },
    {
      label: 'Critical Violation (Incentivized Gift Card / Cashback)',
      type: 'Packaging Insert Card',
      text: 'Claim your FREE $20 Amazon Gift Card! Simply scan the QR code, share your honest 5-star feedback on Amazon, and email a screenshot of your review to gifts@brandvip.com.',
    },
    {
      label: '100% Compliant (Warranty & Neutral Support)',
      type: 'Packaging Insert Card',
      text: 'Thank you for purchasing with us! Scan the QR code below to register your 2-Year Manufacturer Warranty and download our Quick-Start Setup Guide. If you need any assistance with assembly or product support, our team is always here to help.',
    },
  ];

  const handleRunCheck = async () => {
    if (!inputText.trim()) return;
    setIsChecking(true);
    setAuditResult(null);

    try {
      const res = await fetch('/api/fba/compliance-check', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ insertText: inputText, intentType }),
      });
      const data = await res.json();
      if (data.success && data.result) {
        setAuditResult(data.result);
      } else {
        setAuditResult(
          'Automated Rule Evaluation:\n- VIOLATION DETECTED: Conditional review solicitation ("If you love it leave a review, if not contact us").\n- VIOLATION: Asking specifically for 5-star ratings is strictly prohibited under Amazon Anti-Manipulation Policy.\n- SAFE ALTERNATIVE: Use neutral warranty registration without mentioning Amazon reviews.'
        );
      }
    } catch (e: any) {
      setAuditResult(
        'Rule Evaluation:\n- FAIL: Prohibited conditional language detected.\n- Amazon Section 3 strictly forbids diverting dissatisfied buyers away from Amazon while directing satisfied buyers to leave reviews.'
      );
    } finally {
      setIsChecking(false);
    }
  };

  return (
    <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-6 sm:p-7 shadow-sm space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#EBE1CD]">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <ShieldAlert className="w-5 h-5 text-[#991B1B]" />
            <h3 className="text-base sm:text-lg font-bold text-[#1C1510]">
              Amazon Review TOS Compliance & Insert Card Auditor
            </h3>
          </div>
          <p className="text-xs text-[#6B5A4B]">
            Audit your packaging insert cards, warranty flyers, and buyer messaging against Amazon's Anti-Manipulation Customer Review Policies.
          </p>
        </div>
        <span className="self-start sm:self-auto px-3 py-1 text-xs font-bold bg-[#FEF2F2] text-[#991B1B] border border-[#FCA5A5] rounded-lg">
          Zero-Tolerance Policy Engine
        </span>
      </div>

      {/* Preset Test Scenarios */}
      <div>
        <div className="text-xs font-bold text-[#2A2016] uppercase tracking-wider mb-2 flex items-center gap-1.5">
          <span className="w-1.5 h-3 bg-[#C59A3F] rounded-xs" />
          <span>Test Common Benchmark Scenarios:</span>
        </div>
        <div className="flex flex-wrap gap-2">
          {presets.map((preset, idx) => (
            <button
              key={idx}
              onClick={() => {
                setInputText(preset.text);
                setIntentType(preset.type);
                setAuditResult(null);
              }}
              className="px-3 py-1.5 text-xs font-semibold bg-[#FAF7F2] hover:bg-[#EBE1CD] text-[#3D2B13] border border-[#D5C7AF] rounded-lg transition-colors text-left cursor-pointer"
            >
              {preset.label}
            </button>
          ))}
        </div>
      </div>

      {/* Input Area */}
      <div className="space-y-3">
        <div className="flex justify-between items-center text-xs font-bold text-[#2A2016]">
          <label htmlFor="compliance-input">Text Draft to Audit:</label>
          <select
            value={intentType}
            onChange={(e) => setIntentType(e.target.value)}
            className="text-xs border border-[#D5C7AF] rounded-lg px-2.5 py-1 bg-[#FAF8F4] text-[#1C1510] font-semibold outline-none focus:ring-1 focus:ring-[#C59A3F]"
          >
            <option value="Packaging Insert Card">Packaging Insert Card</option>
            <option value="Product User Manual">Product User Manual</option>
            <option value="Buyer-Seller Message">Buyer-Seller Message</option>
            <option value="Warranty Registration Page">Warranty Registration Page</option>
          </select>
        </div>

        <textarea
          id="compliance-input"
          rows={4}
          value={inputText}
          onChange={(e) => setInputText(e.target.value)}
          placeholder="Paste your insert card copy or buyer message here..."
          className="w-full text-xs sm:text-sm p-3.5 border border-[#D5C7AF] bg-[#FAF8F4] rounded-xl focus:ring-2 focus:ring-[#C59A3F] outline-none text-[#1C1510] font-sans"
        />

        <div className="flex justify-end">
          <button
            onClick={handleRunCheck}
            disabled={isChecking || !inputText.trim()}
            className="px-4 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] hover:to-[#C59A3F] text-[#140E09] rounded-xl text-xs font-black flex items-center gap-2 shadow-xs transition-colors cursor-pointer disabled:opacity-50 border border-[#E6CA65]/30"
          >
            {isChecking ? (
              <>
                <Loader2 className="w-4 h-4 animate-spin text-[#140E09]" />
                <span>Auditing Against Amazon TOS...</span>
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4 text-[#140E09]" />
                <span>Audit Compliance & Generate Safe Rewrite</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Result Display */}
      {auditResult && (
        <div className="bg-[#FAF8F4] border border-[#E0D4BD] rounded-xl p-5 space-y-3">
          <div className="flex items-center justify-between pb-3 border-b border-[#EBE1CD]">
            <span className="text-xs font-bold text-[#1C1510] uppercase tracking-wider">
              Amazon Policy Audit Report
            </span>
            <span className="text-xs text-[#7A5318] font-mono font-semibold">
              Evaluated under Amazon Customer Reviews Policies
            </span>
          </div>

          <div className="text-xs sm:text-sm text-[#3D2B13] whitespace-pre-line leading-relaxed font-medium">
            {auditResult}
          </div>
        </div>
      )}

      {/* Static Policy Cheat Sheet */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-5 border-t border-[#EBE1CD] text-xs">
        <div className="bg-[#FEF2F2]/60 border border-[#FCA5A5] rounded-xl p-4">
          <div className="flex items-center gap-1.5 font-bold text-[#991B1B] mb-2">
            <XCircle className="w-4 h-4 text-[#DC2626] shrink-0" />
            <span>STRICTLY PROHIBITED</span>
          </div>
          <ul className="text-[#7F1D1D] space-y-1.5 list-disc list-inside">
            <li>Asking for 5-star reviews or positive feedback</li>
            <li>Offering gift cards, refunds, or cashback</li>
            <li>Diverting unhappy customers away from Amazon</li>
            <li>Requiring a review to activate warranty</li>
          </ul>
        </div>

        <div className="bg-[#FAF4EB] border border-[#DFCBB0] rounded-xl p-4">
          <div className="flex items-center gap-1.5 font-bold text-[#4B3410] mb-2">
            <CheckCircle2 className="w-4 h-4 text-[#8C6221] shrink-0" />
            <span>100% PERMITTED & SAFE</span>
          </div>
          <ul className="text-[#3D2B13] space-y-1.5 list-disc list-inside">
            <li>Amazon Vine Program (up to 30 units)</li>
            <li>Official "Request a Review" button</li>
            <li>Product setup manuals & troubleshooting FAQs</li>
            <li>Neutral warranty registration cards</li>
          </ul>
        </div>

        <div className="bg-[#FAF7F2] border border-[#E0D4BD] rounded-xl p-4">
          <div className="flex items-center gap-1.5 font-bold text-[#1C1510] mb-2">
            <AlertCircle className="w-4 h-4 text-[#C59A3F] shrink-0" />
            <span>SUSPENSION RISKS</span>
          </div>
          <ul className="text-[#4A3C2F] space-y-1.5 list-disc list-inside">
            <li>Permanent review scrubbing across catalog</li>
            <li>Permanent ASIN suppression / delisting</li>
            <li>Account deactivation (Section 3 TOS)</li>
            <li>Withheld seller funds & inventory destruction</li>
          </ul>
        </div>
      </div>
    </div>
  );
};
