import { PrismaClient } from '@prisma/client';
import path from 'path';

const prisma = new PrismaClient();

async function main() {
  console.log('DATABASE_URL =>', process.env.DATABASE_URL);
  console.log('ABSOLUTE DB PATH =>', path.resolve('prisma/dev.db'));

  // Clean (optional)
  await prisma.donation.deleteMany();
  await prisma.splitAllocation.deleteMany();
  await prisma.cause.deleteMany();

  await prisma.cause.createMany({
    data: [
      {
        name: 'Chennai Flood Rapid Relief',
        description:
          'Emergency food and shelter kits for flood-affected families in Chennai; local partner network with last-mile delivery.',
        region: 'India – Tamil Nadu',
        category: 'Disaster Relief',
        goal: 5000000, // cents
        repoUrl: 'https://github.com/opensourcerelief/last-mile-logistics',
        verificationScore: 85,
        needs: 'food, shelter, clean water',
      },
      {
        name: 'Refugee Support – Winter Warmth',
        description:
          'Coats, blankets, and temporary heating for refugee camps entering winter conditions.',
        region: 'Eastern Europe',
        category: 'Refugee Aid',
        goal: 3000000, // cents
        repoUrl: 'https://github.com/opensource-aid/distribution-tracker',
        verificationScore: 78,
        needs: 'warm clothing, heating, shelter',
      },
      {
        name: 'Community Clinic Mobile Care',
        description:
          'Mobile health vans delivering essential medicines and vaccinations to underserved neighborhoods.',
        region: 'US – Midwest',
        category: 'Medical',
        goal: 4000000, // cents
        repoUrl: 'https://github.com/health-for-all/mobile-clinic',
        verificationScore: 82,
        needs: 'medical, vaccines, fuel',
      },
      {
      name: 'Chennai Flood Rapid Relief',
      description: 'Emergency food and shelter kits with last-mile delivery.',
      region: 'India – Tamil Nadu',
      city: 'Chennai',
      category: 'Disaster Relief',
      goal: 5000000,
      verificationScore: 85,
      needs: 'food, shelter, clean water'
    },
    {
      name: 'Mumbai Flood Emergency Response',
      description: 'Rescue kits and temporary shelter support for low-lying wards.',
      region: 'India – Maharashtra',
      city: 'Mumbai',
      category: 'Disaster Relief',
      goal: 4000000,
      verificationScore: 80,
      needs: 'rescue, shelter, water'
    },
    ],
  });

  const count = await prisma.cause.count();
  console.log('Seeded causes count ->', count);

  // Add a starter $25 donation to the first cause to prove writes
  const first = await prisma.cause.findFirst();
  if (first) {
    await prisma.donation.create({
      data: {
        causeId: first.id,
        amount: 2500, // cents
        currency: 'usd',
        donorEmail: 'seed@example.com',
        status: 'succeeded',
        stripeSessionId: 'seed_session',
      },
    });
    await prisma.cause.update({
      where: { id: first.id },
      data: { amountRaised: { increment: 2500 } },
    });
    console.log('Added starter $25 donation to', first.name);
  }
}

main()
  .catch((e) => {
    console.error('Seed error:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
