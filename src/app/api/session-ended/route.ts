import { redirect } from "next/navigation"
import { auth, signOut } from "@/lib/auth"
import { prisma } from "@/lib/prisma"

/**
 * Clears a session whose account no longer exists. Pages can't delete cookies while rendering, so
 * requireUser() sends the browser here; redirecting straight to /login would loop, because the proxy
 * still sees a valid cookie and sends it back to /dashboard.
 */
export async function GET() {
  const session = await auth()
  const id = session?.user?.id
  if (id && (await prisma.user.findUnique({ where: { id }, select: { id: true } }))) redirect("/dashboard")
  await signOut({ redirectTo: "/login" })
}
