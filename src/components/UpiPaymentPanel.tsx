import { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Check,
  CheckCircle2,
  Copy,
  ExternalLink,
  ShieldCheck,
  Smartphone,
} from 'lucide-react';
import { formatINR } from '../data/catalog';

interface UpiPaymentPanelProps {
  orderRefs: string[];
  payeeName: string;
  initialUpiId?: string;
  amount: number;
  onConfirmPaid: (upiRef: string) => Promise<void>;
  onPayLater?: () => void;
  title?: string;
}

const UPI_APPS = [
  { id: 'gpay', label: 'Google Pay', scheme: 'tez://upi/pay' },
  { id: 'phonepe', label: 'PhonePe', scheme: 'phonepe://pay' },
  { id: 'paytm', label: 'Paytm', scheme: 'paytmmp://pay' },
  { id: 'any', label: 'BHIM / Any UPI', scheme: 'upi://pay' },
];

export function UpiPaymentPanel({
  orderRefs,
  payeeName,
  initialUpiId = '',
  amount,
  onConfirmPaid,
  onPayLater,
  title = 'Pay Directly via UPI',
}: UpiPaymentPanelProps) {
  const [upiId, setUpiId] = useState(initialUpiId || 'farm2market@upi');
  const [utrRef, setUtrRef] = useState('');
  const [copied, setCopied] = useState(false);
  const [confirming, setConfirming] = useState(false);
  const [error, setError] = useState('');

  const cleanUpi = upiId.trim();
  const isValidUpiFormat = /^[a-zA-Z0-9._\-]{2,}@[a-zA-Z]{2,}$/.test(cleanUpi);
  const txnNote = `F2M ${orderRefs[0] || 'order'}`.slice(0, 40);
  const params = new URLSearchParams({
    pa: isValidUpiFormat ? cleanUpi : 'farm2market@upi',
    pn: payeeName.slice(0, 40) || 'Farm2Market Seller',
    am: amount.toFixed(2),
    cu: 'INR',
    tn: txnNote,
  });
  const standardUpiUri = `upi://pay?${params.toString()}`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(cleanUpi);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      setCopied(false);
    }
  };

  const handleConfirm = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const refTrim = utrRef.trim();
    if (refTrim.length < 6) {
      setError('Enter the 12-digit UPI UTR / transaction reference from your payment app.');
      return;
    }
    setConfirming(true);
    try {
      await onConfirmPaid(refTrim);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to confirm payment.');
    } finally {
      setConfirming(false);
    }
  };

  return (
    <div className="bg-white border border-[#DCE4D8] rounded-xl p-6 sm:p-8 space-y-6 text-left">
      <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3 pb-4 border-b border-[#DCE4D8]">
        <div>
          <p className="text-xs font-medium text-[#1B5E3A] flex items-center gap-1.5 mb-1">
            <ShieldCheck className="w-4 h-4" />
            Zero-Commission Direct UPI Payment
          </p>
          <h2 className="font-display text-2xl font-semibold text-[#14261B]">{title}</h2>
          <p className="text-xs text-[#4A5D50] mt-1 font-mono tabular-nums">
            Order Ref: {orderRefs.join(', ')}
          </p>
        </div>
        <div className="sm:text-right">
          <div className="text-xs text-[#4A5D50]">Amount Payable</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-[#1B5E3A]">
            {formatINR(amount)}
          </div>
        </div>
      </div>

      <div className="grid md:grid-cols-12 gap-6 items-start">
        {/* Live Scannable UPI QR Code */}
        <div className="md:col-span-5 flex flex-col items-center gap-3 p-5 rounded-xl bg-[#F1F5EE] border border-[#DCE4D8]">
          <div className="p-3 bg-white rounded-xl border border-[#DCE4D8]">
            <QRCodeSVG
              value={standardUpiUri}
              size={176}
              level="M"
              includeMargin={false}
              fgColor="#14261B"
              bgColor="#FFFFFF"
            />
          </div>
          <div className="text-center">
            <div className="text-xs font-semibold text-[#14261B]">
              Scan with any UPI App
            </div>
            <div className="text-[11px] text-[#4A5D50] mt-0.5">
              GPay · PhonePe · Paytm · BHIM · CRED
            </div>
          </div>
        </div>

        {/* Payee UPI ID + App Launch + UTR Confirmation */}
        <div className="md:col-span-7 space-y-5">
          <div>
            <label className="block text-xs font-semibold text-[#14261B] mb-1.5">
              Payee UPI ID (Direct to {payeeName})
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={upiId}
                onChange={(e) => setUpiId(e.target.value)}
                placeholder="farmer@okicici"
                className="flex-1 min-w-0 px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono focus:outline-none focus:border-[#1B5E3A]"
              />
              <button
                type="button"
                onClick={handleCopy}
                className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-white hover:bg-[#F1F5EE] text-xs font-semibold text-[#14261B] cursor-pointer whitespace-nowrap"
              >
                {copied ? <Check className="w-3.5 h-3.5 text-[#1B5E3A]" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
            {!initialUpiId && (
              <p className="text-[11px] text-[#B4690E] mt-1">
                This farm has not saved a personal UPI ID yet — verify or enter the seller&apos;s
                UPI ID above before paying.
              </p>
            )}
          </div>

          <div>
            <div className="flex items-center gap-1.5 text-xs font-semibold text-[#14261B] mb-2">
              <Smartphone className="w-3.5 h-3.5 text-[#1B5E3A]" />
              <span>Open Directly on Mobile</span>
            </div>
            <div className="grid grid-cols-2 gap-2">
              {UPI_APPS.map((app) => (
                <a
                  key={app.id}
                  href={`${app.scheme}?${params.toString()}`}
                  className="inline-flex items-center justify-between px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] hover:bg-[#F1F5EE] text-xs font-semibold text-[#14261B] transition-colors"
                >
                  <span>{app.label}</span>
                  <ExternalLink className="w-3.5 h-3.5 text-[#1B5E3A]" />
                </a>
              ))}
            </div>
          </div>

          <form onSubmit={handleConfirm} className="pt-3 border-t border-[#DCE4D8] space-y-3">
            <div>
              <label className="block text-xs font-semibold text-[#14261B] mb-1">
                Confirm UPI Transaction / UTR Reference *
              </label>
              <input
                type="text"
                required
                value={utrRef}
                onChange={(e) => setUtrRef(e.target.value)}
                placeholder="e.g., 435812940213"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono tabular-nums focus:outline-none focus:border-[#1B5E3A]"
              />
            </div>

            {error && (
              <div className="p-2.5 rounded-lg bg-red-50 border border-red-200 text-xs text-red-800">
                {error}
              </div>
            )}

            <div className="flex flex-wrap items-center gap-2.5">
              <button
                type="submit"
                disabled={confirming || !isValidUpiFormat}
                className="inline-flex items-center gap-1.5 px-5 py-2.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] disabled:opacity-60 text-white text-sm font-semibold cursor-pointer"
              >
                <CheckCircle2 className="w-4 h-4" />
                {confirming ? 'Confirming…' : 'Confirm Payment Paid'}
              </button>
              {onPayLater && (
                <button
                  type="button"
                  onClick={onPayLater}
                  className="px-4 py-2.5 rounded-lg border border-[#DCE4D8] text-xs font-semibold text-[#4A5D50] hover:bg-[#F1F5EE] cursor-pointer"
                >
                  Pay Later from Buyer Hub
                </button>
              )}
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
