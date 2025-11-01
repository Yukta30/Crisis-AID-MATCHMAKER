import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { prisma } from '@/lib/db';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, {
  apiVersion: '2024-06-20',
});

export async function POST(req: Request) {
  try {
    const { email, amountUsd, causeId } = await req.json();

    if (!email || !amountUsd || !causeId) {
      return NextResponse.json(
        { error: 'email, amountUsd, and causeId are required' },
        { status: 400 },
      );
    }

    const amount_cents = Math.round(Number(amountUsd) * 100);
    if (!Number.isFinite(amount_cents) || amount_cents <= 0) {
      return NextResponse.json(
        { error: 'amountUsd must be a positive number' },
        { status: 400 },
      );
    }

    const cause = await prisma.cause.findUnique({ where: { id: causeId } });
    const causeName = cause?.name ?? 'Selected Cause';

    const base = process.env.NEXT_PUBLIC_APP_URL

    const session = await stripe.checkout.sessions.create({
      mode: 'payment',
      payment_method_types: ['card'],
      allow_promotion_codes: true,
      metadata: { causeId },
      customer_email: email,
      line_items: [
        {
          price_data: {
            currency: 'usd',
            product_data: { name: `Donation to ${causeName}`, },
            unit_amount: amount_cents,
          },
          quantity: 1,
        },
      ],
      success_url: `${base}/donate/success?session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `${base}/donate/cancelled`,
    });

    return NextResponse.json({ url: session.url }, { status: 200 });
  } catch (err: any) {
    console.error('POST /api/checkout error:', err);
    return NextResponse.json(
      { error: err?.message ?? 'server error' },
      { status: 500 },
    );
  }
}

// Optional guard so GETs don’t 500 when visited directly
export function GET() {
  return NextResponse.json(
    { error: 'Use POST with JSON body to create a Checkout session.' },
    { status: 405 },
  );
}
