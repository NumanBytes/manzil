import { prisma } from "@/lib/prisma"
import { todayKey } from "@/lib/dates"
import { AILimitError } from "@/lib/ai/client"

const DEFAULT_DAILY_LIMIT = 30

function dailyLimit() {
  const n = Number(process.env.AI_DAILY_LIMIT)
  return process.env.AI_DAILY_LIMIT && Number.isInteger(n) && n >= 0 ? n : DEFAULT_DAILY_LIMIT
}

/**
 * Count one Claude call against the user's day, before the call is made. Everyone's calls are paid
 * for by the server's one API key, so without this a single account could spend all of it.
 * The increment is one atomic upsert, so parallel requests can't slip past the limit together.
 */
export async function reserveAiCall(userId: string) {
  const day = todayKey("UTC")
  const row = await prisma.aiUsage.upsert({
    where: { userId_day: { userId, day } },
    create: { userId, day, calls: 1 },
    update: { calls: { increment: 1 } },
    select: { calls: true },
  })
  if (row.calls > dailyLimit()) throw new AILimitError()
}
