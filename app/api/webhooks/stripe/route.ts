// app/api/webhooks/stripe/route.ts
import { headers } from 'next/headers';
import { NextResponse } from 'next/server';
import Stripe from 'stripe';
import { prisma } from '@/lib/db';
import { revalidatePath } from 'next/cache';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' });

export async function POST(req: Request) {
  // Stripe needs the *raw* body
  const rawBody = await req.text();
  const sig = headers().get('stripe-signature') as string;
  const whSecret = process.env.STRIPE_WEBHOOK_SECRET as string;

  let event: Stripe.Event;
  try {
    event = stripe.webhooks.constructEvent(rawBody, sig, whSecret);
  } catch (err: any) {
    return NextResponse.json({ error: `Webhook Error: ${err.message}` }, { status: 400 });
  }

  if (event.type === 'checkout.session.completed') {
    const session = event.data.object as Stripe.Checkout.Session;

    // Idempotency guard: if we already processed this session, do nothing.
    const already = await prisma.donation.findFirst({
      where: { stripeSessionId: session.id },
      select: { id: true },
    });
    if (already) {
      return NextResponse.json({ ok: true, skipped: 'already-processed' });
    }

    const allocationsRaw = session.metadata?.allocations;

    // ---------- Split donations ----------
    if (allocationsRaw) {
      let causeIdsToRevalidate: string[] = [];
      try {
        const allocations = JSON.parse(allocationsRaw) as Array<{ causeId: string; amount: number | string }>;

        for (const a of allocations) {
          const amount = Number(a.amount) || 0; // cents
          if (!a.causeId || amount <= 0) continue;

          await prisma.donation.create({
            data: {
              causeId: a.causeId,
              amount,
              currency: session.currency ?? 'usd',
              donorEmail: session.customer_email ?? null,
              status: 'succeeded',
              stripeSessionId: session.id,
            },
          });

          await prisma.cause.update({
            where: { id: a.causeId },
            data: { amountRaised: { increment: amount } }, // cents
          });

          causeIdsToRevalidate.push(a.causeId);
        }

        // Optional: keep detailed split records
        for (const a of allocations) {
          const amount = Number(a.amount) || 0;
          if (!a.causeId || amount <= 0) continue;

          await prisma.splitAllocation.create({
            data: { sessionId: session.id, causeId: a.causeId, amount },
          });
        }
      } catch (e) {
        console.error('allocations JSON parse error', e);
      }

      // Revalidate UI
      revalidatePath('/');
      causeIdsToRevalidate.forEach((id) => revalidatePath(`/causes/${id}`));

      return NextResponse.json({ ok: true });
    }

    // ---------- Single-cause donation ----------
    const causeId = session.metadata?.causeId as string | undefined;
    const amount = Number(session.amount_total ?? 0); // cents

    if (causeId && amount > 0) {
      await prisma.donation.create({
        data: {
          causeId,
          amount,
          currency: session.currency ?? 'usd',
          donorEmail: session.customer_email ?? null,
          status: 'succeeded',
          stripeSessionId: session.id,
        },
      });

      await prisma.cause.update({
        where: { id: causeId },
        data: { amountRaised: { increment: amount } }, // cents
      });

      // Revalidate UI
      revalidatePath('/');
      revalidatePath(`/causes/${causeId}`);
    }
  }

  // Optional identity events
  if (event.type === 'identity.verification_session.verified') {
    const vs = event.data.object as Stripe.Identity.VerificationSession;
    const causeId = vs.metadata?.causeId;
    if (causeId) {
      await prisma.cause.update({ where: { id: causeId }, data: { identityStatus: 'verified' } });
      revalidatePath(`/causes/${causeId}`);
    }
  }

  if (event.type === 'identity.verification_session.requires_input') {
    const vs = event.data.object as Stripe.Identity.VerificationSession;
    const causeId = vs.metadata?.causeId;
    if (causeId) {
      await prisma.cause.update({ where: { id: causeId }, data: { identityStatus: 'requires_input' } });
      revalidatePath(`/causes/${causeId}`);
    }
  }

  return NextResponse.json({ received: true });
}

// Ensure Node.js runtime (ok to keep)
export const runtime = 'nodejs';
