import { NextResponse } from "next/server";
import {
  findPlanById,
  getPriceBreakdown,
  getCheckoutTotals,
  type BillingCycle,
  type Currency,
} from "@/app/pricing/pricing-data";

export async function POST(req: Request) {
  try {
    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;

    if (!keyId || !keySecret) {
      return NextResponse.json(
        {
          error:
            "Razorpay keys are not configured. Set RAZORPAY_KEY_ID and RAZORPAY_KEY_SECRET in .env.local.",
        },
        { status: 500 },
      );
    }

    const body = await req.json();
    const planId = String(body.planId ?? "");
    const billingCycle: BillingCycle =
      body.billingCycle === "monthly" ? "monthly" : "yearly";
    const currency: Currency = body.currency === "USD" ? "USD" : "INR";

    const plan = findPlanById(planId);
    if (!plan) {
      return NextResponse.json(
        { error: "Invalid plan selected." },
        { status: 400 },
      );
    }

    const pricing = getPriceBreakdown(plan.monthlyPrice[currency]);
    const netPlanAmount =
      billingCycle === "yearly" ? pricing.yearlyFinal : pricing.monthlyBase;

    const totals = getCheckoutTotals(netPlanAmount, currency);

    // Razorpay expects amount in smallest currency unit (paise for INR, cents for USD)
    const amountInSubunits = Math.round(totals.payableTotal * 100);

    const authHeader = Buffer.from(`${keyId}:${keySecret}`).toString("base64");
    const receipt = `znx_${Date.now()}`.slice(0, 40);

    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Basic ${authHeader}`,
      },
      body: JSON.stringify({
        amount: amountInSubunits,
        currency,
        receipt,
        notes: {
          plan_id: plan.id,
          plan_name: plan.name,
          billing_cycle: billingCycle,
          discount_applied: billingCycle === "yearly" ? "30% Yearly" : "None",
          plan_net_amount: String(totals.netPlanAmount),
          gateway_platform_fee: String(totals.platformFee),
          gst_on_fee_18pct: String(totals.gstOnFee),
          total_charged: String(totals.payableTotal),
          billing_partner: "Zen-Tech International",
          customer_name: String(body.customer?.name ?? ""),
          customer_email: String(body.customer?.email ?? ""),
          company: String(body.customer?.company ?? ""),
        },
      }),
    });

    const orderData = await rzpRes.json();

    if (!rzpRes.ok) {
      return NextResponse.json(
        {
          error:
            orderData?.error?.description ?? "Failed to create Razorpay order.",
        },
        { status: rzpRes.status },
      );
    }

    return NextResponse.json({
      orderId: orderData.id,
      amount: orderData.amount,
      currency: orderData.currency,
      netPlanAmount: totals.netPlanAmount,
      platformFee: totals.platformFee,
      gstOnFee: totals.gstOnFee,
      finalMajorAmount: totals.payableTotal,
      planName: plan.name,
      billingCycle,
    });
  } catch (err) {
    console.error("Razorpay order error:", err);
    return NextResponse.json(
      { error: "Unexpected error creating payment order." },
      { status: 500 },
    );
  }
}
