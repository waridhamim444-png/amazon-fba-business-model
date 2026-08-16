import React, { useState } from 'react';
import { ShieldCheck, Lock, Mail, User as UserIcon, X, ArrowRight, CheckCircle2, AlertCircle, Sparkles } from 'lucide-react';
import { apiLogIn, apiSignUp, apiForgotPassword } from '../utils/api';
import { User } from '../types';

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSuccess: (user: User) => void;
  initialMode?: 'login' | 'signup';
}

export function AuthModal({ isOpen, onClose, onSuccess, initialMode = 'login' }: AuthModalProps) {
  const [mode, setMode] = useState<'login' | 'signup' | 'forgot'>(initialMode);
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [forgotSent, setForgotSent] = useState(false);

  if (!isOpen) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsLoading(true);

    try {
      if (mode === 'signup') {
        if (!name.trim()) throw new Error('Please enter your full name.');
        if (!email.trim()) throw new Error('Please enter your email address.');
        if (password.length < 6) throw new Error('Password must be at least 6 characters.');
        if (password !== confirmPassword) throw new Error('Passwords do not match.');

        const res = await apiSignUp({
          name: name.trim(),
          email: email.trim(),
          password,
          confirmPassword,
        });

        if (res.user) {
          onSuccess(res.user);
          onClose();
        }
      } else if (mode === 'login') {
        if (!email.trim() || !password) {
          throw new Error('Please enter both email and password.');
        }

        const res = await apiLogIn({
          email: email.trim(),
          password,
        });

        if (res.user) {
          onSuccess(res.user);
          onClose();
        }
      } else if (mode === 'forgot') {
        if (!email.trim()) throw new Error('Please enter your email address.');
        await apiForgotPassword(email.trim());
        setForgotSent(true);
      }
    } catch (err: any) {
      setError(err.message || 'An unexpected error occurred. Please try again.');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#0F0B08]/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div 
        id="auth-modal-card"
        className="bg-[#FFFFFF] rounded-2xl shadow-2xl border border-[#C59A3F]/40 w-full max-w-md overflow-hidden relative animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Top Decorative Header (Deep Espresso & Warm Gold) */}
        <div className="bg-[#17110C] p-6 text-[#FAF7F2] relative border-b border-[#382B1E]">
          <button
            id="btn-close-auth-modal"
            onClick={onClose}
            className="absolute top-4 right-4 text-[#A89885] hover:text-[#FAF7F2] p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
          
          <div className="flex items-center gap-2 text-[#E6CA65] mb-2">
            <ShieldCheck className="w-5 h-5 text-[#D4AF37]" />
            <span className="text-xs font-bold tracking-wider uppercase">FBA Business Analysis Platform</span>
          </div>

          <h2 className="text-xl font-bold tracking-tight text-[#FAF7F2]">
            {mode === 'login' && 'Client Portal Sign In'}
            {mode === 'signup' && 'Create Client Account'}
            {mode === 'forgot' && 'Reset Your Password'}
          </h2>
          <p className="text-xs text-[#D5C6AA] mt-1">
            {mode === 'login' && 'Access your Amazon FBA audits, Free Summaries, and Paid Full Reports.'}
            {mode === 'signup' && 'Register to manage private ASIN audits and download certified PDF reports.'}
            {mode === 'forgot' && 'Enter your registered email to receive account recovery instructions.'}
          </p>
        </div>

        {/* Tab Switcher */}
        {mode !== 'forgot' && (
          <div className="flex border-b border-[#EBE1CD] bg-[#FAF7F2]">
            <button
              id="tab-auth-login"
              type="button"
              onClick={() => { setMode('login'); setError(null); }}
              className={`flex-1 py-3 text-xs font-bold text-center transition-colors border-b-2 cursor-pointer ${
                mode === 'login'
                  ? 'border-[#C59A3F] text-[#8C6221] bg-white'
                  : 'border-transparent text-[#7A6959] hover:text-[#1C1510]'
              }`}
            >
              Sign In
            </button>
            <button
              id="tab-auth-signup"
              type="button"
              onClick={() => { setMode('signup'); setError(null); }}
              className={`flex-1 py-3 text-xs font-bold text-center transition-colors border-b-2 cursor-pointer ${
                mode === 'signup'
                  ? 'border-[#C59A3F] text-[#8C6221] bg-white'
                  : 'border-transparent text-[#7A6959] hover:text-[#1C1510]'
              }`}
            >
              Create Account
            </button>
          </div>
        )}

        {/* Form Body */}
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && (
            <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl p-3 flex items-start gap-2.5 text-xs text-[#991B1B]">
              <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {mode === 'forgot' && forgotSent ? (
            <div className="bg-[#FAF4EB] border border-[#DFCBB0] rounded-xl p-4 text-center space-y-3">
              <CheckCircle2 className="w-8 h-8 text-[#8C6221] mx-auto" />
              <p className="text-xs font-bold text-[#3D2B13]">
                Password reset instructions dispatched to <span className="underline">{email}</span>.
              </p>
              <button
                type="button"
                onClick={() => { setMode('login'); setForgotSent(false); }}
                className="text-xs font-bold text-[#8C6221] hover:underline cursor-pointer"
              >
                Back to Sign In
              </button>
            </div>
          ) : (
            <>
              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-bold text-[#2A2016] mb-1">
                    Full Name <span className="text-[#991B1B]">*</span>
                  </label>
                  <div className="relative">
                    <UserIcon className="w-4 h-4 text-[#8A7A6B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="input-signup-name"
                      type="text"
                      required
                      value={name}
                      onChange={(e) => setName(e.target.value)}
                      placeholder="e.g. Alex Rahman"
                      className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-lg focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] outline-none transition text-[#1C1510] font-medium"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-xs font-bold text-[#2A2016] mb-1">
                  Email Address <span className="text-[#991B1B]">*</span>
                </label>
                <div className="relative">
                  <Mail className="w-4 h-4 text-[#8A7A6B] absolute left-3 top-1/2 -translate-y-1/2" />
                  <input
                    id="input-auth-email"
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="client@company.com"
                    className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-lg focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] outline-none transition text-[#1C1510] font-medium"
                  />
                </div>
              </div>

              {mode !== 'forgot' && (
                <div>
                  <div className="flex items-center justify-between mb-1">
                    <label className="block text-xs font-bold text-[#2A2016]">
                      Password <span className="text-[#991B1B]">*</span>
                    </label>
                    {mode === 'login' && (
                      <button
                        type="button"
                        onClick={() => { setMode('forgot'); setError(null); }}
                        className="text-[11px] text-[#8C6221] hover:underline font-semibold cursor-pointer"
                      >
                        Forgot password?
                      </button>
                    )}
                  </div>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#8A7A6B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="input-auth-password"
                      type="password"
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-lg focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] outline-none transition text-[#1C1510]"
                    />
                  </div>
                </div>
              )}

              {mode === 'signup' && (
                <div>
                  <label className="block text-xs font-bold text-[#2A2016] mb-1">
                    Confirm Password <span className="text-[#991B1B]">*</span>
                  </label>
                  <div className="relative">
                    <Lock className="w-4 h-4 text-[#8A7A6B] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      id="input-signup-confirm-password"
                      type="password"
                      required
                      value={confirmPassword}
                      onChange={(e) => setConfirmPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-9 pr-3 py-2 text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-lg focus:ring-2 focus:ring-[#C59A3F] focus:border-[#C59A3F] outline-none transition text-[#1C1510]"
                    />
                  </div>
                </div>
              )}

              <button
                id="btn-auth-submit"
                type="submit"
                disabled={isLoading}
                className="w-full py-3 px-4 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] hover:to-[#C59A3F] text-[#140E09] text-xs font-black rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed border border-[#E6CA65]/40"
              >
                {isLoading ? (
                  <span className="inline-block w-4 h-4 border-2 border-[#140E09] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <span>
                      {mode === 'login' && 'Sign In to Portal'}
                      {mode === 'signup' && 'Create & Start Auditing'}
                      {mode === 'forgot' && 'Send Reset Instructions'}
                    </span>
                    <ArrowRight className="w-4 h-4 text-[#140E09]" />
                  </>
                )}
              </button>
            </>
          )}

          {mode === 'forgot' && !forgotSent && (
            <div className="text-center pt-2">
              <button
                type="button"
                onClick={() => { setMode('login'); setError(null); }}
                className="text-xs text-[#6B5A4B] hover:text-[#1C1510] font-semibold cursor-pointer"
              >
                ← Back to Sign In
              </button>
            </div>
          )}

          <div className="pt-2 text-center text-[11px] text-[#806E5E]">
            <span>Encrypted SSL 256-bit authentication • Multi-tenant data privacy</span>
          </div>
        </form>
      </div>
    </div>
  );
}
