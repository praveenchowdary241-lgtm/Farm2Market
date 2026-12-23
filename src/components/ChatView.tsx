import { useState } from 'react';
import { MessageSquare, Send } from 'lucide-react';
import { formatINR } from '../data/catalog';
import { ChatMessage, ChatThread, Language, UserProfile } from '../types';

interface ChatViewProps {
  lang: Language;
  profile: UserProfile | null;
  isSignedIn: boolean;
  threads: ChatThread[];
  messagesByThread: Record<string, ChatMessage[]>;
  activeThreadId: string | null;
  onSelectThread: (threadId: string) => void;
  onSendMessage: (threadId: string, text: string, offerPrice?: number, offerQty?: number) => Promise<void>;
  onOpenAuth: () => void;
}

export function ChatView({
  lang,
  profile,
  isSignedIn,
  threads,
  messagesByThread,
  activeThreadId,
  onSelectThread,
  onSendMessage,
  onOpenAuth,
}: ChatViewProps) {
  const [text, setText] = useState('');
  const [offerPrice, setOfferPrice] = useState('');
  const [offerQty, setOfferQty] = useState('');
  const [showOffer, setShowOffer] = useState(false);
  const [sending, setSending] = useState(false);

  const activeThread = threads.find((th) => th.threadId === activeThreadId) || threads[0] || null;
  const messages = activeThread ? messagesByThread[activeThread.threadId] || [] : [];

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile || !activeThread || !text.trim()) return;
    setSending(true);
    try {
      const priceVal = showOffer && Number(offerPrice) > 0 ? Number(offerPrice) : undefined;
      const qtyVal = showOffer && Number(offerQty) > 0 ? Number(offerQty) : undefined;
      await onSendMessage(activeThread.threadId, text.trim().slice(0, 1000), priceVal, qtyVal);
      setText('');
      setOfferPrice('');
      setOfferQty('');
      setShowOffer(false);
    } finally {
      setSending(false);
    }
  };

  if (!isSignedIn || !profile) {
    return (
      <section className="max-w-xl mx-auto px-4 py-20 text-center">
        <div className="bg-white border border-[#DCE4D8] rounded-xl p-10 space-y-4">
          <MessageSquare className="w-8 h-8 text-[#1B5E3A] mx-auto" />
          <h1 className="font-display text-2xl font-semibold text-[#14261B]">
            Direct Farmer & Buyer Chat
          </h1>
          <p className="text-sm text-[#4A5D50]">
            Sign in to negotiate fair prices, confirm harvest availability, and coordinate delivery
            directly with growers.
          </p>
          <button
            type="button"
            onClick={onOpenAuth}
            className="px-6 py-3 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] text-white text-sm font-semibold cursor-pointer"
          >
            Sign in to continue
          </button>
        </div>
      </section>
    );
  }

  return (
    <section className="max-w-[1280px] mx-auto px-4 sm:px-6 lg:px-8 py-8 pb-20">
      <h1 className="font-display text-3xl font-semibold text-[#14261B] mb-6">
        {lang === 'ta' ? 'நேரடி உரையாடல்கள்' : 'Direct Messages & Negotiation'}
      </h1>

      <div className="bg-white border border-[#DCE4D8] rounded-xl overflow-hidden grid md:grid-cols-12 min-h-[520px]">
        {/* Thread list */}
        <aside className="md:col-span-4 border-b md:border-b-0 md:border-r border-[#DCE4D8] bg-[#FAFBF8]">
          {threads.length === 0 ? (
            <div className="p-6 text-sm text-[#4A5D50]">
              No conversations yet. Open any product or farmer profile and click &ldquo;Chat with
              farmer&rdquo; to start negotiating.
            </div>
          ) : (
            <div className="divide-y divide-[#DCE4D8]">
              {threads.map((th) => {
                const otherName =
                  profile.uid === th.buyerId ? th.farmerName : th.buyerName;
                const active = activeThread?.threadId === th.threadId;
                return (
                  <button
                    key={th.threadId}
                    type="button"
                    onClick={() => onSelectThread(th.threadId)}
                    className={`w-full text-left p-4 transition-colors cursor-pointer ${
                      active ? 'bg-[#F1F5EE]' : 'hover:bg-white'
                    }`}
                  >
                    <div className="font-semibold text-sm text-[#14261B] truncate">{otherName}</div>
                    {th.productName && (
                      <div className="text-xs text-[#1B5E3A] truncate mt-0.5">
                        {th.productName}
                      </div>
                    )}
                    <div className="text-xs text-[#4A5D50] truncate mt-1">{th.lastMessage}</div>
                  </button>
                );
              })}
            </div>
          )}
        </aside>

        {/* Active conversation */}
        <div className="md:col-span-8 flex flex-col">
          {!activeThread ? (
            <div className="flex-1 flex items-center justify-center p-8 text-sm text-[#4A5D50]">
              Select a conversation to view messages.
            </div>
          ) : (
            <>
              <div className="px-5 py-4 border-b border-[#DCE4D8]">
                <div className="font-semibold text-sm text-[#14261B]">
                  {profile.uid === activeThread.buyerId
                    ? activeThread.farmerName
                    : activeThread.buyerName}
                </div>
                {activeThread.productName && (
                  <div className="text-xs text-[#4A5D50]">Topic: {activeThread.productName}</div>
                )}
              </div>

              <div className="flex-1 p-5 space-y-3 overflow-y-auto max-h-[380px]">
                {messages.map((m) => {
                  const mine = m.senderId === profile.uid;
                  return (
                    <div
                      key={m.messageId}
                      className={`flex ${mine ? 'justify-end' : 'justify-start'}`}
                    >
                      <div
                        className={`max-w-[80%] rounded-xl px-4 py-2.5 text-sm ${
                          mine
                            ? 'bg-[#1B5E3A] text-white'
                            : 'bg-[#F1F5EE] text-[#14261B]'
                        }`}
                      >
                        <div className={`text-[11px] mb-1 ${mine ? 'text-white/75' : 'text-[#4A5D50]'}`}>
                          {m.senderName}
                        </div>
                        {(m.offerPrice || m.offerQty) && (
                          <div
                            className={`text-xs font-mono tabular-nums font-semibold mb-1 pb-1 border-b ${
                              mine ? 'border-white/25' : 'border-[#DCE4D8]'
                            }`}
                          >
                            Offer: {m.offerPrice ? formatINR(m.offerPrice) : '—'}/unit
                            {m.offerQty ? ` · ${m.offerQty} units` : ''}
                          </div>
                        )}
                        <p className="leading-relaxed">{m.text}</p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form onSubmit={handleSend} className="p-4 border-t border-[#DCE4D8] space-y-3">
                {showOffer && (
                  <div className="grid grid-cols-2 gap-3 p-3 rounded-lg bg-[#F1F5EE]">
                    <input
                      type="number"
                      min="1"
                      placeholder="Proposed price (₹/unit)"
                      value={offerPrice}
                      onChange={(e) => setOfferPrice(e.target.value)}
                      className="px-3 py-2 rounded-md border border-[#DCE4D8] bg-white text-xs font-mono tabular-nums"
                    />
                    <input
                      type="number"
                      min="1"
                      placeholder="Quantity"
                      value={offerQty}
                      onChange={(e) => setOfferQty(e.target.value)}
                      className="px-3 py-2 rounded-md border border-[#DCE4D8] bg-white text-xs font-mono tabular-nums"
                    />
                  </div>
                )}
                <div className="flex gap-2">
                  <button
                    type="button"
                    onClick={() => setShowOffer((s) => !s)}
                    className={`px-3 py-2.5 rounded-lg border text-xs font-medium whitespace-nowrap shrink-0 cursor-pointer ${
                      showOffer
                        ? 'border-[#1B5E3A] bg-[#F1F5EE] text-[#1B5E3A]'
                        : 'border-[#DCE4D8] text-[#4A5D50]'
                    }`}
                  >
                    Price Offer
                  </button>
                  <input
                    type="text"
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Write your message..."
                    className="flex-1 px-3.5 py-2.5 rounded-lg border border-[#DCE4D8] bg-[#FAFBF8] text-sm focus:outline-none focus:border-[#1B5E3A]"
                  />
                  <button
                    type="submit"
                    disabled={sending || !text.trim()}
                    aria-label="Send message"
                    className="px-4 py-2.5 rounded-lg bg-[#1B5E3A] hover:bg-[#14472C] disabled:opacity-50 text-white cursor-pointer"
                  >
                    <Send className="w-4 h-4" />
                  </button>
                </div>
              </form>
            </>
          )}
        </div>
      </div>
    </section>
  );
}
