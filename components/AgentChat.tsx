'use client';
import React from 'react';

type Match = { title: string; url: string; reason: string; isMatch?: boolean };

export default function AgentChat() {
  const [prompt, setPrompt] = React.useState('');
  const [needs, setNeeds] = React.useState('food, water, shelter, medical, clothing');
  const [regions, setRegions] = React.useState('India – Tamil Nadu, Eastern Europe, US Midwest');
  const [busy, setBusy] = React.useState(false);
  const [results, setResults] = React.useState<Match[]>([]);

  async function handleFind() {
    setBusy(true);
    try {
      const needsArr = needs.split(',').map(s => s.trim()).filter(Boolean);
      const regionsArr = regions.split(',').map(s => s.trim()).filter(Boolean);
      const res = await fetch('/api/agent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt, needs: needsArr, regions: regionsArr }),
      });
      const json = await res.json();
      setResults(json.matches || []);
    } finally {
      setBusy(false);
    }
  }

  return (
    <div
      className="
        rounded-2xl border border-slate-200 bg-white
        shadow-[0_10px_30px_rgba(17,24,39,.08)]
        p-5 md:p-6 space-y-4
      "
    >
      {/* Header */}
      <div className="flex items-center gap-2">
        <h3 className="text-lg font-semibold text-slate-900">Aid Matchmaker (AI)</h3>
        <span className="px-2 py-[2px] text-[11px] rounded-md border border-slate-300 text-slate-600 bg-slate-50">
          beta
        </span>
      </div>

      <p className="text-sm text-slate-600">
        Describe who you want to help — add a <span className="font-medium text-slate-800">region</span> and
        a <span className="font-medium text-slate-800">need</span> for best results
      </p>

      {/* Inputs */}
      <div className="space-y-3">
        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Your description</label>
          <textarea
            rows={3}
            value={prompt}
            onChange={(e) => setPrompt(e.target.value)}
            placeholder={`e.g., "Chennai flood victims who need food & shelter"`}
            className="
              w-full rounded-xl border border-slate-200 bg-white
              px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400
              outline-none focus:ring-2 focus:ring-fuchsia-300 focus:border-fuchsia-300
              transition
            "
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Needs (comma-separated)</label>
          <input
            value={needs}
            onChange={(e) => setNeeds(e.target.value)}
            className="
              w-full rounded-xl border border-slate-200 bg-white
              px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400
              outline-none focus:ring-2 focus:ring-cyan-300 focus:border-cyan-300
              transition
            "
          />
        </div>

        <div>
          <label className="block text-xs font-medium text-slate-600 mb-1">Region (comma-separated)</label>
          <input
            value={regions}
            onChange={(e) => setRegions(e.target.value)}
            className="
              w-full rounded-xl border border-slate-200 bg-white
              px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400
              outline-none focus:ring-2 focus:ring-emerald-300 focus:border-emerald-300
              transition
            "
          />
        </div>
      </div>

      {/* CTA – same style as your “View & Donate” */}
      <button
        onClick={handleFind}
        disabled={busy}
        className="
          mt-1 w-full rounded-2xl px-4 py-3 text-sm font-semibold text-white
          bg-gradient-to-r from-indigo-500 via-sky-500 to-pink-500
          shadow-[0_10px_30px_rgba(99,102,241,.35)]
          hover:brightness-110 active:brightness-95 transition
          disabled:opacity-60 disabled:cursor-not-allowed
        "
      >
        {busy ? 'Finding Matches…' : 'Find Matching Causes'}
      </button>

      {/* Tip */}
      <div className="rounded-xl border border-slate-200 bg-slate-50 p-3 text-sm text-slate-700">
        <div className="flex items-start gap-2">
          <span className="text-amber-500 text-lg leading-5">💡</span>
          <p>
            Tip: include both a <span className="font-semibold text-slate-900">region</span> and a{' '}
            <span className="font-semibold text-slate-900">need</span> (e.g.,{' '}
            <span className="font-semibold text-slate-900">“India – Tamil Nadu, food &amp; shelter”</span>) for sharper
            matches.
          </p>
        </div>
      </div>

      {/* Results */}
      {results.length > 0 && (
        <div className="space-y-3">
          {results.map((r, i) => (
            <div
              key={i}
              className="
                rounded-xl border border-slate-200 bg-white p-3
                hover:border-fuchsia-300 transition
              "
            >
              <div className="flex items-center justify-between">
                <div className="font-medium text-slate-900">{r.title}</div>
                {r.isMatch && (
                  <span className="text-[10px] px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                    Match
                  </span>
                )}
              </div>
              <p className="mt-1 text-xs text-slate-600">{r.reason}</p>
              <a
                href={r.url}
                className="mt-2 inline-block text-xs text-indigo-600 underline underline-offset-2"
              >
                Open link
              </a>
            </div>
          ))}
        </div>
      )}

      <div className="pt-1 text-[11px] text-slate-500">Built with Stripe, Greptile, and OpenAI.</div>
    </div>
  );
}
