'use client';

import { useState } from 'react';

export default function DonateForm({ causeId }: { causeId: string }) {
  const [email, setEmail] = useState('');
  const [amountUsd, setAmountUsd] = useState('25');
  const [loading, setLoading] = useState(false);
  const [err, setErr] = useState<string | null>(null);

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setErr(null);

    const n = Number(amountUsd);
    if (!email || !n || n <= 0) {
      setErr('Enter a valid email and amount.');
      return;
    }

    try {
      setLoading(true);
      const res = await fetch('/api/checkout', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          email,
          amountUsd: n,     // dollars; API converts to cents
          causeId,
        }),
      });

      const json = await res.json();
      if (!res.ok || !json.url) {
        setErr(json.error ?? 'Failed to start checkout.');
        return;
      }
      window.location.href = json.url; // redirect to Stripe
    } catch (e: any) {
      setErr(e?.message ?? 'Something went wrong.');
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={onSubmit} className="space-y-3">
      <label className="block">
        <span className="text-sm">Email</span>
        <input
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          className="mt-1 w-full rounded border p-2"
          placeholder="you@example.com"
        />
      </label>

      <label className="block">
        <span className="text-sm">Amount (USD)</span>
        <input
          type="number"
          min={1}
          step="1"
          required
          value={amountUsd}
          onChange={(e) => setAmountUsd(e.target.value)}
          className="mt-1 w-full rounded border p-2"
          placeholder="25"
        />
      </label>

      {err && <div className="text-sm text-rose-600">{err}</div>}

      <button
        type="submit"
        disabled={loading}
        className="w-full rounded-xl bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500
                   px-4 py-3 text-white font-semibold shadow-sm hover:brightness-95 disabled:opacity-60"
      >
        {loading ? 'Starting…' : 'Donate with Stripe'}
      </button>
    </form>
  );
}
