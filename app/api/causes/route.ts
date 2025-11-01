import { prisma } from '@/lib/db'
export async function GET(){ const causes = await prisma.cause.findMany({ orderBy:{createdAt:'desc'} }); return Response.json(causes) }
