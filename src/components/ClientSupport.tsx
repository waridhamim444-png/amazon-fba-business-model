import React, { useState } from 'react';
import {
  HelpCircle,
  Send,
  CheckCircle2,
  AlertCircle,
  FileText,
  Sparkles,
  ShieldCheck,
  User,
  Mail,
  MessageSquare,
  Clock,
  ArrowRight,
  RefreshCw,
  PhoneCall
} from 'lucide-react';
import { User as UserType } from '../types';

interface ClientSupportProps {
  user: UserType | null;
  onNavigateToContact?: () => void;
  onStartNewAudit?: () => void;
}

export type SupportCategory =
  | 'FBA Audit Support'
  | 'Report Support'
  | 'New Audit Help'
  | 'Account/Login Support'
  | 'PDF/Download Support'
  | 'Other Questions';

const SUPPORT_CATEGORIES: { id: SupportCategory; label: string; desc: string; icon: string }[] = [
  {
    id: 'FBA Audit Support',
    label: 'FBA Audit Support',
    desc: 'Assistance with 4-Pillar diagnostics, root causes, and Amazon parameters.',
    icon: '📊',
  },
  {
    id: 'Report Support',
    label: 'Report Support',
    desc: 'Understanding your executive summary and Seller Central data points.',
    icon: '📑',
  },
  {
    id: 'New Audit Help',
    label: 'New Audit Help',
    desc: 'Guidance on ASIN input, marketplace selection, and problem definitions.',
    icon: '✨',
  },
  {
    id: 'Account/Login Support',
    label: 'Account / Login Support',
    desc: 'Password resets, multi-tenant isolation, and profile security.',
    icon: '🔐',
  },
  {
    id: 'PDF/Download Support',
    label: 'PDF / Download Support',
    desc: 'A4 corporate consulting export, print options, and markdown files.',
    icon: '📥',
  },
  {
    id: 'Other Questions',
    label: 'Other Questions',
    desc: 'General consulting inquiries, custom integrations, or partnerships.',
    icon: '💬',
  },
];

export const ClientSupport: React.FC<ClientSupportProps> = ({
  user,
  onNavigateToContact,
  onStartNewAudit,
}) => {
  const [selectedCategory, setSelectedCategory] = useState<SupportCategory>('FBA Audit Support');
  const [fullName, setFullName] = useState<string>(user?.name || '');
  const [email, setEmail] = useState<string>(user?.email || '');
  const [subject, setSubject] = useState<string>('');
  const [message, setMessage] = useState<string>('');
  const [asinReference, setAsinReference] = useState<string>('');
  const [isSubmitting, setIsSubmitting] = useState<boolean>(false);
  const [submittedTicket, setSubmittedTicket] = useState<{
    ticketId: string;
    category: SupportCategory;
    timestamp: string;
  } | null>(null);
  const [formError, setFormError] = useState<string | null>(null);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setFormError(null);

    if (!fullName.trim()) {
      setFormError('Please enter your full name.');
      return;
    }
    if (!email.trim() || !email.includes('@')) {
      setFormError('Please enter a valid business email address.');
      return;
    }
    if (!subject.trim()) {
      setFormError('Please enter a subject line.');
      return;
    }
    if (!message.trim() || message.trim().length < 10) {
      setFormError('Please provide a message with at least 10 characters so our team can assist you effectively.');
      return;
    }

    setIsSubmitting(true);

    // Simulate reliable ticket creation with instant dispatch
    setTimeout(() => {
      const ticketId = 'TKT-' + Math.random().toString(36).substring(2, 7).toUpperCase() + '-' + Date.now().toString().slice(-4);
      setSubmittedTicket({
        ticketId,
        category: selectedCategory,
        timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }),
      });
      setIsSubmitting(false);
    }, 600);
  };

  const handleResetForm = () => {
    setSubmittedTicket(null);
    setSubject('');
    setMessage('');
    setAsinReference('');
    setFormError(null);
  };

  return (
    <div id="client-support-page" className="space-y-8 animate-in fade-in duration-200">
      {/* Header Banner: Espresso & Gold Theme */}
      <div className="bg-[#1C1510] rounded-3xl p-7 sm:p-9 text-[#FAF7F2] border border-[#C59A3F]/40 shadow-xl relative overflow-hidden">
        {/* Subtle decorative gold glow */}
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#D4AF37]/15 via-transparent to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-2 mb-3">
            <span className="bg-[#2D2115] text-[#E6CA65] border border-[#C59A3F]/60 text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-md shadow-xs">
              Client Support Center
            </span>
            <span className="text-xs text-[#A89885] flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-[#E6CA65]" />
              Response SLA: &lt; 12 Hours
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#FAF7F2] font-serif">
            How can we help with your Amazon FBA audit?
          </h1>
          <p className="text-xs sm:text-sm text-[#D5C6AA] mt-2 leading-relaxed">
            Our diagnostic team is here to assist with your listing audits, 4-Pillar root-cause findings, Seller Central report interpretations, and enterprise account inquiries.
          </p>
        </div>

        <div className="mt-6 pt-6 border-t border-[#382B1E] flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-4 text-[#D5C6AA]">
            <span className="flex items-center gap-1.5">
              <CheckCircle2 className="w-4 h-4 text-[#E6CA65]" />
              100% Free Audit Platform
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#E6CA65]" />
              Strict Confidentiality
            </span>
          </div>

          {onNavigateToContact && (
            <button
              type="button"
              onClick={onNavigateToContact}
              className="text-xs text-[#E6CA65] hover:text-[#FAF7F2] font-bold flex items-center gap-1 cursor-pointer transition"
            >
              <span>Need Direct WhatsApp or Email? Go to Contact Us</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Support Categories Selection Grid */}
      <div>
        <div className="flex items-center justify-between mb-3.5">
          <h2 className="text-sm font-black uppercase tracking-wider text-[#1C1510] flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-[#C59A3F] inline-block" />
            Select a Support Category
          </h2>
          <span className="text-xs text-[#6B5A4B]">Choose the area you need guidance with</span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3.5">
          {SUPPORT_CATEGORIES.map((cat) => {
            const isSelected = selectedCategory === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                onClick={() => setSelectedCategory(cat.id)}
                className={`text-left p-4 rounded-2xl border transition-all cursor-pointer flex flex-col justify-between ${
                  isSelected
                    ? 'border-[#C59A3F] bg-[#FAF4EB] text-[#1C1510] shadow-sm ring-1 ring-[#C59A3F]'
                    : 'border-[#E0D4BD] bg-[#FFFFFF] hover:border-[#C59A3F]/50 hover:bg-[#FAF8F4] text-[#2A2016]'
                }`}
              >
                <div>
                  <div className="flex items-center justify-between gap-2 mb-1.5">
                    <span className="text-lg">{cat.icon}</span>
                    <span
                      className={`text-[10px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${
                        isSelected
                          ? 'bg-[#1C1510] text-[#E6CA65]'
                          : 'bg-[#FAF7F2] text-[#7A6959] border border-[#E0D4BD]'
                      }`}
                    >
                      {isSelected ? 'Selected' : 'Category'}
                    </span>
                  </div>
                  <h3 className="text-xs font-bold text-[#1C1510]">{cat.label}</h3>
                  <p className="text-[11px] text-[#6B5A4B] mt-1 leading-relaxed">{cat.desc}</p>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* Support Form Container (Warm Cream & Espresso Accent) */}
      <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
        {submittedTicket ? (
          /* Confirmation Success Box */
          <div className="bg-[#FAF4EB] border-2 border-[#C59A3F]/60 rounded-2xl p-7 text-center space-y-4">
            <div className="w-14 h-14 bg-[#1C1510] text-[#E6CA65] border border-[#C59A3F]/50 rounded-2xl flex items-center justify-center mx-auto shadow-md">
              <CheckCircle2 className="w-8 h-8" />
            </div>
            <div>
              <span className="text-[11px] font-black uppercase tracking-wider text-[#8C6221] block mb-1">
                Support Request Dispatched
              </span>
              <h3 className="text-xl font-bold text-[#1C1510]">
                Thank you, {fullName}! Your request has been received.
              </h3>
              <p className="text-xs text-[#554538] mt-1.5 max-w-md mx-auto leading-relaxed">
                Ticket Reference: <strong className="font-mono text-[#1C1510] font-bold">{submittedTicket.ticketId}</strong>
                <br />
                Our Amazon FBA diagnostic specialists will review your case details and reply to <strong className="text-[#1C1510] font-semibold">{email}</strong> promptly.
              </p>
            </div>

            <div className="pt-3 flex flex-wrap items-center justify-center gap-3">
              <button
                type="button"
                onClick={handleResetForm}
                className="px-4 py-2 bg-[#FFFFFF] hover:bg-[#F5EFE4] text-[#1C1510] border border-[#D5C7AF] text-xs font-bold rounded-xl transition cursor-pointer"
              >
                Submit Another Request
              </button>
              {onStartNewAudit && (
                <button
                  type="button"
                  onClick={onStartNewAudit}
                  className="px-5 py-2 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] text-[#140E09] text-xs font-black rounded-xl shadow-xs transition cursor-pointer border border-[#E6CA65]/40"
                >
                  Start New Free Audit
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Main Support Ticket Form */
          <div>
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-5 border-b border-[#EBE1CD]">
              <div className="flex items-start gap-3">
                <div className="w-1.5 h-8 bg-[#C59A3F] rounded-xs mt-0.5 shrink-0" />
                <div>
                  <h2 className="text-base sm:text-lg font-bold text-[#1C1510]">
                    Submit a Support Request ({selectedCategory})
                  </h2>
                  <p className="text-xs text-[#6B5A4B] mt-0.5">
                    Fill out the form below with your case details. All inquiries are strictly confidential.
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-bold text-[#7A5318] bg-[#FAF4EB] border border-[#DFCBB0] px-2.5 py-1 rounded-lg">
                  Free Platform Support
                </span>
              </div>
            </div>

            {formError && (
              <div className="mt-4 bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl p-3.5 flex items-start gap-2.5 text-xs text-[#991B1B]">
                <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
                <span className="font-medium">{formError}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-5 space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {/* Full Name */}
                <div>
                  <label className="block text-xs font-bold text-[#2A2016] mb-1.5">
                    Full Name <span className="text-[#991B1B]">*</span>
                  </label>
                  <div className="relative">
                    <User className="w-4 h-4 text-[#8A7A6B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      placeholder="e.g. Alex Morgan"
                      className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] outline-none text-[#1C1510] font-medium"
                    />
                  </div>
                </div>

                {/* Email */}
                <div>
                  <label className="block text-xs font-bold text-[#2A2016] mb-1.5">
                    Email Address <span className="text-[#991B1B]">*</span>
                  </label>
                  <div className="relative">
                    <Mail className="w-4 h-4 text-[#8A7A6B] absolute left-3.5 top-1/2 -translate-y-1/2" />
                    <input
                      type="email"
                      required
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder="e.g. alex@yourbrand.com"
                      className="w-full pl-10 pr-3.5 py-2.5 text-xs sm:text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] outline-none text-[#1C1510] font-medium"
                    />
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                {/* Category Dropdown */}
                <div className="sm:col-span-1">
                  <label className="block text-xs font-bold text-[#2A2016] mb-1.5">
                    Category <span className="text-[#991B1B]">*</span>
                  </label>
                  <select
                    value={selectedCategory}
                    onChange={(e) => setSelectedCategory(e.target.value as SupportCategory)}
                    className="w-full px-3.5 py-2.5 text-xs bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] outline-none text-[#1C1510] font-semibold"
                  >
                    {SUPPORT_CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                {/* Subject */}
                <div className="sm:col-span-2">
                  <label className="block text-xs font-bold text-[#2A2016] mb-1.5">
                    Subject Line <span className="text-[#991B1B]">*</span>
                  </label>
                  <input
                    type="text"
                    required
                    value={subject}
                    onChange={(e) => setSubject(e.target.value)}
                    placeholder="e.g. Question regarding Vine eligibility on newly launched ASIN"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] outline-none text-[#1C1510] font-medium"
                  />
                </div>
              </div>

              {/* Target ASIN Reference (Optional) */}
              <div>
                <label className="block text-xs font-bold text-[#2A2016] mb-1.5">
                  Target ASIN Reference <span className="text-[#806E5E] font-normal">(Optional)</span>
                </label>
                <input
                  type="text"
                  value={asinReference}
                  onChange={(e) => setAsinReference(e.target.value.toUpperCase())}
                  placeholder="e.g. B08N5WRWNW"
                  maxLength={10}
                  className="w-full sm:w-64 px-3.5 py-2 text-xs font-mono uppercase bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl focus:ring-2 focus:ring-[#C59A3F] outline-none text-[#1C1510] font-bold"
                />
              </div>

              {/* Message */}
              <div>
                <label className="block text-xs font-bold text-[#2A2016] mb-1.5">
                  Detailed Message / Question <span className="text-[#991B1B]">*</span>
                </label>
                <textarea
                  required
                  rows={4}
                  value={message}
                  onChange={(e) => setMessage(e.target.value)}
                  placeholder="Please describe your specific question, diagnostic requirement, or technical request in detail..."
                  className="w-full p-3.5 text-xs sm:text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] outline-none text-[#1C1510] leading-relaxed"
                />
              </div>

              {/* Action Buttons */}
              <div className="pt-3 flex flex-col sm:flex-row items-center justify-between gap-3">
                <div className="flex items-center gap-2 text-xs text-[#6B5A4B]">
                  <ShieldCheck className="w-4 h-4 text-[#8C6221]" />
                  <span>Your listing information is protected by our non-disclosure policy.</span>
                </div>

                <button
                  type="submit"
                  disabled={isSubmitting}
                  className="w-full sm:w-auto px-7 py-3 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] hover:to-[#C59A3F] text-[#140E09] text-xs font-black rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 border border-[#E6CA65]/40"
                >
                  {isSubmitting ? (
                    <>
                      <span className="w-4 h-4 border-2 border-[#140E09] border-t-transparent rounded-full animate-spin" />
                      <span>Sending Request...</span>
                    </>
                  ) : (
                    <>
                      <Send className="w-4 h-4 text-[#140E09]" />
                      <span>Send Support Request</span>
                    </>
                  )}
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {/* Frequently Asked Questions Mini-Accordion */}
      <div className="bg-[#FAF7F2] border border-[#E0D4BD] rounded-3xl p-6 sm:p-8 space-y-4">
        <h3 className="text-sm font-black uppercase tracking-wider text-[#1C1510] flex items-center gap-2">
          <HelpCircle className="w-4 h-4 text-[#8C6221]" />
          Frequently Asked Questions
        </h3>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
          <div className="bg-white border border-[#E0D4BD] p-4 rounded-2xl space-y-1.5">
            <h4 className="font-bold text-[#1C1510]">Is the Amazon FBA audit really 100% free?</h4>
            <p className="text-[#554538] leading-relaxed">
              Yes! All audits on this platform, including the 4-Pillar diagnostic, root-cause identification, and PDF report export, are completely free with zero hidden charges.
            </p>
          </div>

          <div className="bg-white border border-[#E0D4BD] p-4 rounded-2xl space-y-1.5">
            <h4 className="font-bold text-[#1C1510]">How does the anti-hallucination protocol work?</h4>
            <p className="text-[#554538] leading-relaxed">
              We never invent unverified metrics like sales numbers or fee amounts. Unconfirmed parameters are strictly isolated in Pillar 2 as missing data items for the seller to verify.
            </p>
          </div>

          <div className="bg-white border border-[#E0D4BD] p-4 rounded-2xl space-y-1.5">
            <h4 className="font-bold text-[#1C1510]">Are the recommendations Amazon TOS compliant?</h4>
            <p className="text-[#554538] leading-relaxed">
              Every recommendation strictly complies with the Amazon Business Solutions Agreement (Section 3) and Customer Product Reviews Policies. We strictly prohibit review gating and incentivization.
            </p>
          </div>

          <div className="bg-white border border-[#E0D4BD] p-4 rounded-2xl space-y-1.5">
            <h4 className="font-bold text-[#1C1510]">How do I export the consulting report as a PDF?</h4>
            <p className="text-[#554538] leading-relaxed">
              Click the "Export PDF" button in the top navigation or inside your audit view to generate a print-ready A4 executive consulting report.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
};
