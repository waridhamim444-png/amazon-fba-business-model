import React from 'react';
import {
  ShieldCheck,
  Sparkles,
  Download,
  BarChart3,
  AlertCircle,
  FileSpreadsheet,
  PlusCircle,
  User as UserIcon,
  LayoutDashboard,
  LogOut,
  CheckCircle2,
  Sliders,
  HelpCircle,
  PhoneCall
} from 'lucide-react';
import { MarketplaceCode, User } from '../types';

interface HeaderProps {
  asin: string;
  marketplace: MarketplaceCode;
  user: User | null;
  isPaidAudit: boolean;
  onOpenAuth: () => void;
  onLogout: () => void;
  onOpenDashboard: () => void;
  onExportClick: () => void;
  onResetCase: () => void;
  activeTab: string;
  setActiveTab: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({
  asin,
  marketplace,
  user,
  isPaidAudit,
  onOpenAuth,
  onLogout,
  onOpenDashboard,
  onExportClick,
  onResetCase,
  activeTab,
  setActiveTab,
}) => {
  return (
    <header className="border-b border-[#382B1E] bg-[#17110C] sticky top-0 z-30 shadow-md">
      {/* Top Brand & Session Controls */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand & Context */}
          <div className="flex items-center space-x-3.5">
            <div 
              onClick={onOpenDashboard}
              className="w-10 h-10 rounded-xl bg-gradient-to-br from-[#2D2115] to-[#16100B] border border-[#C59A3F]/40 flex items-center justify-center text-[#D4AF37] font-bold shadow-md cursor-pointer hover:border-[#D4AF37] transition group"
              title="Return to Executive Dashboard"
            >
              <BarChart3 className="w-5 h-5 text-[#E6CA65] group-hover:scale-105 transition-transform" />
            </div>
            <div>
              <div className="flex items-center space-x-2.5">
                <h1 
                  onClick={onOpenDashboard}
                  className="text-base font-bold text-[#F8F5EE] tracking-tight cursor-pointer hover:text-[#E6CA65] transition"
                >
                  Amazon FBA Business Analysis
                </h1>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-md text-[11px] font-extrabold bg-[#2B2014] text-[#E6CA65] border border-[#C59A3F]/60 shadow-xs">
                  <CheckCircle2 className="w-3 h-3 mr-1 text-[#D4AF37]" />
                  FREE AUDIT PLATFORM
                </span>
              </div>
              <p className="text-xs text-[#A89885] mt-0.5 flex items-center gap-1.5">
                <span>Marketplace:</span>
                <span className="font-semibold text-[#EAE2D3] bg-[#291F16] px-1.5 py-0.2 rounded border border-[#3E3023] text-[11px]">
                  {marketplace}
                </span>
                <span>•</span>
                <span>Target ASIN:</span>
                <span className="font-mono font-bold text-[#D4AF37]">
                  {asin || 'New Case (Unassigned)'}
                </span>
              </p>
            </div>
          </div>

          {/* Action buttons & User auth */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <button
              id="btn-header-dashboard"
              onClick={onOpenDashboard}
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-[#D5C6AA] bg-[#251D16] hover:bg-[#34271C] hover:text-[#FAF7F2] border border-[#443425] rounded-lg transition cursor-pointer"
              title="View Client Dashboard & History"
            >
              <LayoutDashboard className="w-3.5 h-3.5 mr-1.5 text-[#C59A3F]" />
              <span>Dashboard</span>
            </button>

            <button
              id="btn-header-new-case"
              onClick={onResetCase}
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-[#D5C6AA] bg-[#251D16] hover:bg-[#34271C] hover:text-[#FAF7F2] border border-[#443425] rounded-lg transition cursor-pointer"
              title="Start a fresh Amazon FBA case analysis"
            >
              <PlusCircle className="w-3.5 h-3.5 mr-1.5 text-[#C59A3F]" />
              <span>New Audit</span>
            </button>

            <button
              id="btn-header-export-pdf"
              onClick={onExportClick}
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-[#18110B] bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] hover:to-[#C59A3F] rounded-lg shadow-sm transition cursor-pointer border border-[#E6CA65]/30"
            >
              <Download className="w-3.5 h-3.5 mr-1.5 text-[#18110B]" />
              <span>Export PDF</span>
            </button>

            {/* Auth Button / Profile Dropdown */}
            {user ? (
              <div className="flex items-center space-x-1.5 pl-2 border-l border-[#3E3023]">
                <div 
                  onClick={onOpenDashboard}
                  className="flex items-center space-x-1.5 px-2.5 py-1 bg-[#251D16] border border-[#443425] rounded-lg text-xs font-semibold text-[#EAE2D3] cursor-pointer hover:border-[#C59A3F]/50 transition"
                  title={`Logged in as ${user.name} (${user.email})`}
                >
                  <UserIcon className="w-3.5 h-3.5 text-[#C59A3F]" />
                  <span className="max-w-[110px] truncate">{user.name.split(' ')[0]}</span>
                </div>
                <button
                  id="btn-header-logout"
                  onClick={onLogout}
                  className="p-1.5 text-[#A89885] hover:text-[#EF4444] rounded-lg transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                id="btn-header-login"
                onClick={onOpenAuth}
                className="inline-flex items-center px-3.5 py-1.5 text-xs font-bold text-[#18110B] bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] hover:to-[#C59A3F] rounded-lg shadow-sm transition cursor-pointer border border-[#E6CA65]/30"
              >
                <UserIcon className="w-3.5 h-3.5 mr-1.5 text-[#18110B]" />
                <span>Client Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation Strip (Executive Dark Bar with Gold Accents) */}
        <div className="flex space-x-1 border-t border-[#2D2218] overflow-x-auto py-1.5 scrollbar-none">
          <button
            id="tab-nav-dashboard"
            onClick={onOpenDashboard}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition flex items-center cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-[#C59A3F] text-[#140E09] shadow-xs'
                : 'text-[#C7B9A7] hover:text-[#FAF7F2] hover:bg-[#251D16]'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5 mr-1.5" />
            Client Dashboard
          </button>

          <button
            id="tab-nav-free-summary"
            onClick={() => setActiveTab('free-summary')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition flex items-center cursor-pointer ${
              activeTab === 'free-summary'
                ? 'bg-[#C59A3F] text-[#140E09] shadow-xs'
                : 'text-[#C7B9A7] hover:text-[#FAF7F2] hover:bg-[#251D16]'
            }`}
          >
            <Sparkles className={`w-3.5 h-3.5 mr-1.5 ${activeTab === 'free-summary' ? 'text-[#140E09]' : 'text-[#C59A3F]'}`} />
            FREE AUDIT SUMMARY
          </button>

          <button
            id="tab-nav-audit"
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition flex items-center cursor-pointer ${
              activeTab === 'audit'
                ? 'bg-[#C59A3F] text-[#140E09] shadow-xs'
                : 'text-[#E6CA65] bg-[#2A2015] hover:bg-[#382B1D] border border-[#C59A3F]/40'
            }`}
          >
            <BarChart3 className={`w-3.5 h-3.5 mr-1.5 ${activeTab === 'audit' ? 'text-[#140E09]' : 'text-[#D4AF37]'}`} />
            <span>4-PILLAR AUDIT REPORT</span>
          </button>

          <button
            id="tab-nav-automated-data"
            onClick={() => setActiveTab('automated-data-entry')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition flex items-center cursor-pointer ${
              activeTab === 'automated-data-entry'
                ? 'bg-[#C59A3F] text-[#140E09] shadow-xs'
                : 'text-[#C7B9A7] hover:text-[#FAF7F2] hover:bg-[#251D16]'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5" />
            Automate CSV / Bulk Cases
          </button>

          <button
            id="tab-nav-facts"
            onClick={() => setActiveTab('facts-assumptions')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition flex items-center cursor-pointer ${
              activeTab === 'facts-assumptions'
                ? 'bg-[#C59A3F] text-[#140E09] shadow-xs'
                : 'text-[#C7B9A7] hover:text-[#FAF7F2] hover:bg-[#251D16]'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
            Fact vs Assumption Inspector
          </button>

          <button
            id="tab-nav-simulator"
            onClick={() => setActiveTab('simulator')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition flex items-center cursor-pointer ${
              activeTab === 'simulator'
                ? 'bg-[#C59A3F] text-[#140E09] shadow-xs'
                : 'text-[#C7B9A7] hover:text-[#FAF7F2] hover:bg-[#251D16]'
            }`}
          >
            <Sliders className="w-3.5 h-3.5 mr-1.5" />
            Review Velocity Simulator
          </button>

          <button
            id="tab-nav-compliance"
            onClick={() => setActiveTab('compliance')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition flex items-center cursor-pointer ${
              activeTab === 'compliance'
                ? 'bg-[#C59A3F] text-[#140E09] shadow-xs'
                : 'text-[#C7B9A7] hover:text-[#FAF7F2] hover:bg-[#251D16]'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5 mr-1.5" />
            TOS Compliance Checker
          </button>

          <button
            id="tab-nav-ai-advisor"
            onClick={() => setActiveTab('ai-advisor')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition flex items-center cursor-pointer ${
              activeTab === 'ai-advisor'
                ? 'bg-[#C59A3F] text-[#140E09] shadow-xs'
                : 'text-[#E6CA65] bg-[#2A2015] hover:bg-[#382B1D] border border-[#C59A3F]/30'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 mr-1.5 text-[#E6CA65]" />
            AI FBA Advisor
          </button>

          {/* Support & Contact Tabs */}
          <button
            id="tab-nav-support"
            onClick={() => setActiveTab('support')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition flex items-center cursor-pointer ${
              activeTab === 'support'
                ? 'bg-[#C59A3F] text-[#140E09] shadow-xs'
                : 'text-[#C7B9A7] hover:text-[#FAF7F2] hover:bg-[#251D16]'
            }`}
          >
            <HelpCircle className="w-3.5 h-3.5 mr-1.5 text-[#C59A3F]" />
            Client Support
          </button>

          <button
            id="tab-nav-contact"
            onClick={() => setActiveTab('contact')}
            className={`px-3 py-1.5 text-xs font-semibold rounded-lg whitespace-nowrap transition flex items-center cursor-pointer ${
              activeTab === 'contact'
                ? 'bg-[#C59A3F] text-[#140E09] shadow-xs'
                : 'text-[#C7B9A7] hover:text-[#FAF7F2] hover:bg-[#251D16]'
            }`}
          >
            <PhoneCall className="w-3.5 h-3.5 mr-1.5 text-[#C59A3F]" />
            Contact Us
          </button>
        </div>
      </div>
    </header>
  );
};
