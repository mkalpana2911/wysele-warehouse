import { CheckCircle2 } from 'lucide-react';
import type { ManagedOrder } from '../../types/orders';

export function CustomerCheckoutConfirmation({
  order,
  onViewOrder,
  onContinueShopping,
}: {
  order: ManagedOrder;
  onViewOrder: (orderId: string) => void;
  onContinueShopping: () => void;
}) {
  return (
    <div className="mx-auto max-w-2xl space-y-6 rounded-2xl border border-[#C9DEC2] bg-white p-8 shadow-sm">
      <div className="flex items-center gap-3">
        <div className="flex h-12 w-12 items-center justify-center rounded-full bg-[#E7F0E4] text-[#5D7A54]">
          <CheckCircle2 className="h-7 w-7" />
        </div>
        <div>
          <p className="text-xs font-semibold uppercase tracking-wider text-[#5D7A54]">
            Order Confirmed &amp; Stock Reserved
          </p>
          <h2 className="text-xl font-bold text-slate-900">Order {order.id}</h2>
        </div>
      </div>

      <div className="space-y-2 rounded-xl border border-[#EDE3D4] bg-slate-50/70 p-4 text-xs">
        <p>
          <strong>Status:</strong>{' '}
          <span className="rounded-full bg-[#FBF0D9] px-2 py-0.5 font-semibold text-[#8A611E]">
            {order.status}
          </span>
        </p>
        <p>
          <strong>Delivery Address:</strong> {order.customer.deliveryAddress}
        </p>
        <p>
          <strong>Total Amount:</strong> ₹{order.totalAmount.toLocaleString()}
        </p>
      </div>

      <div className="space-y-2">
        <p className="text-xs font-semibold text-slate-900">Ordered Products</p>
        <ul className="divide-y divide-slate-100 rounded-xl border border-[#EDE3D4]">
          {order.items.map((item) => (
            <li
              key={item.id}
              className="flex items-center justify-between px-4 py-2.5 text-xs"
            >
              <div>
                <span className="font-semibold text-slate-900">
                  {item.productName}
                </span>{' '}
                <span className="font-mono text-slate-500">({item.sku})</span>
              </div>
              <span className="font-semibold tabular-nums">
                {item.requestedQty} × ₹{item.unitPrice.toLocaleString()}
              </span>
            </li>
          ))}
        </ul>
      </div>

      <div className="flex flex-wrap gap-3 pt-2">
        <button
          type="button"
          onClick={() => onViewOrder(order.id)}
          className="cursor-pointer rounded-xl bg-[#C99A45] px-5 py-2.5 text-xs font-semibold text-white hover:bg-[#B48534]"
        >
          View Order Details
        </button>
        <button
          type="button"
          onClick={onContinueShopping}
          className="cursor-pointer rounded-xl border border-[#EDE3D4] px-5 py-2.5 text-xs font-semibold text-slate-700 hover:bg-slate-50"
        >
          Continue Shopping
        </button>
      </div>
    </div>
  );
}
