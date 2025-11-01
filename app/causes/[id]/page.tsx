import { prisma } from '@/lib/db';
import { notFound } from 'next/navigation';
import DonateForm from './DonateForm';

export default async function CausePage({ params }: { params: { id: string } }) {
  const cause = await prisma.cause.findUnique({ where: { id: params.id } });
  if (!cause) return notFound();

  const dollarsRaised = ((cause.amountRaised ?? 0) / 100).toLocaleString();
  const dollarsGoal = (cause.goal / 100).toLocaleString();
  const pct = Math.max(
    0,
    Math.min(100, Math.floor(((cause.amountRaised ?? 0) / cause.goal) * 100)),
  );

  return (
    <div className="grid md:grid-cols-3 gap-6 md:gap-8">
      {/* Left: cause info */}
      <div className="md:col-span-2 space-y-4">
        <h1 className="text-2xl font-semibold">{cause.name}</h1>
        <p>{cause.description}</p>
        <div className="text-sm text-slate-600">
          Region: {cause.region} – Category: {cause.category}
        </div>

        <div className="h-2 w-full rounded bg-gray-100 overflow-hidden">
          <div
            className="h-full"
            style={{
              width: `${pct}%`,
              backgroundImage: 'linear-gradient(90deg,#6366f1,#a855f7,#ec4899)',
            }}
          />
        </div>
        <div className="text-sm text-slate-600 flex justify-between">
          <span>${dollarsRaised} raised</span>
          <span>of ${dollarsGoal}</span>
        </div>
      </div>

      {/* Right: donate form (client) */}
      <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-4 md:p-5 shadow-sm">
        <h3 className="font-semibold">Donate</h3>
        <DonateForm causeId={cause.id} />
        <div className="text-xs text-gray-500">
          Secure payment via Stripe Checkout.
        </div>
      </div>
    </div>
  );
}
