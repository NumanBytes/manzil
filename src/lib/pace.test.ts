import assert from "node:assert/strict"
import { test } from "node:test"
import { pathStats } from "./pace"

const DAY = 86_400_000
const now = new Date("2027-01-31T00:00:00Z")
const step = (doneDaysAgo?: number) => ({
  estimatedHours: 2,
  isCompleted: doneDaysAgo !== undefined,
  completedAt: doneDaysAgo === undefined ? null : new Date(now.getTime() - doneDaysAgo * DAY),
})
const path = (steps: ReturnType<typeof step>[], ageDays: number) => ({
  goal: "Full Stack Engineer",
  createdAt: new Date(now.getTime() - ageDays * DAY),
  targetDate: new Date(now.getTime() + 30 * DAY),
  weeklyHours: 5,
  milestones: [{ title: "One", isCompleted: false, steps }],
})

test("for two weeks the pace is what the user promised", () => {
  assert.equal(pathStats(path([step(1), step()], 7), now).paceWeekly, 5)
})

test("after that it is what they did in the last 28 days", () => {
  const s = pathStats(path([step(1), step(10), step(40), step()], 60), now)
  assert.equal(s.actualWeekly, 1) // 4 hours over 4 weeks; the step from 40 days ago doesn't count
  assert.equal(s.paceWeekly, 1)
})

test("days behind compares hours done with the plan's hours by today", () => {
  const s = pathStats(path([step(), step(), step(), step()], 30), now) // half the time gone, nothing done
  assert.equal(s.planPct, 50)
  assert.equal(s.daysBehindPlan, Math.round(4 / (5 / 7)))
})
