import { prisma } from '@/lib/db'
import CauseCard from '@/components/CauseCard'
import AgentChat from '@/components/AgentChat'

export default async function Home() {
  const causes = await prisma.cause.findMany({ orderBy: { createdAt: 'desc' } })
  return (
    <div className="grid md:grid-cols-3 gap-6 md:gap-8">
      <div className="md:col-span-2 space-y-4">
        <h2 className="text-xl font-semibold">Urgent Causes</h2>
        <div className="grid md:grid-cols-2 gap-4">
          {causes.map(c => <CauseCard key={c.id} cause={c} />)}
        </div>
        <div className="card p-4 md:p-5">
          <h3 className="text-base font-semibold">Tools</h3>
          <form action="/api/checkout/split" method="post" className="mt-3 space-y-2">
            <input type="hidden" name="demo" value="1" />
            <button className="btn">Demo Split Donation</button>
            <div className="text-xs text-gray-500">Sends $25 to the first two causes via a single Stripe Checkout session.</div>
          </form>
        </div>
      </div>
      <div className="space-y-4">
        <AgentChat />
      </div>
    </div>
  )
}
