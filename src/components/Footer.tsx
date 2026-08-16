import React, { useState } from 'react';
import {
  ShieldCheck,
  FileText,
  HelpCircle,
  Mail,
  ExternalLink,
  X,
  Sparkles,
  CheckCircle2,
  Lock,
  ArrowRight
} from 'lucide-react';

interface FooterProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  onResetCase: () => void;
  businessName?: string;
}

export const Footer: React.FC<FooterProps> = ({
  activeTab,
  setActiveTab,
  onResetCase,
  businessName = '[YOUR BUSINESS NAME]',
}) => {
  const [legalModal, setLegalModal] = useState<'privacy' | 'terms' | null>(null);

  return (
    <>
      <footer id="global-app-footer" className="border-t border-[#E0D4BD] bg-[#1C1510] text-[#FAF7F2] mt-auto">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 sm:py-12">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-8 lg:gap-10">
            {/* Column 1 & 2: Brand & Mission */}
            <div className="lg:col-span-2 space-y-4">
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-gradient-to-br from-[#D4AF37] to-[#B3872F] text-[#140E09] flex items-center justify-center font-black text-sm shadow-md border border-[#E6CA65]/40">
                  ★
                </div>
                <div>
                  <span className="font-extrabold text-sm sm:text-base text-[#FAF7F2] tracking-tight block font-serif">
                    Amazon FBA Business Analysis
                  </span>
                  <span className="text-[10px] text-[#C59A3F] font-bold uppercase tracking-wider block">
                    Enterprise Diagnostic Platform
                  </span>
                </div>
              </div>

              <p className="text-xs text-[#D5C6AA] leading-relaxed max-w-sm">
                Advanced, anti-hallucination Amazon listing diagnostics, 4-Pillar root-cause discovery, unit economics audits, and 100% TOS-compliant review velocity strategies.
              </p>

              <div className="pt-2 flex items-center gap-2">
                <span className="bg-[#2D2115] text-[#E6CA65] border border-[#C59A3F]/50 text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-md">
                  100% Free Audit Platform
                </span>
                <span className="text-xs text-[#A89885] font-mono">
                  Marketplace: Amazon.com (USA)
                </span>
              </div>
            </div>

            {/* Column 3: Platform Navigation */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#E6CA65]">
                Platform Navigation
              </h4>
              <ul className="space-y-2 text-xs text-[#D5C6AA]">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('dashboard')}
                    className="hover:text-[#FAF7F2] transition cursor-pointer text-left"
                  >
                    Client Dashboard
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={onResetCase}
                    className="hover:text-[#FAF7F2] transition cursor-pointer text-left flex items-center gap-1.5"
                  >
                    <span>New Free Audit</span>
                    <span className="text-[9px] bg-[#C59A3F]/30 text-[#E6CA65] font-bold px-1.5 py-0.2 rounded">FREE</span>
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('audit')}
                    className="hover:text-[#FAF7F2] transition cursor-pointer text-left"
                  >
                    4-Pillar Diagnostic
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('facts-assumptions')}
                    className="hover:text-[#FAF7F2] transition cursor-pointer text-left"
                  >
                    Fact vs Assumption Inspector
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('ai-advisor')}
                    className="hover:text-[#FAF7F2] transition cursor-pointer text-left"
                  >
                    AI FBA Advisor
                  </button>
                </li>
              </ul>
            </div>

            {/* Column 4: Diagnostic Tools & Data */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#E6CA65]">
                Audit Tools & Compliance
              </h4>
              <ul className="space-y-2 text-xs text-[#D5C6AA]">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('simulator')}
                    className="hover:text-[#FAF7F2] transition cursor-pointer text-left"
                  >
                    Review Velocity & Vine Simulator
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('compliance')}
                    className="hover:text-[#FAF7F2] transition cursor-pointer text-left"
                  >
                    TOS Compliance Checker
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('automated-data-entry')}
                    className="hover:text-[#FAF7F2] transition cursor-pointer text-left"
                  >
                    CSV & Google Sheets Intake
                  </button>
                </li>
                <li>
                  <span className="text-[#8A7A6B] text-[11px]">
                    Amazon Section 3 BSA Compliant
                  </span>
                </li>
              </ul>
            </div>

            {/* Column 5: Support & Contact */}
            <div className="space-y-3">
              <h4 className="text-xs font-black uppercase tracking-wider text-[#E6CA65]">
                Client Support & Legal
              </h4>
              <ul className="space-y-2 text-xs text-[#D5C6AA]">
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('support')}
                    className={`hover:text-[#FAF7F2] transition cursor-pointer text-left font-medium ${
                      activeTab === 'support' ? 'text-[#E6CA65] font-bold' : ''
                    }`}
                  >
                    Client Support Center
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setActiveTab('contact')}
                    className={`hover:text-[#FAF7F2] transition cursor-pointer text-left font-medium ${
                      activeTab === 'contact' ? 'text-[#E6CA65] font-bold' : ''
                    }`}
                  >
                    Contact Us
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalModal('privacy')}
                    className="hover:text-[#FAF7F2] transition cursor-pointer text-left"
                  >
                    Privacy Policy
                  </button>
                </li>
                <li>
                  <button
                    type="button"
                    onClick={() => setLegalModal('terms')}
                    className="hover:text-[#FAF7F2] transition cursor-pointer text-left"
                  >
                    Terms of Service
                  </button>
                </li>
              </ul>
            </div>
          </div>

          {/* Policy Notice & Guardrail Bar */}
          <div className="mt-8 pt-6 border-t border-[#382B1E] flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[11px] text-[#A89885]">
            <div className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-[#E6CA65] shrink-0" />
              <span>
                <strong>Amazon Compliance Guardrail:</strong> Zero tolerance for incentivized review manipulation or review gating. All analysis strictly adheres to official Amazon Business Solutions Agreement terms.
              </span>
            </div>
            <div className="font-mono text-[#D5C6AA] shrink-0">
              Agency: <span className="text-[#E6CA65]">{businessName}</span>
            </div>
          </div>

          {/* Bottom Copyright */}
          <div className="mt-6 pt-4 border-t border-[#2A2016] flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#8A7A6B]">
            <div>
              © 2026 <strong className="text-[#FAF7F2]">{businessName}</strong>. All rights reserved.
            </div>
            <div className="flex items-center gap-4 text-[11px]">
              <span>Amazon FBA Business Analysis Platform</span>
              <span>•</span>
              <span>Confidential Executive Deliverable</span>
            </div>
          </div>
        </div>
      </footer>

      {/* Privacy Policy & Terms Modal */}
      {legalModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-[#140E09]/80 backdrop-blur-xs animate-in fade-in duration-200">
          <div className="bg-[#FFFFFF] text-[#1C1510] rounded-3xl max-w-2xl w-full max-h-[85vh] flex flex-col shadow-2xl border border-[#E0D4BD]">
            {/* Modal Header */}
            <div className="px-6 py-5 border-b border-[#E0D4BD] flex items-center justify-between bg-[#1C1510] text-[#FAF7F2] rounded-t-3xl">
              <div className="flex items-center gap-2.5">
                <FileText className="w-5 h-5 text-[#E6CA65]" />
                <h3 className="text-base font-bold">
                  {legalModal === 'privacy' ? 'Privacy Policy' : 'Terms of Service'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="text-[#D5C6AA] hover:text-white p-1 rounded-lg cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Content */}
            <div className="p-6 overflow-y-auto space-y-4 text-xs text-[#4A3B2C] leading-relaxed">
              {legalModal === 'privacy' ? (
                <>
                  <h4 className="text-sm font-bold text-[#1C1510]">1. Information We Process</h4>
                  <p>
                    We process Amazon ASIN identifiers, public category parameters, and customer-provided problem statements purely for the purpose of generating automated 4-Pillar diagnostic reports. We do not store or transmit proprietary Seller Central API tokens without explicit authentication.
                  </p>

                  <h4 className="text-sm font-bold text-[#1C1510]">2. Anti-Hallucination & Data Isolation</h4>
                  <p>
                    All diagnostic computations strictly separate verified facts from hypothesis assumptions. Data entered into the client platform is isolated on a per-user basis.
                  </p>

                  <h4 className="text-sm font-bold text-[#1C1510]">3. Zero Data Resale</h4>
                  <p>
                    Your ASIN data, competitive insights, and diagnostic findings are never sold, rented, or shared with third-party advertising networks.
                  </p>

                  <h4 className="text-sm font-bold text-[#1C1510]">4. Contact & Inquiries</h4>
                  <p>
                    For privacy inquiries or data removal requests, please reach out via our Client Support center or Contact Us page.
                  </p>
                </>
              ) : (
                <>
                  <h4 className="text-sm font-bold text-[#1C1510]">1. Service Scope & Free Audit Terms</h4>
                  <p>
                    The Amazon FBA Business Analysis Assistant provides automated analytical diagnostics, review velocity modeling, and action plans. All audit reports generated via this platform are 100% free of charge.
                  </p>

                  <h4 className="text-sm font-bold text-[#1C1510]">2. Strict Amazon TOS Compliance</h4>
                  <p>
                    All recommendations must be implemented in accordance with the Amazon Business Solutions Agreement (Section 3) and Customer Product Reviews Policies. The user agrees never to utilize this platform for review gating, buyer incentivization, or prohibited black-hat manipulation.
                  </p>

                  <h4 className="text-sm font-bold text-[#1C1510]">3. Disclaimer of Financial Guarantee</h4>
                  <p>
                    Marketplace algorithms and competitor actions evolve continuously. While our diagnostic heuristics follow standard Amazon best practices, no specific ranking or revenue guarantee is implied.
                  </p>

                  <h4 className="text-sm font-bold text-[#1C1510]">4. Ownership & Deliverables</h4>
                  <p>
                    All exported PDF reports and diagnostic outputs remain the confidential property of the respective client brand.
                  </p>
                </>
              )}
            </div>

            {/* Modal Footer */}
            <div className="px-6 py-4 border-t border-[#E0D4BD] bg-[#FAF7F2] rounded-b-3xl flex items-center justify-between">
              <span className="text-[11px] text-[#8A7A6B]">
                Last updated: 2026 • Amazon FBA Business Analysis Assistant
              </span>
              <button
                type="button"
                onClick={() => setLegalModal(null)}
                className="px-4 py-2 bg-[#1C1510] text-[#FAF7F2] text-xs font-bold rounded-xl hover:bg-[#2A2016] cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
};
