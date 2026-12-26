/**
 * Who may create an account. ALLOWED_EMAILS is a comma-separated list; leave it empty to open
 * sign-up to everyone. Existing accounts can always sign in.
 */
export function mayCreateAccount(email: string | null | undefined, allowed = process.env.ALLOWED_EMAILS) {
  const list = (allowed ?? "")
    .split(",")
    .map((e) => e.trim().toLowerCase())
    .filter(Boolean)
  return list.length === 0 || (!!email && list.includes(email.trim().toLowerCase()))
}
