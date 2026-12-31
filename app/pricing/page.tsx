"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import Script from "next/script";
import { motion, AnimatePresence } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  Check,
  CheckCircle2,
  X,
  ShieldCheck,
  CreditCard,
  Info,
  Lock,
  ChevronDown,
  Stethoscope,
  Landmark,
  ShoppingBag,
  Cpu,
  GraduationCap,
  Truck,
  Building2,
  Loader2,
} from "lucide-react";
import { Navbar } from "@/components/Navbar";
import { Footer } from "@/components/Footer";
import { ScrambleText } from "@/components/ui";
import {
  BUSINESS_SIZE_TIERS,
  NICHE_PACKAGES,
  formatMoney,
  getPriceBreakdown,
  getCheckoutTotals,
  findPlanById,
  type Currency,
  type BillingCycle,
  type NichePackage,
} from "./pricing-data";

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, handler: (res: unknown) => void) => void;
    };
  }
}

const NICHE_ICONS: Record<
  NichePackage["iconKey"],
  React.ComponentType<{ className?: string }>
> = {
  shopping: ShoppingBag,
  education: GraduationCap,
  logistics: Truck,
  saas: Cpu,
  healthcare: Stethoscope,
  fintech: Landmark,
};

const BILLING_FAQS = [
  {
    q: "Why does 'Zen-Tech India & International' appear on my bill or Razorpay checkout?",
    a: "All payments and invoices are handled by our official partner, Zen-Tech India & International. Seeing their name at checkout or on your bank statement is completely normal.",
  },
  {
    q: "Why is a small payment gateway fee + 18% GST added at checkout?",
    a: "Razorpay charges a standard online payment processing fee (~2.12% for INR / ~3.05% for international USD) plus 18% GST on that gateway fee. Adding it transparently at checkout keeps our security plan prices low while ensuring no hidden charges.",
  },
  {
    q: "How does the 30% yearly discount work?",
    a: "When you choose yearly billing on any size tier or industry plan, we automatically apply a flat 30% discount to your final annual quotation both on screen and inside Razorpay checkout.",
  },
  {
    q: "What payment methods are accepted inside Razorpay?",
    a: "Through Zen-Tech India & International's Razorpay gateway, you can pay via UPI, NetBanking, Debit/Credit Cards, corporate cards, and international cards (USD).",
  },
];

interface VerifiedReceipt {
  paymentId: string;
  orderId: string;
  planName: string;
  planAmountFormatted: string;
  gatewayFeeFormatted: string;
  totalPaidFormatted: string;
  billingCycle: BillingCycle;
}

export default function PricingPage() {
  const [currency, setCurrency] = useState<Currency>("INR");
  const [billingCycle, setBillingCycle] = useState<BillingCycle>("yearly");
  const [billingModalOpen, setBillingModalOpen] = useState(false);
  const [selectedNiche, setSelectedNiche] = useState<string>("all");
  const [openFaq, setOpenFaq] = useState<number | null>(0);

  // Razorpay Checkout State
  const [checkoutPlanId, setCheckoutPlanId] = useState<string | null>(null);
  const [customer, setCustomer] = useState({
    name: "",
    email: "",
    phone: "",
    company: "",
  });
  const [payLoading, setPayLoading] = useState(false);
  const [payError, setPayError] = useState<string | null>(null);
  const [receipt, setReceipt] = useState<VerifiedReceipt | null>(null);

  const selectedPlan = checkoutPlanId ? findPlanById(checkoutPlanId) : null;
  const selectedBreakdown = selectedPlan
    ? getPriceBreakdown(selectedPlan.monthlyPrice[currency])
    : null;
  const selectedTotals = selectedBreakdown
    ? getCheckoutTotals(
        billingCycle === "yearly"
          ? selectedBreakdown.yearlyFinal
          : selectedBreakdown.monthlyBase,
        currency,
      )
    : null;

  // Trigger concise billing partner notice popup on page load
  useEffect(() => {
    setBillingModalOpen(true);
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setBillingModalOpen(false);
        if (!payLoading) setCheckoutPlanId(null);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [payLoading]);

  const anyModalOpen =
    billingModalOpen || Boolean(checkoutPlanId) || Boolean(receipt);
  useEffect(() => {
    document.body.style.overflow = anyModalOpen ? "hidden" : "";
    return () => {
      document.body.style.overflow = "";
    };
  }, [anyModalOpen]);

  const openCheckoutFor = (planId: string) => {
    setPayError(null);
    setCheckoutPlanId(planId);
  };

  const handleRazorpayPayment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedPlan || !selectedBreakdown || !selectedTotals) return;

    setPayError(null);
    setPayLoading(true);

    try {
      if (typeof window === "undefined" || !window.Razorpay) {
        throw new Error(
          "Razorpay checkout is still loading. Please try again in a second.",
        );
      }

      const publicKey = process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID;
      if (!publicKey) {
        throw new Error("Missing NEXT_PUBLIC_RAZORPAY_KEY_ID in .env.local.");
      }

      // 1. Create dynamic order on server (recalculates plan + gateway fee + GST)
      const orderRes = await fetch("/api/razorpay/order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          planId: selectedPlan.id,
          billingCycle,
          currency,
          customer,
        }),
      });

      const orderData = await orderRes.json();
      if (!orderRes.ok) {
        throw new Error(orderData.error || "Could not initialize payment.");
      }

      // 2. Open Razorpay Checkout dynamically pre-filled
      const rzp = new window.Razorpay({
        key: publicKey,
        amount: orderData.amount,
        currency: orderData.currency,
        name: "Zen-Tech India & International",
        description: `${orderData.planName} (${
          billingCycle === "yearly" ? "Yearly · 30% Off" : "Monthly"
        }) + Gateway Fee & GST`,
        order_id: orderData.orderId,
        prefill: {
          name: customer.name,
          email: customer.email,
          contact: customer.phone,
        },
        notes: {
          company: customer.company,
          plan: orderData.planName,
          cycle: billingCycle,
        },
        theme: {
          color: "#6d28d9",
        },
        modal: {
          ondismiss: () => {
            setPayLoading(false);
          },
        },
        handler: async (response: {
          razorpay_order_id: string;
          razorpay_payment_id: string;
          razorpay_signature: string;
        }) => {
          try {
            // 3. Verify HMAC-SHA256 payment signature server-side
            const verifyRes = await fetch("/api/razorpay/verify", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(response),
            });
            const verifyData = await verifyRes.json();

            if (!verifyRes.ok || !verifyData.verified) {
              setPayError(
                verifyData.error ||
                  "Payment verification failed. Please contact support.",
              );
              setPayLoading(false);
              return;
            }

            setCheckoutPlanId(null);
            setPayLoading(false);
            setReceipt({
              paymentId: verifyData.paymentId,
              orderId: verifyData.orderId,
              planName: orderData.planName,
              planAmountFormatted: formatMoney(
                orderData.netPlanAmount,
                currency,
              ),
              gatewayFeeFormatted: formatMoney(
                orderData.platformFee + orderData.gstOnFee,
                currency,
              ),
              totalPaidFormatted: formatMoney(
                orderData.finalMajorAmount,
                currency,
              ),
              billingCycle,
            });
          } catch {
            setPayError(
              "Could not verify payment. Please save your Payment ID.",
            );
            setPayLoading(false);
          }
        },
      });

      rzp.on("payment.failed", (resp: unknown) => {
        const failed = resp as { error?: { description?: string } };
        setPayError(
          failed?.error?.description || "Payment failed. Please try again.",
        );
        setPayLoading(false);
      });

      rzp.open();
    } catch (err) {
      setPayError(
        err instanceof Error ? err.message : "Payment initialization failed.",
      );
      setPayLoading(false);
    }
  };

  const visibleNiches =
    selectedNiche === "all"
      ? NICHE_PACKAGES
      : NICHE_PACKAGES.filter((n) => n.id === selectedNiche);

  return (
    <div className="min-h-screen w-full bg-[#09080e] text-white">
      <Script
        src="https://checkout.razorpay.com/v1/checkout.js"
        strategy="afterInteractive"
      />

      <Navbar />

      {/* 1. Concise On-Load Billing Partner Popup */}
      <AnimatePresence>
        {billingModalOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setBillingModalOpen(false)}
            className="fixed inset-0 z-[70] flex items-center justify-center bg-black/80 px-4 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              aria-labelledby="billing-partner-title"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              transition={{ duration: 0.2, ease: [0.22, 1, 0.36, 1] }}
              onClick={(e) => e.stopPropagation()}
              className="relative w-full max-w-md overflow-hidden rounded-2xl border border-violet-400/30 bg-[#0d0a1a] text-white shadow-[0_30px_90px_rgba(0,0,0,0.85)]"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.02] px-5 py-3">
                <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-widest text-violet-300">
                  <CreditCard className="h-3.5 w-3.5 text-violet-400" />
                  <span>Billing Notice</span>
                </div>
                <button
                  type="button"
                  onClick={() => setBillingModalOpen(false)}
                  aria-label="Close billing notice"
                  className="rounded-lg p-1 text-zinc-400 transition-colors hover:bg-white/10 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="p-6">
                <h2
                  id="billing-partner-title"
                  className="text-xl font-medium tracking-tight text-white"
                >
                  Payments via{" "}
                  <span className="bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text text-transparent">
                    Zen-Tech India & International
                  </span>
                </h2>

                <p className="mt-3 text-sm leading-relaxed text-zinc-300">
                  All payments are handled by our official partner,{" "}
                  <strong className="font-semibold text-white">
                    Zen-Tech India & International
                  </strong>
                  . You will see this name at billing and on your invoice please
                  don&apos;t be confused, they manage all payments for us.
                </p>

                <button
                  type="button"
                  onClick={() => setBillingModalOpen(false)}
                  className="mt-5 inline-flex h-10 w-full items-center justify-center gap-2 rounded-xl border border-violet-400/35 bg-[#6d28d9] px-5 text-sm font-medium text-white transition-colors hover:bg-[#7c3aed]"
                >
                  <span>Got It</span>
                  <ArrowUpRight className="h-4 w-4" />
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 2. Dynamic Razorpay Pre-Checkout Popup (With Transparent Fee & GST Explanation) */}
      <AnimatePresence>
        {selectedPlan && selectedBreakdown && selectedTotals && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => !payLoading && setCheckoutPlanId(null)}
            className="fixed inset-0 z-[75] flex items-center justify-center overflow-y-auto bg-black/80 px-4 py-6 backdrop-blur-md"
          >
            <motion.div
              role="dialog"
              aria-modal="true"
              initial={{ opacity: 0, scale: 0.96, y: 12 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.96, y: 8 }}
              onClick={(e) => e.stopPropagation()}
              className="relative my-auto w-full max-w-lg overflow-hidden rounded-2xl border border-violet-400/30 bg-[#0d0a1a] text-white shadow-[0_30px_90px_rgba(0,0,0,0.9)]"
            >
              <div className="flex items-center justify-between border-b border-white/[0.08] bg-white/[0.02] px-6 py-3.5">
                <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-widest text-violet-300">
                  <Lock className="h-3.5 w-3.5 text-violet-400" />
                  <span>Secure Razorpay Checkout</span>
                </div>
                <button
                  type="button"
                  disabled={payLoading}
                  onClick={() => setCheckoutPlanId(null)}
                  className="rounded-lg p-1 text-zinc-400 hover:bg-white/10 hover:text-white disabled:opacity-40"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <form onSubmit={handleRazorpayPayment} className="space-y-4 p-6">
                {/* Transparent Price + Platform Fee + GST Breakdown */}
                <div className="rounded-xl border border-white/[0.1] bg-white/[0.03] p-4">
                  <p className="font-mono text-[10px] uppercase tracking-widest text-violet-300">
                    {billingCycle === "yearly"
                      ? "Yearly Plan · 30% Discount Applied"
                      : "Monthly Plan"}
                  </p>
                  <h3 className="mt-1 text-lg font-medium text-white">
                    {selectedPlan.name}
                  </h3>

                  <div className="mt-3.5 space-y-2 border-t border-white/[0.08] pt-3 text-xs">
                    <div className="flex items-center justify-between text-zinc-300">
                      <span>Plan Amount</span>
                      <div className="flex items-center gap-2 font-mono">
                        {billingCycle === "yearly" && (
                          <span className="text-zinc-500 line-through">
                            {formatMoney(
                              selectedBreakdown.yearlyOriginal,
                              currency,
                            )}
                          </span>
                        )}
                        <span className="text-white">
                          {formatMoney(selectedTotals.netPlanAmount, currency)}
                        </span>
                      </div>
                    </div>

                    <div className="flex items-center justify-between text-zinc-400">
                      <span>
                        Payment Gateway Platform Fee (
                        {selectedTotals.feeRateLabel})
                      </span>
                      <span className="font-mono text-zinc-200">
                        + {formatMoney(selectedTotals.platformFee, currency)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between text-zinc-400">
                      <span>GST on Gateway Fee (18%)</span>
                      <span className="font-mono text-zinc-200">
                        + {formatMoney(selectedTotals.gstOnFee, currency)}
                      </span>
                    </div>

                    <div className="flex items-center justify-between border-t border-white/[0.08] pt-2.5 text-sm font-semibold text-white">
                      <span>Total Payable</span>
                      <span className="font-mono text-base text-violet-300">
                        {formatMoney(selectedTotals.payableTotal, currency)}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Plain-English Explanation of Gateway Fee, GST & Billing Partner */}
                <div className="flex items-start gap-2.5 rounded-xl border border-violet-400/20 bg-violet-500/[0.07] p-3.5 text-xs leading-relaxed text-zinc-300">
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                  <p>
                    <strong className="font-medium text-white">
                      Why is there a small gateway fee + 18% GST?
                    </strong>{" "}
                    This covers Razorpay&apos;s online payment processing fee
                    and applicable government GST on that fee none of this extra
                    fee goes to us. Payments are processed under our official
                    partner{" "}
                    <strong className="font-medium text-white">
                      Zen-Tech India & International
                    </strong>
                    .
                  </p>
                </div>

                {/* Buyer Info for Pre-Fill & Invoice */}
                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-mono text-[10.5px] uppercase tracking-wider text-zinc-400">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customer.name}
                      onChange={(e) =>
                        setCustomer({ ...customer, name: e.target.value })
                      }
                      placeholder="Your name"
                      className="w-full rounded-xl border border-white/[0.12] bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-violet-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10.5px] uppercase tracking-wider text-zinc-400">
                      Work Email *
                    </label>
                    <input
                      type="email"
                      required
                      value={customer.email}
                      onChange={(e) =>
                        setCustomer({ ...customer, email: e.target.value })
                      }
                      placeholder="you@company.com"
                      className="w-full rounded-xl border border-white/[0.12] bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-violet-400 focus:outline-none"
                    />
                  </div>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <div>
                    <label className="mb-1 block font-mono text-[10.5px] uppercase tracking-wider text-zinc-400">
                      Phone / WhatsApp *
                    </label>
                    <input
                      type="tel"
                      required
                      value={customer.phone}
                      onChange={(e) =>
                        setCustomer({ ...customer, phone: e.target.value })
                      }
                      placeholder="+91 98XXXXXXXX"
                      className="w-full rounded-xl border border-white/[0.12] bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-violet-400 focus:outline-none"
                    />
                  </div>
                  <div>
                    <label className="mb-1 block font-mono text-[10.5px] uppercase tracking-wider text-zinc-400">
                      Company / Website
                    </label>
                    <input
                      type="text"
                      value={customer.company}
                      onChange={(e) =>
                        setCustomer({ ...customer, company: e.target.value })
                      }
                      placeholder="company.com"
                      className="w-full rounded-xl border border-white/[0.12] bg-white/[0.04] px-3.5 py-2.5 text-sm text-white placeholder:text-zinc-500 focus:border-violet-400 focus:outline-none"
                    />
                  </div>
                </div>

                {payError && (
                  <p className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3.5 py-2.5 text-xs text-rose-300">
                    {payError}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={payLoading}
                  className="inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl border border-violet-400/35 bg-[#6d28d9] px-5 text-sm font-medium text-white transition-colors hover:bg-[#7c3aed] disabled:opacity-60"
                >
                  {payLoading ? (
                    <>
                      <Loader2 className="h-4 w-4 animate-spin" />
                      <span>Opening Razorpay...</span>
                    </>
                  ) : (
                    <>
                      <span>
                        Pay {formatMoney(selectedTotals.payableTotal, currency)}{" "}
                        via Razorpay
                      </span>
                      <ArrowUpRight className="h-4 w-4" />
                    </>
                  )}
                </button>
              </form>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* 3. Verified Payment Success Receipt Modal */}
      <AnimatePresence>
        {receipt && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setReceipt(null)}
            className="fixed inset-0 z-[80] flex items-center justify-center bg-black/80 px-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.96 }}
              onClick={(e) => e.stopPropagation()}
              className="w-full max-w-md rounded-2xl border border-emerald-400/30 bg-[#0d0a1a] p-6 text-white shadow-2xl"
            >
              <div className="flex items-center gap-2.5 text-emerald-400">
                <CheckCircle2 className="h-6 w-6" />
                <span className="font-mono text-xs uppercase tracking-widest">
                  Payment Verified
                </span>
              </div>
              <h3 className="mt-3 text-xl font-medium text-white">
                Thank you! Your plan is confirmed.
              </h3>
              <p className="mt-2 text-sm text-zinc-300">
                Our senior team will email your Mutual NDA and kickoff link
                shortly. Invoice issued by Zen-Tech India & International.
              </p>

              <dl className="mt-5 space-y-2 rounded-xl border border-white/[0.08] bg-white/[0.03] p-4 font-mono text-xs">
                <div className="flex justify-between gap-2">
                  <dt className="text-zinc-400">Plan</dt>
                  <dd className="text-right text-white">{receipt.planName}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-zinc-400">Plan Amount</dt>
                  <dd className="text-zinc-200">
                    {receipt.planAmountFormatted}
                  </dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-zinc-400">Gateway Fee + GST</dt>
                  <dd className="text-zinc-200">
                    {receipt.gatewayFeeFormatted}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 border-t border-white/[0.08] pt-2">
                  <dt className="text-zinc-300">Total Paid</dt>
                  <dd className="font-semibold text-white">
                    {receipt.totalPaidFormatted}
                  </dd>
                </div>
                <div className="flex justify-between gap-2 pt-1">
                  <dt className="text-zinc-400">Payment ID</dt>
                  <dd className="text-violet-300">{receipt.paymentId}</dd>
                </div>
                <div className="flex justify-between gap-2">
                  <dt className="text-zinc-400">Order ID</dt>
                  <dd className="text-zinc-300">{receipt.orderId}</dd>
                </div>
              </dl>

              <button
                type="button"
                onClick={() => setReceipt(null)}
                className="mt-5 inline-flex h-10 w-full items-center justify-center rounded-xl bg-[#6d28d9] text-sm font-medium text-white hover:bg-[#7c3aed]"
              >
                Done
              </button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Dark Editorial Pricing Header */}
      <section className="relative w-full overflow-hidden bg-[#09080e] pt-28 pb-16 sm:pt-36 sm:pb-24 lg:pt-40 lg:pb-28">
        <div className="pointer-events-none absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 right-0 h-[520px] w-[520px] rounded-full bg-violet-600/15 blur-[130px]" />
          <div className="absolute inset-0 bg-gradient-to-b from-transparent via-[#09080e]/40 to-[#09080e]" />
        </div>

        <div className="relative z-10 w-full px-5 sm:px-8 lg:px-14">
          <Link
            href="/"
            className="group mb-8 inline-flex items-center gap-2 font-mono text-xs uppercase tracking-widest text-zinc-300 transition-colors hover:text-violet-300 sm:mb-10"
          >
            <ArrowLeft className="h-3.5 w-3.5 transition-transform group-hover:-translate-x-0.5" />
            <span>Back to Home</span>
          </Link>

          <div className="mb-5 flex flex-wrap items-center gap-3 font-mono text-[11px] uppercase tracking-widest">
            <span className="inline-flex items-center gap-2 text-violet-300">
              <span className="h-1.5 w-1.5 rounded-full bg-violet-400" />
              Fair &amp; Accessible Security
            </span>
            <span className="text-zinc-500">/</span>
            <span className="text-zinc-200">Monthly &amp; Yearly</span>
            <span className="text-zinc-500">/</span>
            <span className="text-emerald-400">30% Off Yearly</span>
          </div>

          <div className="flex flex-col justify-between gap-8 lg:flex-row lg:items-end">
            <div className="max-w-3xl">
              <h1 className="text-balance text-[clamp(2rem,4.6vw,4.75rem)] font-light leading-[1.06] tracking-[-0.03em] text-white">
                Security pricing built for{" "}
                <span className="bg-gradient-to-r from-white via-violet-200 to-violet-400 bg-clip-text font-normal text-transparent">
                  your size &amp; niche
                </span>
              </h1>

              <p className="mt-6 max-w-2xl text-[16px] leading-[1.65] text-zinc-300/90 sm:text-[18px]">
                Pay monthly for flexibility or switch to yearly billing to get
                an instant{" "}
                <strong className="font-medium text-white">
                  30% discount on your final quotation
                </strong>
                . Click any plan to pay securely online.
              </p>
            </div>

            {/* Billing Cycle + Currency Controls */}
            <div className="flex flex-wrap items-center gap-3 self-start lg:self-end">
              <div className="inline-flex rounded-xl border border-white/[0.12] bg-white/[0.04] p-1">
                <button
                  type="button"
                  onClick={() => setBillingCycle("monthly")}
                  className={`rounded-lg px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                    billingCycle === "monthly"
                      ? "bg-[#6d28d9] text-white"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  Monthly
                </button>
                <button
                  type="button"
                  onClick={() => setBillingCycle("yearly")}
                  className={`inline-flex items-center gap-2 rounded-lg px-4 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                    billingCycle === "yearly"
                      ? "bg-[#6d28d9] text-white"
                      : "text-zinc-400 hover:text-white"
                  }`}
                >
                  <span>Yearly</span>
                  <span
                    className={`rounded-md px-1.5 py-0.5 text-[10px] font-semibold ${
                      billingCycle === "yearly"
                        ? "bg-white/20 text-white"
                        : "bg-emerald-500/20 text-emerald-300"
                    }`}
                  >
                    -30%
                  </span>
                </button>
              </div>

              <div className="inline-flex rounded-xl border border-white/[0.12] bg-white/[0.04] p-1">
                {(["INR", "USD"] as Currency[]).map((cur) => (
                  <button
                    key={cur}
                    type="button"
                    onClick={() => setCurrency(cur)}
                    className={`rounded-lg px-3.5 py-2 font-mono text-xs uppercase tracking-wider transition-colors ${
                      currency === cur
                        ? "bg-white/15 text-white"
                        : "text-zinc-400 hover:text-white"
                    }`}
                  >
                    {cur === "INR" ? "₹ INR" : "$ USD"}
                  </button>
                ))}
              </div>
            </div>
          </div>

          {/* Short Persistent Partner Billing Strip */}
          <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-xl border border-violet-400/20 bg-violet-500/[0.07] px-4 py-3.5 sm:px-5">
            <div className="flex items-center gap-3 text-xs text-zinc-200 sm:text-sm">
              <Info className="h-4 w-4 shrink-0 text-violet-400" />
              <span>
                All payments are billed securely via Razorpay by our partner{" "}
                <strong className="font-medium text-white">
                  Zen-Tech India & International
                </strong>
                . Standard gateway fee + 18% GST applies at checkout.
              </span>
            </div>
            <button
              type="button"
              onClick={() => setBillingModalOpen(true)}
              className="font-mono text-[11px] uppercase tracking-wider text-violet-300 underline decoration-violet-400/40 underline-offset-4 transition-colors hover:text-white"
            >
              Billing Info
            </button>
          </div>
        </div>
      </section>

      {/* Pure White Editorial Pricing Canvas */}
      <main className="relative z-20 -mt-6 w-full rounded-t-[1.75rem] bg-white py-14 text-[#09080e] sm:rounded-t-[2.25rem] sm:py-20 lg:-mt-8 lg:py-28">
        <div className="w-full px-5 sm:px-8 lg:px-14">
          {/* PART 1: Pricing by Business Size */}
          <div className="mb-10 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                01 · By Business Size
              </p>
              <h2 className="mt-2 text-3xl font-light tracking-tight text-[#09080e] sm:text-4xl">
                Small, Medium &amp; Enterprise Plans
              </h2>
            </div>
            <p className="max-w-md text-sm text-zinc-500">
              {billingCycle === "yearly"
                ? "Yearly pricing shown with 30% discount already applied to the final quotation."
                : "Flexible monthly pricing. Switch to Yearly anytime for 30% off your final quotation."}
            </p>
          </div>

          <div className="grid gap-6 lg:grid-cols-3">
            {BUSINESS_SIZE_TIERS.map((tier) => {
              const p = getPriceBreakdown(tier.monthlyPrice[currency]);
              const isYearly = billingCycle === "yearly";

              return (
                <div
                  key={tier.id}
                  className={`relative flex flex-col justify-between rounded-2xl border p-6 transition-all sm:p-8 ${
                    tier.featured
                      ? "border-violet-500/40 bg-[#09080e] text-white shadow-[0_24px_65px_rgba(9,8,14,0.18)]"
                      : "border-zinc-200 bg-white text-[#09080e] hover:border-violet-500/40"
                  }`}
                >
                  <div>
                    <div className="flex items-center justify-between gap-2 font-mono text-[10.5px] uppercase tracking-widest">
                      <span
                        className={
                          tier.featured ? "text-violet-400" : "text-[#6d28d9]"
                        }
                      >
                        {tier.badge}
                      </span>
                      <span
                        className={
                          tier.featured ? "text-zinc-500" : "text-zinc-400"
                        }
                      >
                        {tier.index}
                      </span>
                    </div>

                    <div className="mt-4 flex items-center justify-between gap-2">
                      <h3 className="text-2xl font-normal tracking-tight">
                        {tier.name}
                      </h3>
                      <span
                        className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 font-mono text-[10px] ${
                          tier.featured
                            ? "bg-white/[0.08] text-zinc-300"
                            : "bg-zinc-100 text-zinc-600"
                        }`}
                      >
                        <Building2 className="h-3 w-3" />
                        {tier.teamSize}
                      </span>
                    </div>

                    <p
                      className={`mt-2.5 text-sm leading-relaxed ${
                        tier.featured ? "text-zinc-400" : "text-zinc-600"
                      }`}
                    >
                      {tier.description}
                    </p>

                    <div
                      className={`mt-7 border-y py-6 ${
                        tier.featured ? "border-white/[0.1]" : "border-zinc-200"
                      }`}
                    >
                      {isYearly && (
                        <div className="mb-1.5 flex items-center gap-2 font-mono text-xs">
                          <span
                            className={
                              tier.featured
                                ? "text-zinc-500 line-through"
                                : "text-zinc-400 line-through"
                            }
                          >
                            {formatMoney(p.monthlyBase, currency)}/mo
                          </span>
                          <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 text-[10.5px] font-semibold text-emerald-500">
                            30% OFF YEARLY
                          </span>
                        </div>
                      )}

                      <div className="flex items-baseline gap-1.5">
                        <span className="text-4xl font-light tracking-[-0.03em] sm:text-5xl">
                          {formatMoney(
                            isYearly ? p.discountedMonthly : p.monthlyBase,
                            currency,
                          )}
                        </span>
                        <span
                          className={`font-mono text-xs uppercase ${
                            tier.featured ? "text-zinc-400" : "text-zinc-500"
                          }`}
                        >
                          / mo
                        </span>
                      </div>

                      <p
                        className={`mt-2 font-mono text-[11px] ${
                          tier.featured ? "text-zinc-400" : "text-zinc-500"
                        }`}
                      >
                        {isYearly ? (
                          <>
                            Final yearly quote:{" "}
                            <strong
                              className={
                                tier.featured ? "text-white" : "text-[#09080e]"
                              }
                            >
                              {formatMoney(p.yearlyFinal, currency)}/yr
                            </strong>{" "}
                            (Save {formatMoney(p.yearlySavings, currency)})
                          </>
                        ) : (
                          <>
                            Billed monthly · Or{" "}
                            <span className="text-[#6d28d9]">
                              {formatMoney(p.yearlyFinal, currency)}/yr
                            </span>{" "}
                            with 30% off
                          </>
                        )}
                      </p>
                    </div>

                    <ul className="mt-6 space-y-3">
                      {tier.features.map((feat) => (
                        <li
                          key={feat}
                          className="flex items-start gap-2.5 text-[13.5px] leading-relaxed"
                        >
                          <Check
                            className={`mt-0.5 h-4 w-4 shrink-0 ${
                              tier.featured
                                ? "text-violet-400"
                                : "text-[#6d28d9]"
                            }`}
                          />
                          <span
                            className={
                              tier.featured ? "text-zinc-200" : "text-zinc-700"
                            }
                          >
                            {feat}
                          </span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <div className="mt-8 pt-4">
                    <button
                      type="button"
                      onClick={() => openCheckoutFor(tier.id)}
                      className={`group inline-flex h-12 w-full items-center justify-center gap-2 rounded-xl px-5 text-sm font-medium transition-colors ${
                        tier.featured
                          ? "border border-violet-400/40 bg-[#6d28d9] text-white hover:bg-[#7c3aed]"
                          : "border border-zinc-200 bg-zinc-50 text-[#09080e] hover:border-[#6d28d9] hover:bg-[#6d28d9] hover:text-white"
                      }`}
                    >
                      <ScrambleText text={tier.cta} />
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>

          {/* PART 2: Industry / Niche-Based Pricing */}
          <section className="mt-20 border-t border-zinc-200 pt-14 sm:mt-28 sm:pt-20">
            <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
              <div className="max-w-2xl">
                <p className="font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  02 · By Industry &amp; Business Niche
                </p>
                <h2 className="mt-2 text-3xl font-light tracking-tight text-[#09080e] sm:text-4xl">
                  Pay only for your industry&apos;s real risks
                </h2>
                <p className="mt-3 text-sm leading-relaxed text-zinc-600 sm:text-[15px]">
                  Every industry plan includes 8 dedicated security deliverables
                  and supports instant Razorpay payment monthly or yearly (30%
                  off).
                </p>
              </div>
            </div>

            {/* Niche Filter Pills */}
            <div className="mt-8 flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => setSelectedNiche("all")}
                className={`rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                  selectedNiche === "all"
                    ? "border-[#6d28d9] bg-[#6d28d9] text-white"
                    : "border-zinc-200 bg-white text-zinc-600 hover:border-violet-400 hover:text-[#09080e]"
                }`}
              >
                All Industries
              </button>
              {NICHE_PACKAGES.map((item) => (
                <button
                  key={item.id}
                  type="button"
                  onClick={() => setSelectedNiche(item.id)}
                  className={`rounded-full border px-4 py-2 font-mono text-[11px] uppercase tracking-wider transition-colors ${
                    selectedNiche === item.id
                      ? "border-[#6d28d9] bg-[#6d28d9] text-white"
                      : "border-zinc-200 bg-white text-zinc-600 hover:border-violet-400 hover:text-[#09080e]"
                  }`}
                >
                  {item.niche}
                </button>
              ))}
            </div>

            {/* Niche Cards Grid */}
            <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
              {visibleNiches.map((pkg) => {
                const Icon = NICHE_ICONS[pkg.iconKey];
                const p = getPriceBreakdown(pkg.monthlyPrice[currency]);
                const isYearly = billingCycle === "yearly";

                return (
                  <div
                    key={pkg.id}
                    className="group flex flex-col justify-between rounded-2xl border border-zinc-200 bg-zinc-50/60 p-6 transition-all hover:border-violet-500/45 hover:bg-white hover:shadow-[0_18px_45px_rgba(9,8,14,0.06)]"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-violet-200 bg-violet-50 text-[#6d28d9]">
                          <Icon className="h-5 w-5" />
                        </div>
                        <span className="font-mono text-[10px] uppercase tracking-widest text-[#6d28d9]">
                          {pkg.tag}
                        </span>
                      </div>

                      <h3 className="mt-4 text-xl font-medium tracking-tight text-[#09080e]">
                        {pkg.niche}
                      </h3>

                      <p className="mt-2 text-sm leading-relaxed text-zinc-600">
                        {pkg.summary}
                      </p>

                      <div className="mt-5 border-y border-zinc-200 py-4">
                        <div className="flex items-baseline justify-between gap-2">
                          <div>
                            {isYearly && (
                              <span className="mr-2 font-mono text-xs text-zinc-400 line-through">
                                {formatMoney(p.monthlyBase, currency)}
                              </span>
                            )}
                            <span className="text-2xl font-medium tracking-tight text-[#09080e]">
                              {formatMoney(
                                isYearly ? p.discountedMonthly : p.monthlyBase,
                                currency,
                              )}
                            </span>
                            <span className="ml-1 font-mono text-[11px] text-zinc-500">
                              /mo
                            </span>
                          </div>

                          {isYearly ? (
                            <span className="rounded-md bg-emerald-500/15 px-2 py-0.5 font-mono text-[10px] font-semibold uppercase text-emerald-700">
                              30% Off
                            </span>
                          ) : (
                            <span className="font-mono text-[10.5px] uppercase text-zinc-500">
                              Monthly
                            </span>
                          )}
                        </div>

                        <div className="mt-1.5 flex items-center justify-between gap-2 text-xs text-zinc-500">
                          <span>
                            {isYearly
                              ? `Yearly quote: ${formatMoney(p.yearlyFinal, currency)}/yr`
                              : `Yearly (30% off): ${formatMoney(p.yearlyFinal, currency)}/yr`}
                          </span>
                          <span className="truncate font-mono text-[10px] text-[#6d28d9]">
                            {pkg.compliance}
                          </span>
                        </div>
                      </div>

                      <ul className="mt-4 space-y-2">
                        {pkg.deliverables.map((d) => (
                          <li
                            key={d}
                            className="flex items-start gap-2.5 text-[13px] leading-relaxed text-zinc-700"
                          >
                            <Check className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[#6d28d9]" />
                            <span>{d}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <button
                      type="button"
                      onClick={() => openCheckoutFor(pkg.id)}
                      className="mt-6 inline-flex w-full items-center justify-between border-t border-zinc-200 pt-4 text-sm font-medium text-zinc-700 transition-colors hover:text-[#6d28d9]"
                    >
                      <span>
                        Pay{" "}
                        {formatMoney(
                          isYearly ? p.yearlyFinal : p.monthlyBase,
                          currency,
                        )}{" "}
                        &amp; Start
                      </span>
                      <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* PART 3: Procurement & Billing FAQ */}
          <section className="mt-20 border-t border-zinc-200 pt-14 sm:mt-28 sm:pt-20">
            <div className="grid gap-8 lg:grid-cols-12 lg:gap-12">
              <div className="lg:col-span-4">
                <p className="font-mono text-[11px] uppercase tracking-widest text-[#6d28d9]">
                  Billing &amp; Procurement
                </p>
                <h2 className="mt-3 text-3xl font-light tracking-tight text-[#09080e] sm:text-4xl">
                  Common questions
                </h2>
                <div className="mt-6 rounded-xl border border-zinc-200 bg-zinc-50 p-5">
                  <div className="flex items-center gap-2 font-mono text-[10.5px] uppercase tracking-widest text-[#6d28d9]">
                    <Lock className="h-3.5 w-3.5" />
                    <span>Billing Partner</span>
                  </div>
                  <p className="mt-2 text-xs leading-relaxed text-zinc-600">
                    All Razorpay payments and invoices are handled by our
                    partner,{" "}
                    <strong className="font-semibold text-[#09080e]">
                      Zen-Tech India & International
                    </strong>
                    . Yearly plans automatically apply 30% off at checkout.
                  </p>
                </div>
              </div>

              <div className="divide-y divide-zinc-200 border-y border-zinc-200 lg:col-span-8">
                {BILLING_FAQS.map((faq, idx) => {
                  const isOpen = openFaq === idx;
                  return (
                    <div key={faq.q} className="py-5">
                      <button
                        type="button"
                        onClick={() => setOpenFaq(isOpen ? null : idx)}
                        aria-expanded={isOpen}
                        className="flex w-full items-center justify-between gap-4 text-left"
                      >
                        <span className="text-[16px] font-medium text-[#09080e] sm:text-[17px]">
                          {faq.q}
                        </span>
                        <ChevronDown
                          className={`h-4 w-4 shrink-0 text-zinc-400 transition-transform duration-200 ${
                            isOpen ? "rotate-180 text-[#6d28d9]" : ""
                          }`}
                        />
                      </button>
                      {isOpen && (
                        <p className="mt-3 pr-8 text-[15px] leading-relaxed text-zinc-600">
                          {faq.a}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </section>

          {/* Bottom Custom Scope CTA */}
          <div className="mt-20 flex flex-col justify-between gap-6 rounded-2xl bg-[#09080e] p-6 text-white sm:flex-row sm:items-center sm:p-10">
            <div className="max-w-xl">
              <div className="inline-flex items-center gap-2 font-mono text-[11px] uppercase tracking-widest text-violet-400">
                <ShieldCheck className="h-4 w-4" />
                <span>Custom Quotation</span>
              </div>
              <h3 className="mt-2.5 text-2xl font-light tracking-tight text-white sm:text-3xl">
                Need a custom quote for multiple apps or offices? Get a scope
                within 24 hours.
              </h3>
            </div>

            <Link
              href="#footer"
              className="group inline-flex h-12 shrink-0 items-center justify-center gap-2 rounded-xl border border-violet-400/35 bg-[#6d28d9] px-6 text-sm font-medium text-white transition-colors hover:bg-[#7c3aed]"
            >
              <ScrambleText text="Get Custom Quote" />
              <ArrowUpRight className="h-4 w-4 transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5" />
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
