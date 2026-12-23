import { useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  ChevronDown,
  HelpCircle,
  Mail,
  Phone,
  RotateCcw,
  Send,
  ShoppingBag,
  Truck,
} from 'lucide-react';
import type { DemoSessionUser } from '../../types/auth';

interface CustomerSupportPageProps {
  currentUser: DemoSessionUser;
  complaints?: Array<{
    id: string;
    subject: string;
    category: string;
    orderRef?: string;
    message: string;
    status: string;
    createdAt: string;
    reply?: string;
  }>;
  onSubmitComplaint?: (payload: {
    subject: string;
    category: string;
    orderRef?: string;
    message: string;
  }) => Promise<void> | void;
  onNotify: (msg: string) => void;
}

const FAQS = [
  {
    q: 'How does StockFlow reserve inventory when I place an order?',
    a: 'StockFlow validates availability across active warehouses using all-or-nothing reservation. Your order is confirmed only when every requested SKU can be reserved.',
  },
  {
    q: 'Why does my order show multiple shipments?',
    a: 'If items in a single order are fulfilled from different regional warehouses, StockFlow creates separate tracked shipments for each dispatch.',
  },
  {
    q: 'When can I cancel an order or request a return?',
    a: 'Eligible unshipped quantities can be cancelled directly from Order Details. Once an order is Delivered, you can submit a Return Request for review.',
  },
] as const;

export function CustomerSupportPage({
  currentUser,
  complaints = [],
  onSubmitComplaint,
  onNotify,
}: CustomerSupportPageProps) {
  const [openFaq, setOpenFaq] = useState<number | null>(0);
  const [subject, setSubject] = useState('');
  const [category, setCategory] = useState('Order Enquiry');
  const [orderRef, setOrderRef] = useState('');
  const [message, setMessage] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [submittedRef, setSubmittedRef] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmittedRef(null);

    if (!subject.trim()) {
      setError('Please enter a subject for your enquiry.');
      return;
    }
    if (message.trim().length < 10) {
      setError('Please provide at least 10 characters describing your request.');
      return;
    }

    const ticketId = `CMP-${Date.now().toString().slice(-5)}`;
    await onSubmitComplaint?.({
      subject: subject.trim(),
      category,
      orderRef: orderRef.trim() || undefined,
      message: message.trim(),
    });
    setSubmittedRef(ticketId);
    setSubject('');
    setOrderRef('');
    setMessage('');
    onNotify('Support ticket submitted.');
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-lg font-bold text-[#2B1E12]">Help &amp; Support</h2>
        <p className="text-xs text-[#6B5D4D]">
          Find answers about orders, shipments, cancellations, or send a direct
          enquiry to our fulfilment support desk.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {[
          {
            title: 'Order-Related Help',
            desc: 'Check order confirmation, reservation status, and invoice summaries from My Orders.',
            icon: ShoppingBag,
          },
          {
            title: 'Shipment-Related Help',
            desc: 'Follow multi-warehouse dispatches, carrier tracking numbers, and ETAs in Track Shipments.',
            icon: Truck,
          },
          {
            title: 'Cancellations & Returns',
            desc: 'Cancel unshipped order remainders or submit a return request for delivered items.',
            icon: RotateCcw,
          },
        ].map((card) => {
          const Icon = card.icon;
          return (
            <div
              key={card.title}
              className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs"
            >
              <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-[#FBF0D9] text-[#C99A45]">
                <Icon className="h-4 w-4" />
              </div>
              <h3 className="mt-3 text-sm font-bold text-[#2B1E12]">
                {card.title}
              </h3>
              <p className="mt-1.5 text-xs leading-relaxed text-[#6B5D4D]">
                {card.desc}
              </p>
            </div>
          );
        })}
      </div>

      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-6 space-y-5">
          <section className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3">
            <div className="flex items-center gap-2">
              <HelpCircle className="h-4 w-4 text-[#C99A45]" />
              <h3 className="text-sm font-bold text-[#2B1E12]">
                Frequently Asked Questions
              </h3>
            </div>

            <div className="divide-y divide-slate-100">
              {FAQS.map((faq, idx) => (
                <div key={faq.q} className="py-3 first:pt-1 last:pb-0">
                  <button
                    type="button"
                    onClick={() =>
                      setOpenFaq((prev) => (prev === idx ? null : idx))
                    }
                    className="flex w-full items-center justify-between gap-2 text-left text-xs font-semibold text-[#2B1E12] cursor-pointer"
                  >
                    <span>{faq.q}</span>
                    <ChevronDown
                      className={`h-4 w-4 shrink-0 text-slate-400 transition-transform ${
                        openFaq === idx ? 'rotate-180' : ''
                      }`}
                    />
                  </button>
                  {openFaq === idx && (
                    <p className="mt-2 text-xs leading-relaxed text-[#6B5D4D]">
                      {faq.a}
                    </p>
                  )}
                </div>
              ))}
            </div>
          </section>

          <section className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3 text-xs">
            <h3 className="text-sm font-bold text-[#2B1E12]">
              Contact Support
            </h3>
            <div className="space-y-2 text-[#6B5D4D]">
              <p className="flex items-center gap-2">
                <Mail className="h-4 w-4 text-[#C99A45]" />
                <span>operations@wareflow.io</span>
              </p>
              <p className="flex items-center gap-2">
                <Phone className="h-4 w-4 text-[#C99A45]" />
                <span>+91 40 4800 9200 (Mon–Sat, 9:00–19:00 IST)</span>
              </p>
            </div>
          </section>
        </div>

        <section className="lg:col-span-6 rounded-xl border border-[#EDE3D4] bg-white p-6 shadow-2xs space-y-4">
          <h3 className="text-sm font-bold text-[#2B1E12]">
            Submit a Customer Enquiry
          </h3>

          {error && (
            <div className="flex items-start gap-2 rounded-lg border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
              <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
              <span>{error}</span>
            </div>
          )}

          {submittedRef && (
            <div className="flex items-start gap-2 rounded-lg border border-[#C9DEC2] bg-[#E7F0E4] px-3 py-2.5 text-xs text-[#5D7A54]">
              <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0" />
              <span>
                Enquiry <strong>{submittedRef}</strong> received for{' '}
                {currentUser.email}. Our support team will respond shortly.
              </span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5 text-xs">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="block font-medium text-[#2B1E12] mb-1">
                  Topic
                </label>
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="h-9 w-full rounded-lg border border-[#EDE3D4] bg-white px-3"
                >
                  <option value="Order Enquiry">Order Enquiry</option>
                  <option value="Shipment Tracking">Shipment Tracking</option>
                  <option value="Cancellation / Return">
                    Cancellation / Return
                  </option>
                  <option value="Account & Billing">Account &amp; Billing</option>
                </select>
              </div>
              <div>
                <label className="block font-medium text-[#2B1E12] mb-1">
                  Order / Shipment ID <span className="text-slate-400">(optional)</span>
                </label>
                <input
                  type="text"
                  value={orderRef}
                  onChange={(e) => setOrderRef(e.target.value)}
                  placeholder="e.g., CORD-1024"
                  className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3 font-mono"
                />
              </div>
            </div>

            <div>
              <label className="block font-medium text-[#2B1E12] mb-1">
                Subject <span className="text-rose-500">*</span>
              </label>
              <input
                type="text"
                value={subject}
                onChange={(e) => setSubject(e.target.value)}
                placeholder="Brief summary of your question"
                className="h-9 w-full rounded-lg border border-[#EDE3D4] px-3"
              />
            </div>

            <div>
              <label className="block font-medium text-[#2B1E12] mb-1">
                Message <span className="text-rose-500">*</span>
              </label>
              <textarea
                rows={4}
                value={message}
                onChange={(e) => setMessage(e.target.value)}
                placeholder="Describe how our team can help..."
                className="w-full rounded-lg border border-[#EDE3D4] px-3 py-2"
              />
            </div>

            <button
              type="submit"
              className="sf-btn inline-flex items-center gap-1.5 rounded-xl bg-[#C99A45] px-5 py-2.5 font-semibold text-white hover:bg-[#B48534] cursor-pointer"
            >
              <Send className="h-3.5 w-3.5" />
              <span>Submit Enquiry</span>
            </button>
          </form>
        </section>
      </div>

      {complaints.length > 0 && (
        <section className="rounded-xl border border-[#EDE3D4] bg-white p-5 shadow-2xs space-y-3 text-xs">
          <h3 className="text-sm font-bold text-[#2B1E12]">
            My Support Tickets ({complaints.length})
          </h3>
          <div className="space-y-2">
            {complaints.map((c) => (
              <div key={c.id} className="rounded-lg border border-[#EDE3D4] p-3 space-y-1">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-bold text-[#2B1E12]">{c.subject} <span className="font-mono font-normal text-slate-500">({c.id})</span></span>
                  <span className="rounded-full bg-[#EFE2CC] px-2.5 py-0.5 text-[10px] font-semibold text-[#493722]">{c.status}</span>
                </div>
                <p className="text-[#6B5D4D]">{c.category}{c.orderRef ? ` · Ref: ${c.orderRef}` : ''} · {c.createdAt}</p>
                <p className="text-[#493722]">{c.message}</p>
                {c.reply && <p className="rounded bg-[#FBF0D9] p-2 text-[#493722]"><strong>Support Reply:</strong> {c.reply}</p>}
              </div>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
