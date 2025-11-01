// app/donate/cancelled/page.tsx
import Link from 'next/link'

export default function CancelledPage() {
  return (
    <div className="mx-auto max-w-xl p-6">
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-amber-900">Donation canceled</h1>
        <p className="mt-2 text-slate-700">
          No charge was made. You can return to the causes list to try again anytime.
        </p>
        <div className="mt-4">
          <Link
            href="/"
            className="inline-block rounded-lg border border-slate-200 bg-white px-4 py-2 text-slate-800 hover:bg-slate-50"
          >
            Back to causes
          </Link>
        </div>
      </div>
    </div>
  )
}
