import { NextResponse } from 'next/server'
import Stripe from 'stripe'
import { prisma } from '@/lib/db'

export async function POST(req: Request) {
  const contentType = req.headers.get('content-type') || ''
  let allocations: Array<{ causeId: string, amount: number }> = []
  if (contentType.includes('application/json')) {
    const body = await req.json(); allocations = body.items || []
  } else {
    const form = await req.formData()
    if (form.get('demo')) {
      const causes = await prisma.cause.findMany({ take: 2, orderBy: { createdAt: 'desc' } })
      allocations = causes.map(c => ({ causeId: c.id, amount: 2500 }))
    }
  }
  if (!allocations.length) return NextResponse.json({ error: 'No allocations' }, { status: 400 })
  const line_items = []
  for (const a of allocations) {
    const cause = await prisma.cause.findUnique({ where: { id: a.causeId } })
    if (!cause) continue
    line_items.push({ price_data: { currency: 'usd', product_data: { name: `Donation to ${cause.name}` }, unit_amount: a.amount }, quantity: 1 })
  }
  const stripe = new Stripe(process.env.STRIPE_SECRET_KEY!, { apiVersion: '2024-06-20' })
  const session = await stripe.checkout.sessions.create({
    mode: 'payment',
    metadata: { allocations: JSON.stringify(allocations) },
    line_items,
    success_url: `${process.env.NEXT_PUBLIC_APP_URL}/?ok=1`,
    cancel_url: `${process.env.NEXT_PUBLIC_APP_URL}/?canceled=1`
  })
  return NextResponse.redirect(session.url!, { status: 303 })
}
