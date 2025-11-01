'use client';

import Link from 'next/link';
import { Cause } from '@prisma/client';
import React from 'react';

export default function CauseCard({ cause }: { cause: Cause }) {
  const pct = Math.max(
    0,
    Math.min(100, Math.floor(((cause.amountRaised ?? 0) / cause.goal) * 100))
  );
  const dollarsRaised = ((cause.amountRaised ?? 0) / 100).toLocaleString();
  const dollarsGoal = (cause.goal / 100).toLocaleString();

  // ✅ POST to /api/checkout, then redirect to Stripe Checkout
  async function startCheckout() {
    try {
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          causeId: cause.id,
          amount: 2500, // $25 in cents (make dynamic if you like)
          currency: 'usd',
        }),
      });

      const json = await res.json();
      if (!res.ok || !json?.url) {
        throw new Error(json?.error || 'Failed to create checkout session');
      }
      window.location.href = json.url; // Stripe Checkout
    } catch (err: any) {
      console.error(err);
      alert(err.message || 'Could not start checkout.');
    }
  }

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-sm flex flex-col">
      {/* Header with title + non-overlapping badge */}
      <div className="flex items-start justify-between gap-3">
        <h3 className="text-base font-semibold tracking-tight leading-6">
          <Link href={`/causes/${cause.id}`} className="hover:underline">
            {cause.name}
          </Link>
        </h3>
        <span className="shrink-0 rounded-full bg-slate-100 px-2 py-0.5 text-[10px] font-medium text-slate-700">
          {cause.category}
        </span>
      </div>

      {/* Body grows so actions pin to bottom */}
      <div className="mt-2 text-sm text-slate-600 flex-1">
        <p>{cause.description}</p>

        <div className="mt-3 text-xs text-slate-500">
          Region: <span className="text-slate-700">{cause.region}</span>
        </div>

        {/* Progress */}
        <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-100">
          <span
            style={{ width: `${pct}%` }}
            className="block h-2 rounded-full bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 transition-[width]"
          />
        </div>

        <div className="mt-2 flex items-center justify-between text-xs text-slate-600">
          <span>${dollarsRaised} raised</span>
          <span>of ${dollarsGoal}</span>
        </div>
      </div>

      {/* Actions: centered, equal height, one-line label */}
      <div className="mt-3 grid grid-cols-2 gap-3">
        <Link
          href={`/causes/${cause.id}`}
          className="h-10 inline-flex items-center justify-center rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          View
        </Link>

        <button
          onClick={startCheckout}
          className="h-10 inline-flex items-center justify-center rounded-lg bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-3 text-xs font-semibold text-white shadow-sm hover:brightness-95 whitespace-nowrap"
        >
          Donate with Stripe
        </button>
      </div>
    </div>
  );
}
