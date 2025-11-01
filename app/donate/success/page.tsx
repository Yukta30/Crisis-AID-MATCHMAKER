// app/donate/success/page.tsx
import Stripe from 'stripe'
import Link from 'next/link'

type Props = { searchParams: { session_id?: string } }

export default async function SuccessPage({ searchParams }: Props) {
  const { session_id } = searchParams
  let amount: string | null = null
  let email: string | null = null

  if (session_id && process.env.STRIPE_SECRET_KEY) {
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY, { apiVersion: '2024-06-20' })
      const session = await stripe.checkout.sessions.retrieve(session_id)
      const cents = session.amount_total ?? null
      amount = cents != null ? (cents / 100).toLocaleString() : null
      email = session.customer_email ?? null
    } catch (e) {
      console.warn('Could not load session for success page:', e)
    }
  }

  return (
    <div className="mx-auto max-w-xl p-6">
      <div className="rounded-2xl border border-emerald-200 bg-emerald-50 p-6 shadow-sm">
        <h1 className="text-xl font-semibold text-emerald-800">Thank you! 🎉</h1>
        <p className="mt-2 text-slate-700">
          Your donation{amount ? ` of $${amount}` : ''}{email ? ` from ${email}` : ''} was received.
        </p>
        <p className="mt-2 text-slate-600">
          Totals may take a moment to refresh on the home page.
        </p>
        <div className="mt-4">
          <Link
            href="/"
            className="inline-block rounded-lg bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 px-4 py-2 text-white"
          >
            Back to causes
          </Link>
        </div>
      </div>
    </div>
  )
}
