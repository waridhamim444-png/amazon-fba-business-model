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
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-900/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div 
        id="payment-modal-container"
        className="bg-white rounded-2xl shadow-2xl border border-slate-200 w-full max-w-xl overflow-hidden relative animate-in fade-in zoom-in-95 duration-200"
      >
        {/* Header Banner */}
        <div className="bg-gradient-to-r from-slate-900 via-blue-950 to-indigo-950 p-6 text-white relative">
          <button
            id="btn-close-payment-modal"
            onClick={onClose}
            className="absolute top-4 right-4 text-slate-400 hover:text-white p-1 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 text-amber-400 mb-2">
            <Sparkles className="w-5 h-5" />
            <span className="text-xs font-semibold uppercase tracking-wider">Premium Amazon FBA Deliverable</span>
          </div>

          <div className="flex flex-col sm:flex-row sm:items-baseline justify-between gap-2">
            <div>
              <h2 className="text-xl font-bold text-white tracking-tight">Unlock FULL AUDIT REPORT</h2>
              <p className="text-xs text-slate-300 mt-0.5">
                Target ASIN: <span className="font-mono text-amber-300 font-semibold">{audit.asin || 'Listing'}</span> ({audit.marketplace})
              </p>
            </div>
            <div className="text-right">
              <span className="text-3xl font-black text-white">299৳</span>
              <span className="text-xs text-slate-300 block font-normal">One-time payment</span>
            </div>
          </div>
        </div>

        {/* Deliverable Highlights */}
        <div className="bg-blue-50/70 border-b border-blue-100 p-4">
          <div className="text-xs font-semibold text-blue-950 mb-2 flex items-center gap-1.5">
            <FileText className="w-4 h-4 text-blue-700" />
            <span>What is included in the Full Audit Report:</span>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-xs text-slate-700">
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Full 4-Pillar Deep Diagnostic Root Causes</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Interactive Seller Central Missing Data Matrix</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Phased SOP Steps (Days 1–7 to Month 2+)</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-600 shrink-0" />
              <span>Certified A4 Corporate PDF Download</span>
            </div>
          </div>
        </div>

        {/* Payment Form */}
        <div className="p-6 space-y-5">
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-xl p-3 flex items-start gap-2.5 text-xs text-red-700">
              <AlertCircle className="w-4 h-4 text-red-500 shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          {/* Payment Method Selector */}
          <div>
            <label className="block text-xs font-semibold text-slate-700 mb-2">
              Select Payment Gateway (BDT 299৳)
            </label>
            <div className="grid grid-cols-3 gap-2">
              <button
                type="button"
                id="btn-pay-method-bkash"
                onClick={() => setMethod('bKash')}
                className={`p-3 rounded-xl border text-center transition cursor-pointer flex flex-col items-center gap-1 ${
                  method === 'bKash'
                    ? 'border-pink-600 bg-pink-50/60 ring-2 ring-pink-500/20 text-pink-900 font-bold'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <Smartphone className="w-5 h-5 text-pink-600" />
                <span className="text-xs">bKash</span>
              </button>

              <button
                type="button"
                id="btn-pay-method-nagad"
                onClick={() => setMethod('Nagad')}
                className={`p-3 rounded-xl border text-center transition cursor-pointer flex flex-col items-center gap-1 ${
                  method === 'Nagad'
                    ? 'border-amber-600 bg-amber-50/60 ring-2 ring-amber-500/20 text-amber-900 font-bold'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <Smartphone className="w-5 h-5 text-amber-600" />
                <span className="text-xs">Nagad</span>
              </button>

              <button
                type="button"
                id="btn-pay-method-card"
                onClick={() => setMethod('Card')}
                className={`p-3 rounded-xl border text-center transition cursor-pointer flex flex-col items-center gap-1 ${
                  method === 'Card'
                    ? 'border-blue-600 bg-blue-50/60 ring-2 ring-blue-500/20 text-blue-900 font-bold'
                    : 'border-slate-200 hover:border-slate-300 text-slate-700'
                }`}
              >
                <CreditCard className="w-5 h-5 text-blue-600" />
                <span className="text-xs">Card / Bank</span>
              </button>
            </div>
          </div>

          {/* Payment Instructions Box */}
          <div className="bg-slate-50 border border-slate-200 rounded-xl p-3.5 text-xs text-slate-700 space-y-2">
            <div className="font-semibold text-slate-900 flex items-center justify-between">
              <span>{method} Payment Instructions:</span>
              <span className="bg-emerald-100 text-emerald-800 text-[11px] px-2 py-0.5 rounded-full font-medium">
                Amount: 299৳
              </span>
            </div>
            {method === 'bKash' && (
              <ol className="list-decimal list-inside space-y-1 text-slate-600">
                <li>Go to your bKash app or dial <code className="bg-slate-200 px-1 rounded text-slate-900 font-mono">*247#</code>.</li>
                <li>Choose <strong>Send Money</strong> or <strong>Make Payment</strong> to Merchant / Personal: <strong className="text-slate-900 font-mono">01711-000299</strong>.</li>
                <li>Enter Amount: <strong className="text-slate-900">299</strong> BDT. Reference: <strong className="text-slate-900 font-mono">{audit.asin || 'FBA'}</strong>.</li>
                <li>Copy the <strong>TrxID</strong> and enter below to verify.</li>
              </ol>
            )}
            {method === 'Nagad' && (
              <ol className="list-decimal list-inside space-y-1 text-slate-600">
                <li>Open Nagad app or dial <code className="bg-slate-200 px-1 rounded text-slate-900 font-mono">*167#</code>.</li>
                <li>Choose <strong>Send Money</strong> to Merchant: <strong className="text-slate-900 font-mono">01711-000299</strong>.</li>
                <li>Enter Amount: <strong className="text-slate-900">299</strong> BDT.</li>
                <li>Copy the <strong>Nagad TrxID</strong> and enter below to verify.</li>
              </ol>
            )}
            {method === 'Card' && (
              <p className="text-slate-600">
                Direct debit/credit cards (Visa, MasterCard, Amex) and online banking via SSLCommerz gateway. Enter your card authorization or transaction reference code below.
              </p>
            )}
          </div>

          {/* Verification Form */}
          <form onSubmit={handleVerifyPayment} className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Sender Mobile / Account
                </label>
                <input
                  id="input-payment-phone"
                  type="text"
                  value={phoneNumber}
                  onChange={(e) => setPhoneNumber(e.target.value)}
                  placeholder="017XXXXXXXX"
                  className="w-full px-3 py-2 text-sm border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Transaction ID (TrxID) <span className="text-red-500">*</span>
                </label>
                <input
                  id="input-payment-trxid"
                  type="text"
                  required
                  value={transactionId}
                  onChange={(e) => setTransactionId(e.target.value)}
                  placeholder="e.g. 9J87K654"
                  className="w-full px-3 py-2 text-sm font-mono uppercase border border-slate-300 rounded-lg focus:ring-2 focus:ring-blue-500 outline-none"
                />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row items-center gap-3 pt-2">
              <button
                id="btn-verify-payment-submit"
                type="submit"
                disabled={isProcessing}
                className="w-full sm:flex-1 py-2.5 px-4 bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold rounded-xl shadow-md hover:shadow-lg transition flex items-center justify-center gap-2 cursor-pointer disabled:opacity-50"
              >
                {isProcessing ? (
                  <span className="inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                ) : (
                  <>
                    <Lock className="w-4 h-4" />
                    <span>Verify & Unlock (299৳)</span>
                  </>
                )}
              </button>

              <button
                id="btn-instant-sandbox-pay"
                type="button"
                onClick={handleInstantSandboxPayment}
                disabled={isProcessing}
                className="w-full sm:w-auto py-2.5 px-3.5 bg-slate-900 hover:bg-slate-800 text-amber-300 text-xs font-semibold rounded-xl border border-slate-700 transition flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50"
                title="Simulate successful payment verification for testing"
              >
                <Zap className="w-3.5 h-3.5 text-amber-400" />
                <span>Instant Test Verify</span>
              </button>
            </div>
          </form>

          <div className="text-center text-[11px] text-slate-400 flex items-center justify-center gap-1.5">
            <ShieldCheck className="w-3.5 h-3.5 text-slate-500" />
            <span>Secure 256-bit backend cryptographic payment verification</span>
          </div>
        </div>
      </div>
    </div>
  );
}
