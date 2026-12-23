import { useState } from 'react';
import { Bell, LogOut, Trash2 } from 'lucide-react';
import { formatINR, formatUnit } from '../data/catalog';
import { CATEGORY_LABELS, ORDER_STATUS_LABELS, t } from '../lib/i18n';
import {
  CategoryId,
  Complaint,
  HarvestAlert,
  Language,
  Order,
  UserProfile,
} from '../types';
import { UpiPaymentPanel } from './UpiPaymentPanel';

interface BuyerDashboardProps {
  lang: Language;
  profile: UserProfile;
  orders: Order[];
  alerts: HarvestAlert[];
  complaints: Complaint[];
  onCancelOrder: (orderId: string) => Promise<void>;
  onMarkPaid: (orderId: string, upiRef?: string) => Promise<void>;
  onDeleteAlert: (alertId: string) => Promise<void>;
  onSubmitComplaint: (subject: string, details: string, orderId: string) => Promise<void>;
  onOpenChat: () => void;
  onBrowseMarket: () => void;
  onSignOut: () => void;
}

const PROGRESS_STEPS: Order['status'][] = [
  'pending',
  'accepted',
  'packed',
  'in_transit',
  'delivered',
];

export function BuyerDashboard({
  lang,
  profile,
  orders,
  alerts,
  complaints,
  onCancelOrder,
  onMarkPaid,
  onDeleteAlert,
  onSubmitComplaint,
  onOpenChat,
  onBrowseMarket,
  onSignOut,
}: BuyerDashboardProps) {
  const [tab, setTab] = useState<'orders' | 'alerts' | 'support'>('orders');
  const [subject, setSubject] = useState('');
  const [details, setDetails] = useState('');
  const [orderRef, setOrderRef] = useState('');
  const [notice, setNotice] = useState('');
  const [payingOrder, setPayingOrder] = useState<Order | null>(null);

  const totalSpent = orders
    .filter((o) => o.status !== 'cancelled' && o.status !== 'rejected')
    .reduce((sum, o) => sum + o.totalAmount, 0);

  const handleComplaint = async (e: React.FormEvent) => {
    e.preventDefault();
    if (subject.trim().length < 3 || details.trim().length < 5) {
      setNotice('Please describe the issue briefly.');
      return;
    }
    await onSubmitComplaint(subject.trim(), details.trim(), orderRef.trim());
    setSubject('');
    setDetails('');
    setOrderRef('');
    setNotice('Issue reported to platform support.');
  };

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20 space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#DCE4D8] pb-6">
        <div>
          <p className="text-xs font-medium text-[#1B5E3A] mb-1 capitalize">
            {profile.businessType || 'Buyer'} Account · {profile.district || 'India'}
            {profile.state ? `, ${profile.state}` : ''}
          </p>
          <h1 className="font-display text-3xl font-semibold text-[#14261B]">
            {t(lang, 'buyerDashboardTitle')}
          </h1>
          <p className="text-sm text-[#4A5D50] mt-1">{profile.displayName}</p>
        </div>
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onBrowseMarket}
            className="px-4 py-2.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-sm font-semibold cursor-pointer"
          >
            {t(lang, 'browseProduce')}
          </button>
          <button
            type="button"
            onClick={onOpenChat}
            className="px-4 py-2.5 rounded-lg border border-[#DCE4D8] bg-white hover:bg-[#F1F5EE] text-sm font-medium text-[#14261B] cursor-pointer"
          >
            Messages
          </button>
          <button
            type="button"
            onClick={onSignOut}
            className="inline-flex items-center gap-1.5 px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-white text-sm text-[#4A5D50] cursor-pointer"
          >
            <LogOut className="w-4 h-4" />
            {t(lang, 'signOut')}
          </button>
        </div>
      </div>

      {/* KPI Summary */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-5">
        <div className="bg-white border border-[#DCE4D8] rounded-xl p-5">
          <div className="text-xs text-[#4A5D50]">Total Direct Orders</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-[#14261B] mt-1">
            {orders.length}
          </div>
        </div>
        <div className="bg-white border border-[#DCE4D8] rounded-xl p-5">
          <div className="text-xs text-[#4A5D50]">Total Purchased</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-[#14261B] mt-1">
            {formatINR(totalSpent)}
          </div>
        </div>
        <div className="bg-white border border-[#DCE4D8] rounded-xl p-5">
          <div className="text-xs text-[#4A5D50]">Active Harvest Alerts</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-[#14261B] mt-1">
            {alerts.length}
          </div>
        </div>
        <div className="bg-white border border-[#DCE4D8] rounded-xl p-5">
          <div className="text-xs text-[#4A5D50]">Broker Commission Paid</div>
          <div className="font-mono tabular-nums text-2xl font-semibold text-[#1B5E3A] mt-1">
            ₹0
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-1.5">
        {[
          { id: 'orders', label: `Order Tracking (${orders.length})` },
          { id: 'alerts', label: `Harvest Alerts (${alerts.length})` },
          { id: 'support', label: t(lang, 'fileComplaint') },
        ].map((item) => (
          <button
            key={item.id}
            type="button"
            onClick={() => setTab(item.id as typeof tab)}
            className={`px-4 py-2 rounded-md text-xs font-semibold cursor-pointer ${
              tab === item.id ? 'bg-[#1B5E3A] text-white' : 'bg-[#F1F5EE] text-[#4A5D50]'
            }`}
          >
            {item.label}
          </button>
        ))}
      </div>

      {notice && (
        <div className="p-3.5 rounded-lg bg-[#F1F5EE] border border-[#DCE4D8] text-sm text-[#14261B]">
          {notice}
        </div>
      )}

      {tab === 'orders' && (
        <div className="space-y-4">
          {payingOrder && (
            <div className="space-y-2">
              <UpiPaymentPanel
                orderRefs={[payingOrder.orderId]}
                payeeName={payingOrder.farmerName || 'Verified Farm'}
                initialUpiId={payingOrder.upiId}
                amount={payingOrder.totalAmount}
                title={`Complete UPI Payment — ${payingOrder.productName}`}
                onConfirmPaid={async (utr) => {
                  await onMarkPaid(payingOrder.orderId, utr);
                  setPayingOrder(null);
                  setNotice(`Payment confirmed for ${payingOrder.orderId} (UTR: ${utr}).`);
                }}
                onPayLater={() => setPayingOrder(null)}
              />
            </div>
          )}
          {orders.length === 0 ? (
            <div className="bg-white border border-[#DCE4D8] rounded-xl p-10 text-center space-y-3">
              <p className="text-sm text-[#4A5D50]">
                You haven&apos;t placed any direct farm orders yet.
              </p>
              <button
                type="button"
                onClick={onBrowseMarket}
                className="px-5 py-2.5 rounded-lg bg-[#1B5E3A] text-white text-sm font-semibold cursor-pointer"
              >
                Explore Fresh Harvests
              </button>
            </div>
          ) : (
            orders.map((order) => {
              const stepIdx = PROGRESS_STEPS.indexOf(order.status);
              const isTerminalNeg = order.status === 'cancelled' || order.status === 'rejected';
              return (
                <div
                  key={order.orderId}
                  className="bg-white border border-[#DCE4D8] rounded-xl p-5 sm:p-6 space-y-4"
                >
                  <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-3">
                    <div>
                      <div className="text-xs text-[#4A5D50] font-mono tabular-nums">
                        {order.orderId} · {ORDER_STATUS_LABELS[order.status][lang]} ·{' '}
                        {order.paymentMethod} ({order.paymentStatus})
                        {order.upiRef ? ` · UTR: ${order.upiRef}` : ''}
                      </div>
                      <h2 className="font-semibold text-base text-[#14261B] mt-1">
                        {order.productName} — {order.quantity} {formatUnit(order.unit)}
                      </h2>
                      <p className="text-xs text-[#4A5D50] mt-0.5">
                        From {order.farmerName || 'Verified Farm'} · Deliver to:{' '}
                        {order.deliveryAddress}
                      </p>
                      {(order.riderName || order.deliveryMethod === 'LOCAL_EXPRESS' || order.deliveryMethod === 'LOCAL_SLOT') && (
                        <p className="text-xs text-[#1B5E3A] font-medium mt-1">
                          {order.deliveryMethod === 'LOCAL_EXPRESS'
                            ? 'Express Door Delivery (20–40 min)'
                            : order.deliverySlot || 'Door Delivery'}
                          {order.riderName ? ` · Rider: ${order.riderName}` : ''}
                          {order.riderPhone ? ` (${order.riderPhone})` : ''}
                          {order.deliveryOtp && order.status !== 'delivered' && !isTerminalNeg
                            ? ` · Handover OTP: ${order.deliveryOtp}`
                            : ''}
                        </p>
                      )}
                    </div>
                    <div className="sm:text-right">
                      <div className="font-mono tabular-nums text-lg font-semibold text-[#14261B]">
                        {formatINR(order.totalAmount)}
                      </div>
                      <div className="flex flex-wrap sm:justify-end gap-2 mt-2">
                        {order.paymentMethod !== 'COD' &&
                          order.paymentStatus !== 'paid' &&
                          !isTerminalNeg && (
                            <button
                              type="button"
                              onClick={() => setPayingOrder(order)}
                              className="px-3.5 py-1.5 rounded-md bg-[#1B5E3A] hover:bg-[#14472C] text-white text-xs font-semibold cursor-pointer"
                            >
                              Pay via UPI
                            </button>
                          )}
                        {order.status === 'pending' && (
                          <button
                            type="button"
                            onClick={() => onCancelOrder(order.orderId)}
                            className="px-3 py-1.5 rounded-md border border-red-200 text-red-700 text-xs font-medium cursor-pointer"
                          >
                            Cancel
                          </button>
                        )}
                      </div>
                    </div>
                  </div>

                  {/* 5-Stage Tracking Stepper */}
                  {!isTerminalNeg && (
                    <div className="grid grid-cols-5 gap-2 pt-2">
                      {PROGRESS_STEPS.map((st, idx) => {
                        const done = stepIdx >= idx;
                        return (
                          <div key={st} className="space-y-1.5">
                            <div
                              className={`h-1.5 rounded-full ${
                                done ? 'bg-[#1B5E3A]' : 'bg-[#E5ECE2]'
                              }`}
                            />
                            <div
                              className={`text-[11px] truncate ${
                                done ? 'text-[#14261B] font-medium' : 'text-[#4A5D50]'
                              }`}
                            >
                              {ORDER_STATUS_LABELS[st].en.split(' ')[0]}
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      )}

      {tab === 'alerts' && (
        <div className="bg-white border border-[#DCE4D8] rounded-xl overflow-hidden">
          {alerts.length === 0 ? (
            <div className="p-10 text-center text-sm text-[#4A5D50]">
              No harvest alerts set yet. Use the &ldquo;Create Harvest Alert&rdquo; button in the
              Marketplace to get notified when specific crops arrive.
            </div>
          ) : (
            <div className="divide-y divide-[#F1F5EE]">
              {alerts.map((a) => (
                <div key={a.alertId} className="p-5 flex items-center justify-between gap-4">
                  <div className="flex items-center gap-3">
                    <Bell className="w-4 h-4 text-[#1B5E3A]" />
                    <div>
                      <div className="font-medium text-sm text-[#14261B]">
                        {a.category === 'all'
                          ? 'All Categories'
                          : CATEGORY_LABELS[a.category as CategoryId]?.[lang] || a.category}
                        {a.keyword ? ` · "${a.keyword}"` : ''}
                      </div>
                      <div className="text-xs text-[#4A5D50]">
                        Location: {a.district === 'all' || !a.district ? 'All India' : a.district}
                      </div>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => onDeleteAlert(a.alertId)}
                    aria-label="Delete alert"
                    className="p-2 text-[#4A5D50] hover:text-red-700 cursor-pointer"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {tab === 'support' && (
        <div className="grid lg:grid-cols-12 gap-8 items-start">
          <form
            onSubmit={handleComplaint}
            className="lg:col-span-6 bg-white border border-[#DCE4D8] rounded-xl p-6 space-y-4"
          >
            <h2 className="font-display text-xl font-semibold text-[#14261B]">
              Report Quality or Delivery Issue
            </h2>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">
                Order Reference (optional)
              </label>
              <input
                type="text"
                value={orderRef}
                onChange={(e) => setOrderRef(e.target.value)}
                placeholder="ord_..."
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm font-mono"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Subject *</label>
              <input
                type="text"
                required
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="e.g., Delayed dispatch or weight discrepancy"
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-[#14261B] mb-1">Details *</label>
              <textarea
                rows={3}
                required
                value={details}
                onChange={(e) => setDetails(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm"
              />
            </div>
            <button
              type="submit"
              className="px-5 py-2.5 rounded-lg bg-[#1B5E3A] text-white text-sm font-semibold cursor-pointer"
            >
              Submit Complaint
            </button>
          </form>

          <div className="lg:col-span-6 space-y-3">
            <h3 className="font-semibold text-base text-[#14261B]">Your Tickets</h3>
            {complaints.length === 0 ? (
              <p className="text-sm text-[#4A5D50] bg-white border border-[#DCE4D8] rounded-xl p-6">
                No open issues reported.
              </p>
            ) : (
              complaints.map((c) => (
                <div key={c.complaintId} className="bg-white border border-[#DCE4D8] rounded-xl p-5">
                  <div className="flex justify-between text-xs text-[#4A5D50] mb-1">
                    <span className="capitalize font-medium text-[#1B5E3A]">{c.status}</span>
                    <span className="font-mono">{c.orderId || 'General'}</span>
                  </div>
                  <div className="font-semibold text-sm text-[#14261B]">{c.subject}</div>
                  <p className="text-xs text-[#4A5D50] mt-1">{c.details}</p>
                  {c.adminNote && (
                    <p className="text-xs text-[#14261B] mt-2 pt-2 border-t border-[#F1F5EE]">
                      Admin response: {c.adminNote}
                    </p>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      )}
    </section>
  );
}
