import React, { useState } from 'react';
import { ShieldCheck, Lock, CreditCard, Smartphone, CheckCircle2, AlertCircle, Sparkles, X, ArrowRight, FileText, Zap } from 'lucide-react';
import { AuditRecord } from '../types';
import { apiVerifyTransaction, apiSandboxPay } from '../utils/api';

interface PaymentModalProps {
  isOpen: boolean;
  onClose: () => void;
  audit: AuditRecord | null;
  onPaymentSuccess: (updatedAudit: AuditRecord) => void;
}

export function PaymentModal({ isOpen, onClose, audit, onPaymentSuccess }: PaymentModalProps) {
  const [method, setMethod] = useState<'bKash' | 'Nagad' | 'Card' | 'SSLCommerz'>('bKash');
  const [transactionId, setTransactionId] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (!isOpen || !audit) return null;

  const handleVerifyPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setIsProcessing(true);

    try {
      if (!transactionId.trim()) {
        throw new Error('Please enter the payment Transaction ID received after sending 299৳.');
      }

      const res = await apiVerifyTransaction({
        auditId: audit.id,
        method,
        transactionId: transactionId.trim(),
        accountNumber: phoneNumber.trim(),
      });

      if (res.audit) {
        onPaymentSuccess(res.audit);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Payment verification failed. Please verify your transaction ID.');
    } finally {
      setIsProcessing(false);
    }
  };

  const handleInstantSandboxPayment = async () => {
    setError(null);
    setIsProcessing(true);

    try {
      const res = await apiSandboxPay({
        auditId: audit.id,
        method,
        phoneNumber: phoneNumber || '01712345678',
      });

      if (res.audit) {
        onPaymentSuccess(res.audit);
        onClose();
      }
    } catch (err: any) {
      setError(err.message || 'Sandbox verification failed.');
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-[#0F0B08]/80 backdrop-blur-xs flex items-center justify-center p-4">
      <div 
        id="payment-modal-container"
        className="bg-[#FFFFFF] rounded-2xl shadow-2xl border border-[#C59A3F]/40 w-full max-w-xl overflow-hidden relative animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header Banner (Deep Espresso & Warm Gold) */}
        <div className="bg-[#17110C] p-6 text-[#FAF7F2] relative border-b border-[#382B1E]">
          <button
            id="btn-close-payment-modal"
            onClick={onClose}
            className="absolute top-4 right-4 text-[#A89885] hover:text-[#FAF7F2] p-1 rounded-lg transition-colors cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-[#E6CA65] mb-2">
            <Sparkles className="w-5 h-5 text-[#D4AF37]" />
            <span className="text-xs font-bold uppercase tracking-wider">Executive Amazon FBA Deliverable</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-[#FAF7F2] tracking-tight">Unlock FULL AUDIT REPORT</h2>
              <p className="text-xs text-[#D5C6AA] mt-0.5">
                Target ASIN: <span className="font-mono text-[#E6CA65] font-bold">{audit.asin || 'Listing'}</span> ({audit.marketplace})
              </p>
            </div>
            <div className="text-left sm:text-right">
              <span className="text-3xl font-black text-[#FAF7F2]">299৳</span>
              <span className="text-xs text-[#A89885] block font-medium">One-time payment</span>
            </div>
          </div>
        </div>

        {/* Deliverable Highlights (Cream / Gold Accent) */}
        <div className="bg-[#FAF4EB] border-b border-[#E0D4BD] p-4">
          <div className="text-xs font-bold text-[#4B3410] mb-2.5 flex items-center gap-2">
            <FileText className="w-4 h-4 text-[#8C6221]" />
            <span>Included in the Full Audit Report:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-[#3D2B13]">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#8C6221] shrink-0" />
              <span>Full 4-Pillar Deep Diagnostic Root Causes</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#8C6221] shrink-0" />
              <span>Interactive Seller Central Missing Data Matrix</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#8C6221] shrink-0" />
              <span>Phased SOP Steps (Days 1–7 to Month 2+)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-[#8C6221] shrink-0" />
              <span>Certified A4 Corporate PDF Download</span>
            </div>
          </div>
        </div>

        {/* Payment Form */}
        <div className="p-6 space-y-5">
          {error && (
            <div className="bg-[#FEF2F2] border border-[#FCA5A5] rounded-xl p-3 flex items-start gap-2.5 text-xs text-[#991B1B]">
              <AlertCircle className="w-4 h-4 text-[#DC2626] shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-bold text-[#2A2016] mb-2">
              Select Payment Gateway (BDT 299৳)
            </label>
            <div className="grid grid-cols-3 gap-2.5">
              <button
                type="button"
                id="btn-pay-method-bkash"
                onClick={() => setMethod('bKash')}
                className={`p-3 rounded-xl border text-center transition cursor-pointer flex flex-col items-center gap-1 ${
                  method === 'bKash'
                    ? 'border-[#C59A3F] bg-[#FAF4EB] ring-2 ring-[#C59A3F]/30 text-[#1C1510] font-bold shadow-xs'
                    : 'border-[#E0D4BD] hover:border-[#D5C7AF] bg-[#FAF7F2] text-[#4A3B2C]'
                }`}
              >
                <Smartphone className="w-5 h-5 text-[#E11D48]" />
                <span className="text-xs">bKash</span>
              </button>

              <button
                type="button"
                id="btn-pay-method-nagad"
                onClick={() => setMethod('Nagad')}
                className={`p-3 rounded-xl border text-center transition cursor-pointer flex flex-col items-center gap-1 ${
                  method === 'Nagad'
                    ? 'border-[#C59A3F] bg-[#FAF4EB] ring-2 ring-[#C59A3F]/30 text-[#1C1510] font-bold shadow-xs'
                    : 'border-[#E0D4BD] hover:border-[#D5C7AF] bg-[#FAF7F2] text-[#4A3B2C]'
                }`}
              >
                <Smartphone className="w-5 h-5 text-[#D97706]" />
                <span className="text-xs">Nagad</span>
              </button>

              <button
                type="button"
                id="btn-pay-method-card"
                onClick={() => setMethod('Card')}
                className={`p-3 rounded-xl border text-center transition cursor-pointer flex flex-col items-center gap-1 ${
                  method === 'Card'
                    ? 'border-[#C59A3F] bg-[#FAF4EB] ring-2 ring-[#C59A3F]/30 text-[#1C1510] font-bold shadow-xs'
                    : 'border-[#E0D4BD] hover:border-[#D5C7AF] bg-[#FAF7F2] text-[#4A3B2C]'
                }`}
              >
                <CreditCard className="w-5 h-5 text-[#8C6221]" />
                <span className="text-xs">Card / Bank</span>
              </button>
            </div>
          </div>

          {/* Payment Instructions Box */}
          <div className="bg-[#FAF7F2] border border-[#E0D4BD] rounded-xl p-3.5 text-xs text-[#3D2B13] space-y-2">
            <div className="font-bold text-[#1C1510] flex items-center justify-between">
              <span>{method} Payment Instructions:</span>
              <span className="bg-[#241A13] text-[#E6CA65] text-[11px] px-2 py-0.5 rounded font-bold border border-[#C59A3F]/40">
                Amount: 299৳
              </span>
            </div>
            {method === 'bKash' && (
              <ol className="list-decimal list-inside space-y-1 text-[#4B3B2B]">
                <li>Go to your bKash app or dial <code className="bg-[#EBE1CD] px-1 rounded text-[#1C1510] font-mono">*247#</code>.</li>
                <li>Choose <strong>Send Money</strong> or <strong>Make Payment</strong> to Merchant / Personal: <strong className="text-[#1C1510] font-mono">01711-000299</strong>.</li>
                <li>Enter Amount: <strong className="text-[#1C1510]">299</strong> BDT. Reference: <strong className="text-[#1C1510] font-mono">{audit.asin || 'FBA'}</strong>.</li>
                <li>Copy the <strong>TrxID</strong> and enter below to verify.</li>
              </ol>
            )}
            {method === 'Nagad' && (
              <ol className="list-decimal list-inside space-y-1 text-[#4B3B2B]">
                <li>Open Nagad app or dial <code className="bg-[#EBE1CD] px-1 rounded text-[#1C1510] font-mono">*167#</code>.</li>
                <li>Choose <strong>Send Money</strong> to Merchant: <strong className="text-[#1C1510] font-mono">01711-000299</strong>.</li>
                <li>Enter Amount: <strong className="text-[#1C1510]">299</strong> BDT.</li>
                <li>Copy the <strong>Nagad TrxID</strong> and enter below to verify.</li>
              </ol>
            )}
            {method === 'Card' && (
              <p className="text-[#4B3B2B]">
                Direct debit/credit cards (Visa, MasterCard, Amex) and online banking via SSLCommerz gateway. Enter your card authorization or transaction reference code below.
              </p>
            )}
          </div>

          {/* Verification Form */}
          <form onSubmit={handleVerifyPayment} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-bold text-[#2A2016] mb-1">
                  Sender Mobile / Account
                </label>
                <input
                  id="input-payment-phone"
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full px-3 py-2 text-sm bg-[#FAF8F4] border border-[#D5C7AF] rounded-lg focus:ring-2 focus:ring-[#C59A3F] outline-none text-[#1C1510]"
                />
              </div>
              <div>
                <label className="block text-xs font-bold text-[#2A2016] mb-1">
                  Transaction ID (TrxID) <span className="text-[#991B1B]">*</span>
                </label>
                <input
                  id="input-payment-trxid"
                  type="text"
                  required
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="e.g. 9J87K654"
                  className="w-full px-3 py-2 text-sm font-mono uppercase bg-[#FAF8F4] border border-[#D5C7AF] rounded-lg focus:ring-2 focus:ring-[#C59A3F] outline-none text-[#1C1510] font-bold"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                id="btn-verify-payment-submit"
                type="submit"
                disabled={isProcessing}
                className="w-full sm:flex-1 py-3 px-4 bg-gradient-to-r from-[#D4AF37] to-[#B3872F] hover:from-[#E0BE4D] hover:to-[#C59A3F] text-[#140E09] text-xs font-black rounded-xl shadow-md transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50 border border-[#E6CA65]/40"
              >
                {isProcessing ? (
                  <span className="inline-block w-4 h-4 border-2 border-[#140E09] border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Lock className="w-4 h-4 text-[#140E09]" />
                    <span>Verify & Unlock (299৳)</span>
                  </>
                )}
              </button>

              <button
                id="btn-instant-sandbox-pay"
                type="button"
                onClick={handleInstantSandboxPayment}
                disabled={isProcessing}
                className="w-full sm:w-auto py-3 px-4 bg-[#1C1510] hover:bg-[#2E2218] text-[#E6CA65] text-xs font-bold rounded-xl border border-[#C59A3F]/50 transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                title="Simulate successful payment verification for testing"
              >
                <Zap className="w-3.5 h-3.5 text-[#D4AF37]" />
                <span>Instant Test Verify</span>
              </button>
            </div>
          </form>

          <div className="text-center text-[11px] text-[#806E5E] flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-[#8C6221]" />
            <span>Secure 256-bit backend cryptographic payment verification</span>
          </div>
        </div>
      </div>
    </div>
  );
}
