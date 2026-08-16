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
  Lock,
  LogOut,
  CheckCircle2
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
    <header className="border-b border-slate-200 bg-white sticky top-0 z-30 shadow-xs">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Brand & Context */}
          <div className="flex items-center space-x-3">
            <div 
              onClick={onOpenDashboard}
              className="w-10 h-10 rounded-xl bg-blue-950 flex items-center justify-center text-amber-400 font-bold shadow-xs cursor-pointer hover:bg-slate-900 transition"
              title="Return to Dashboard"
            >
              <BarChart3 className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center space-x-2">
                <h1 
                  onClick={onOpenDashboard}
                  className="text-base font-bold text-slate-900 leading-tight cursor-pointer hover:text-blue-600 transition"
                >
                  Amazon FBA Business Analysis
                </h1>
                {isPaidAudit ? (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-bold bg-emerald-100 text-emerald-800 border border-emerald-300">
                    <CheckCircle2 className="w-3 h-3 mr-1 text-emerald-600" />
                    FULL AUDIT REPORT (299৳)
                  </span>
                ) : (
                  <span className="inline-flex items-center px-2 py-0.5 rounded-full text-[11px] font-semibold bg-blue-50 text-blue-800 border border-blue-200">
                    <Sparkles className="w-3 h-3 mr-1 text-blue-600" />
                    FREE SUMMARY
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500">
                Marketplace: <span className="font-semibold text-slate-700">{marketplace}</span> | Target ASIN: <span className="font-mono font-semibold text-blue-700">{asin || 'New Case (Unassigned)'}</span>
              </p>
            </div>
          </div>

          {/* Action buttons & User auth */}
          <div className="flex items-center space-x-2 sm:space-x-3">
            <button
              id="btn-header-dashboard"
              onClick={onOpenDashboard}
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              title="View Client Dashboard & History"
            >
              <LayoutDashboard className="w-3.5 h-3.5 mr-1.5 text-blue-600" />
              <span>Dashboard</span>
            </button>

            <button
              id="btn-header-new-case"
              onClick={onResetCase}
              className="inline-flex items-center px-3 py-1.5 text-xs font-semibold text-slate-700 bg-slate-100 hover:bg-slate-200 border border-slate-200 rounded-lg transition-colors cursor-pointer"
              title="Start a fresh Amazon FBA case analysis"
            >
              <PlusCircle className="w-3.5 h-3.5 mr-1.5 text-amber-600" />
              <span>New Case</span>
            </button>

            <button
              id="btn-header-export-pdf"
              onClick={onExportClick}
              className="inline-flex items-center px-3 py-1.5 text-xs font-medium text-white bg-slate-900 hover:bg-slate-800 rounded-lg shadow-xs transition-colors cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 mr-1.5" />
              <span>Export PDF</span>
            </button>

            {/* Auth Button / Profile Dropdown */}
            {user ? (
              <div className="flex items-center space-x-1 pl-2 border-l border-slate-200">
                <div 
                  onClick={onOpenDashboard}
                  className="flex items-center space-x-1.5 px-2.5 py-1 bg-slate-100 rounded-lg text-xs font-semibold text-slate-800 cursor-pointer hover:bg-slate-200 transition"
                  title={`Logged in as ${user.name} (${user.email})`}
                >
                  <UserIcon className="w-3.5 h-3.5 text-slate-600" />
                  <span className="max-w-[100px] truncate">{user.name.split(' ')[0]}</span>
                </div>
                <button
                  id="btn-header-logout"
                  onClick={onLogout}
                  className="p-1.5 text-slate-400 hover:text-red-600 rounded-lg transition"
                  title="Sign Out"
                >
                  <LogOut className="w-4 h-4" />
                </button>
              </div>
            ) : (
              <button
                id="btn-header-login"
                onClick={onOpenAuth}
                className="inline-flex items-center px-3.5 py-1.5 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-700 rounded-lg shadow-xs transition cursor-pointer"
              >
                <UserIcon className="w-3.5 h-3.5 mr-1.5" />
                <span>Client Sign In</span>
              </button>
            )}
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="flex space-x-1 border-t border-slate-100 overflow-x-auto py-1 scrollbar-none">
          <button
            id="tab-nav-dashboard"
            onClick={onOpenDashboard}
            className={`px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-colors flex items-center cursor-pointer ${
              activeTab === 'dashboard'
                ? 'bg-blue-600 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <LayoutDashboard className="w-3.5 h-3.5 mr-1.5" />
            Client Dashboard
          </button>

          <button
            id="tab-nav-free-summary"
            onClick={() => setActiveTab('free-summary')}
            className={`px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-colors flex items-center cursor-pointer ${
              activeTab === 'free-summary'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 mr-1.5 text-blue-400" />
            FREE AUDIT SUMMARY
          </button>

          <button
            id="tab-nav-audit"
            onClick={() => setActiveTab('audit')}
            className={`px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-colors flex items-center cursor-pointer ${
              activeTab === 'audit'
                ? 'bg-slate-900 text-white'
                : isPaidAudit
                ? 'text-emerald-800 bg-emerald-50 hover:bg-emerald-100'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <BarChart3 className="w-3.5 h-3.5 mr-1.5 text-amber-500" />
            <span>FULL AUDIT REPORT (299৳)</span>
            {!isPaidAudit && <Lock className="w-3 h-3 ml-1.5 text-amber-600" />}
          </button>

          <button
            id="tab-nav-automated-data"
            onClick={() => setActiveTab('automated-data-entry')}
            className={`px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-colors flex items-center cursor-pointer ${
              activeTab === 'automated-data-entry'
                ? 'bg-amber-600 text-white'
                : 'text-amber-800 bg-amber-50/80 hover:bg-amber-100 border border-amber-200/50'
            }`}
          >
            <FileSpreadsheet className="w-3.5 h-3.5 mr-1.5" />
            Automate CSV / Bulk Cases
          </button>

          <button
            id="tab-nav-facts"
            onClick={() => setActiveTab('facts-assumptions')}
            className={`px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-colors flex items-center cursor-pointer ${
              activeTab === 'facts-assumptions'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <ShieldCheck className="w-3.5 h-3.5 mr-1.5" />
            Fact vs Assumption Inspector
          </button>

          <button
            id="tab-nav-simulator"
            onClick={() => setActiveTab('simulator')}
            className={`px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-colors flex items-center cursor-pointer ${
              activeTab === 'simulator'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 mr-1.5" />
            Review Velocity Simulator
          </button>

          <button
            id="tab-nav-compliance"
            onClick={() => setActiveTab('compliance')}
            className={`px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-colors flex items-center cursor-pointer ${
              activeTab === 'compliance'
                ? 'bg-slate-900 text-white'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
            }`}
          >
            <AlertCircle className="w-3.5 h-3.5 mr-1.5" />
            TOS Compliance Checker
          </button>

          <button
            id="tab-nav-ai-advisor"
            onClick={() => setActiveTab('ai-advisor')}
            className={`px-3 py-2 text-xs font-medium rounded-lg whitespace-nowrap transition-colors flex items-center cursor-pointer ${
              activeTab === 'ai-advisor'
                ? 'bg-amber-600 text-white'
                : 'text-amber-700 bg-amber-50 hover:bg-amber-100'
            }`}
          >
            <Sparkles className="w-3.5 h-3.5 mr-1.5 text-amber-200" />
            AI FBA Advisor (Q&A)
          </button>
        </div>
      </div>
    </header>
  );
};
