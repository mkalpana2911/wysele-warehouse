import { PLAN_PRICING } from '../data/mockSaasData';
import type { SubscriptionPlan } from '../types/saas';

export const GST_RATE = 0.18;

export const MULTI_YEAR_DISCOUNT_PCT: Record<number, number> = {
  1: 0,
  2: 5,
  3: 10,
  5: 15,
};

export interface ContractBillingBreakdown {
  plan: SubscriptionPlan;
  monthlyPrice: number;
  contractYears: number;
  months: number;
  subtotal: number;
  discountPct: number;
  discountAmount: number;
  taxableAmount: number;
  gstPct: number;
  gstAmount: number;
  grandTotal: number;
  effectiveMonthly: number;
  startDate: string;
  endDate: string;
}

export function calculateContractBilling(
  plan: SubscriptionPlan,
  contractYears = 1,
  baseDate?: Date,
  contractMonths?: number
): ContractBillingBreakdown {
  const months =
    contractMonths !== undefined && Number.isFinite(contractMonths) && contractMonths > 0
      ? Math.max(1, Math.min(240, Math.round(contractMonths)))
      : Math.max(1, Math.min(20, Math.round(contractYears))) * 12;
  const years = Math.max(1, Math.round((months / 12) * 10) / 10);
  const monthlyPrice = PLAN_PRICING[plan].monthlyPrice;
  const subtotal = monthlyPrice * months;
  const discountPct =
    months >= 60 ? 15 : months >= 36 ? 10 : months >= 24 ? 5 : 0;
  const discountAmount = Math.round((subtotal * discountPct) / 100);
  const taxableAmount = subtotal - discountAmount;
  const gstAmount = Math.round(taxableAmount * GST_RATE);
  const grandTotal = taxableAmount + gstAmount;
  const effectiveMonthly = Math.round(grandTotal / months);

  const start = baseDate ? new Date(baseDate.getTime()) : new Date();
  const end = new Date(start.getTime());
  end.setMonth(end.getMonth() + months);

  return {
    plan,
    monthlyPrice,
    contractYears: years,
    months,
    subtotal,
    discountPct,
    discountAmount,
    taxableAmount,
    gstPct: 18,
    gstAmount,
    grandTotal,
    effectiveMonthly,
    startDate: start.toISOString().slice(0, 10),
    endDate: end.toISOString().slice(0, 10),
  };
}
