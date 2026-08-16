import React, { useState } from 'react';
import {
  Mail,
  Phone,
  MessageSquare,
  Building2,
  User,
  Clock,
  MapPin,
  ExternalLink,
  Copy,
  Check,
  Send,
  Sparkles,
  ShieldCheck,
  Edit3,
  HelpCircle,
  ArrowRight
} from 'lucide-react';

interface ContactUsProps {
  onNavigateToSupport?: () => void;
  onStartNewAudit?: () => void;
}

export const ContactUs: React.FC<ContactUsProps> = ({
  onNavigateToSupport,
  onStartNewAudit,
}) => {
  // State for contact details with clearly editable placeholders
  const [contactName, setContactName] = useState<string>('[YOUR NAME]');
  const [contactEmail, setContactEmail] = useState<string>('[YOUR EMAIL]');
  const [contactWhatsApp, setContactWhatsApp] = useState<string>('[YOUR WHATSAPP NUMBER]');
  const [businessName, setBusinessName] = useState<string>('[YOUR BUSINESS NAME]');
  
  const [isEditingInfo, setIsEditingInfo] = useState<boolean>(false);
  const [copiedField, setCopiedField] = useState<string | null>(null);

  // Quick message state
  const [quickName, setQuickName] = useState<string>('');
  const [quickEmail, setQuickEmail] = useState<string>('');
  const [quickMessage, setQuickMessage] = useState<string>('');
  const [isSent, setIsSent] = useState<boolean>(false);

  const handleCopy = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2500);
  };

  const handleQuickSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickEmail.trim()) return;
    setIsSent(true);
    setTimeout(() => {
      setQuickName('');
      setQuickEmail('');
      setQuickMessage('');
    }, 1500);
  };

  return (
    <div id="contact-us-page" className="space-y-8 animate-in fade-in duration-200">
      {/* Header Banner */}
      <div className="bg-[#1C1510] rounded-3xl p-7 sm:p-9 text-[#FAF7F2] border border-[#C59A3F]/40 shadow-xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-96 bg-gradient-to-bl from-[#D4AF37]/15 via-transparent to-transparent pointer-events-none" />

        <div className="relative z-10 max-w-3xl">
          <div className="flex items-center gap-2 mb-3">
            <span className="bg-[#2D2115] text-[#E6CA65] border border-[#C59A3F]/60 text-[11px] font-extrabold uppercase tracking-wider px-3 py-1 rounded-md shadow-xs">
              Direct Contact & Advisory
            </span>
            <span className="text-xs text-[#A89885] font-mono">
              FBA Audit Team
            </span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-black tracking-tight text-[#FAF7F2] font-serif">
            Contact Us
          </h1>
          <p className="text-xs sm:text-sm text-[#D5C6AA] mt-2 leading-relaxed">
            We're here to help with your Amazon FBA audit, listing diagnostics, and account questions. Get in touch with our team directly.
          </p>
        </div>

        <div className="mt-6 pt-6 border-t border-[#382B1E] flex flex-wrap items-center justify-between gap-4 text-xs">
          <div className="flex items-center gap-4 text-[#D5C6AA]">
            <span className="flex items-center gap-1.5">
              <Clock className="w-4 h-4 text-[#E6CA65]" />
              Business Hours: Mon – Fri (9 AM – 6 PM)
            </span>
            <span>•</span>
            <span className="flex items-center gap-1.5">
              <ShieldCheck className="w-4 h-4 text-[#E6CA65]" />
              Confidential Consultation
            </span>
          </div>

          <button
            type="button"
            onClick={() => setIsEditingInfo(!isEditingInfo)}
            className="text-xs font-bold text-[#E6CA65] hover:text-[#FAF7F2] flex items-center gap-1.5 cursor-pointer transition bg-[#2A2016] px-3 py-1.5 rounded-lg border border-[#48392B]"
          >
            <Edit3 className="w-3.5 h-3.5" />
            <span>{isEditingInfo ? 'Save Details' : 'Customize Contact Placeholders'}</span>
          </button>
        </div>
      </div>

      {/* Editable Placeholders Customizer Drawer (when toggled) */}
      {isEditingInfo && (
        <div className="bg-[#FAF4EB] border-2 border-[#C59A3F] rounded-2xl p-5 sm:p-6 shadow-sm space-y-4 animate-in fade-in duration-200">
          <div className="flex items-center justify-between pb-3 border-b border-[#DFCBB0]">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-[#8C6221]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-[#1C1510]">
                Configure Store Owner / Agency Contact Placeholders
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setIsEditingInfo(false)}
              className="text-xs font-bold text-[#7A5318] hover:text-[#1C1510] cursor-pointer"
            >
              Done Editing
            </button>
          </div>
          <p className="text-xs text-[#6B5A4B]">
            Update these placeholders with your real agency/consultant information. The contact cards and direct links below will reflect your changes immediately.
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 pt-1">
            <div>
              <label className="block text-[11px] font-bold text-[#2A2016] mb-1">Name</label>
              <input
                type="text"
                value={contactName}
                onChange={(e) => setContactName(e.target.value)}
                placeholder="[YOUR NAME]"
                className="w-full px-3 py-2 text-xs bg-white border border-[#D5C7AF] rounded-lg focus:ring-1 focus:ring-[#C59A3F] outline-none text-[#1C1510] font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#2A2016] mb-1">Email</label>
              <input
                type="text"
                value={contactEmail}
                onChange={(e) => setContactEmail(e.target.value)}
                placeholder="[YOUR EMAIL]"
                className="w-full px-3 py-2 text-xs bg-white border border-[#D5C7AF] rounded-lg focus:ring-1 focus:ring-[#C59A3F] outline-none text-[#1C1510] font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#2A2016] mb-1">WhatsApp</label>
              <input
                type="text"
                value={contactWhatsApp}
                onChange={(e) => setContactWhatsApp(e.target.value)}
                placeholder="[YOUR WHATSAPP NUMBER]"
                className="w-full px-3 py-2 text-xs bg-white border border-[#D5C7AF] rounded-lg focus:ring-1 focus:ring-[#C59A3F] outline-none text-[#1C1510] font-semibold"
              />
            </div>
            <div>
              <label className="block text-[11px] font-bold text-[#2A2016] mb-1">Business / Brand</label>
              <input
                type="text"
                value={businessName}
                onChange={(e) => setBusinessName(e.target.value)}
                placeholder="[YOUR BUSINESS NAME]"
                className="w-full px-3 py-2 text-xs bg-white border border-[#D5C7AF] rounded-lg focus:ring-1 focus:ring-[#C59A3F] outline-none text-[#1C1510] font-semibold"
              />
            </div>
          </div>
        </div>
      )}

      {/* 4 Professional Contact Cards Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Principal Consultant */}
        <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="w-10 h-10 rounded-xl bg-[#FAF4EB] text-[#8C6221] border border-[#DFCBB0] flex items-center justify-center mb-3">
              <User className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A7A6B] block mb-0.5">
              Principal Consultant
            </span>
            <h3 className="text-sm font-extrabold text-[#1C1510] font-mono break-all">
              {contactName}
            </h3>
            <p className="text-[11px] text-[#6B5A4B] mt-1 leading-relaxed">
              Lead Amazon FBA Brand Strategist & Diagnostic Director.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(contactName, 'name')}
            className="w-full py-2 px-3 bg-[#FAF7F2] hover:bg-[#F4EFE6] text-[#1C1510] border border-[#D5C7AF] rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copiedField === 'name' ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5 text-[#8C6221]" />}
            <span>{copiedField === 'name' ? 'Copied!' : 'Copy Name'}</span>
          </button>
        </div>

        {/* Card 2: Official Business Email */}
        <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="w-10 h-10 rounded-xl bg-[#FAF4EB] text-[#8C6221] border border-[#DFCBB0] flex items-center justify-center mb-3">
              <Mail className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A7A6B] block mb-0.5">
              Email Address
            </span>
            <h3 className="text-sm font-extrabold text-[#1C1510] font-mono break-all">
              {contactEmail}
            </h3>
            <p className="text-[11px] text-[#6B5A4B] mt-1 leading-relaxed">
              For direct reports, case audits, and enterprise consulting.
            </p>
          </div>
          <a
            href={contactEmail.startsWith('[') ? '#' : `mailto:${contactEmail}`}
            onClick={(e) => {
              if (contactEmail.startsWith('[')) {
                e.preventDefault();
                handleCopy(contactEmail, 'email');
              }
            }}
            className="w-full py-2 px-3 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] text-[#140E09] rounded-xl text-xs font-black transition flex items-center justify-center gap-1.5 cursor-pointer shadow-2xs border border-[#E6CA65]/30 text-center"
          >
            <Mail className="w-3.5 h-3.5" />
            <span>Email Us</span>
          </a>
        </div>

        {/* Card 3: WhatsApp Direct Line */}
        <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="w-10 h-10 rounded-xl bg-[#FAF4EB] text-[#8C6221] border border-[#DFCBB0] flex items-center justify-center mb-3">
              <Phone className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A7A6B] block mb-0.5">
              WhatsApp Contact
            </span>
            <h3 className="text-sm font-extrabold text-[#1C1510] font-mono break-all">
              {contactWhatsApp}
            </h3>
            <p className="text-[11px] text-[#6B5A4B] mt-1 leading-relaxed">
              Instant chat for fast diagnostics and urgent listing queries.
            </p>
          </div>
          <a
            href={contactWhatsApp.startsWith('[') ? '#' : `https://wa.me/${contactWhatsApp.replace(/[^0-9]/g, '')}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={(e) => {
              if (contactWhatsApp.startsWith('[')) {
                e.preventDefault();
                handleCopy(contactWhatsApp, 'whatsapp');
              }
            }}
            className="w-full py-2 px-3 bg-[#1C1510] hover:bg-[#2F2318] text-[#E6CA65] border border-[#C59A3F]/50 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer text-center"
          >
            <MessageSquare className="w-3.5 h-3.5" />
            <span>WhatsApp Us</span>
          </a>
        </div>

        {/* Card 4: Enterprise Brand */}
        <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-2xl p-5 shadow-sm flex flex-col justify-between space-y-4">
          <div>
            <div className="w-10 h-10 rounded-xl bg-[#FAF4EB] text-[#8C6221] border border-[#DFCBB0] flex items-center justify-center mb-3">
              <Building2 className="w-5 h-5" />
            </div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#8A7A6B] block mb-0.5">
              Brand / Organization
            </span>
            <h3 className="text-sm font-extrabold text-[#1C1510] font-mono break-all">
              {businessName}
            </h3>
            <p className="text-[11px] text-[#6B5A4B] mt-1 leading-relaxed">
              Full-service Amazon business analysis & brand optimization.
            </p>
          </div>
          <button
            type="button"
            onClick={() => handleCopy(businessName, 'brand')}
            className="w-full py-2 px-3 bg-[#FAF7F2] hover:bg-[#F4EFE6] text-[#1C1510] border border-[#D5C7AF] rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 cursor-pointer"
          >
            {copiedField === 'brand' ? <Check className="w-3.5 h-3.5 text-[#15803D]" /> : <Copy className="w-3.5 h-3.5 text-[#8C6221]" />}
            <span>{copiedField === 'brand' ? 'Copied!' : 'Copy Brand'}</span>
          </button>
        </div>
      </div>

      {/* Main Interactive Contact Split Section */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Left Column: Quick Direct Message Form */}
        <div className="lg:col-span-7 bg-[#FFFFFF] border border-[#E0D4BD] rounded-3xl p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-start gap-3 pb-4 border-b border-[#EBE1CD]">
            <div className="w-1.5 h-8 bg-[#C59A3F] rounded-xs mt-0.5 shrink-0" />
            <div>
              <h2 className="text-base sm:text-lg font-bold text-[#1C1510]">
                Send a Quick Message to Our Specialists
              </h2>
              <p className="text-xs text-[#6B5A4B] mt-0.5">
                Leave your email and question. We will review your listing context and respond directly.
              </p>
            </div>
          </div>

          {isSent ? (
            <div className="bg-[#FAF4EB] border border-[#C59A3F] rounded-2xl p-6 text-center space-y-2.5">
              <Check className="w-8 h-8 text-[#8C6221] mx-auto" />
              <h4 className="text-sm font-bold text-[#1C1510]">Message Dispatched Successfully!</h4>
              <p className="text-xs text-[#554538]">
                Thank you. We will get back to you shortly.
              </p>
              <button
                type="button"
                onClick={() => setIsSent(false)}
                className="mt-2 text-xs font-bold text-[#8C6221] hover:underline cursor-pointer"
              >
                Send another message
              </button>
            </div>
          ) : (
            <form onSubmit={handleQuickSubmit} className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold text-[#2A2016] mb-1.5">Your Name</label>
                  <input
                    type="text"
                    required
                    value={quickName}
                    onChange={(e) => setQuickName(e.target.value)}
                    placeholder="e.g. Jordan Smith"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl focus:ring-2 focus:ring-[#C59A3F] outline-none text-[#1C1510]"
                  />
                </div>
                <div>
                  <label className="block text-xs font-bold text-[#2A2016] mb-1.5">Your Business Email</label>
                  <input
                    type="email"
                    required
                    value={quickEmail}
                    onChange={(e) => setQuickEmail(e.target.value)}
                    placeholder="e.g. jordan@brand.com"
                    className="w-full px-3.5 py-2.5 text-xs sm:text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl focus:ring-2 focus:ring-[#C59A3F] outline-none text-[#1C1510]"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-[#2A2016] mb-1.5">Your Question / Message</label>
                <textarea
                  required
                  rows={4}
                  value={quickMessage}
                  onChange={(e) => setQuickMessage(e.target.value)}
                  placeholder="How can we assist your brand? (e.g. competitor review analysis, conversion rate recovery, Vine program enrollment guidance)..."
                  className="w-full p-3.5 text-xs sm:text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-xl focus:ring-2 focus:ring-[#C59A3F] outline-none text-[#1C1510] leading-relaxed"
                />
              </div>

              <div className="flex items-center justify-between pt-2">
                <span className="text-[11px] text-[#806E5E]">Direct email inquiry</span>
                <button
                  type="submit"
                  className="px-6 py-2.5 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] text-[#140E09] text-xs font-black rounded-xl shadow-xs transition flex items-center gap-1.5 cursor-pointer border border-[#E6CA65]/30"
                >
                  <Send className="w-3.5 h-3.5" />
                  <span>Send Message</span>
                </button>
              </div>
            </form>
          )}
        </div>

        {/* Right Column: Support & Audit Quick Actions */}
        <div className="lg:col-span-5 space-y-4">
          {/* Action Box: Client Support Ticket */}
          <div className="bg-[#1C1510] text-[#FAF7F2] rounded-3xl p-6 border border-[#C59A3F]/40 shadow-md space-y-4">
            <div className="flex items-center gap-2 text-xs font-bold text-[#E6CA65]">
              <HelpCircle className="w-4 h-4 text-[#D4AF37]" />
              <span>Need Detailed Ticket Support?</span>
            </div>
            <h3 className="text-base font-bold text-[#FAF7F2]">
              Submit a formal client support ticket
            </h3>
            <p className="text-xs text-[#D5C6AA] leading-relaxed">
              If you need technical audit resolution, report classification support, or account inquiries, visit our full Client Support center with dedicated categories.
            </p>
            {onNavigateToSupport && (
              <button
                type="button"
                onClick={onNavigateToSupport}
                className="w-full py-2.5 px-4 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] text-[#140E09] text-xs font-black rounded-xl transition flex items-center justify-center gap-2 cursor-pointer shadow-xs border border-[#E6CA65]/30"
              >
                <span>Open Client Support Center</span>
                <ArrowRight className="w-4 h-4 text-[#140E09]" />
              </button>
            )}
          </div>

          {/* Action Box: Start Free Audit */}
          <div className="bg-[#FFFFFF] border border-[#E0D4BD] rounded-3xl p-6 shadow-sm space-y-3">
            <div className="flex items-center gap-2 text-xs font-bold text-[#8C6221]">
              <Sparkles className="w-4 h-4 text-[#C59A3F]" />
              <span>Free Diagnostic Tool</span>
            </div>
            <h3 className="text-sm font-bold text-[#1C1510]">
              Ready to analyze your Amazon ASIN?
            </h3>
            <p className="text-xs text-[#554538] leading-relaxed">
              Generate an instant, anti-hallucination 4-Pillar audit report with zero cost.
            </p>
            {onStartNewAudit && (
              <button
                type="button"
                onClick={onStartNewAudit}
                className="w-full py-2 px-4 bg-[#FAF7F2] hover:bg-[#F2ECE1] text-[#1C1510] border border-[#D5C7AF] text-xs font-bold rounded-xl transition flex items-center justify-center gap-1.5 cursor-pointer"
              >
                <span>Start New Free Audit</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
