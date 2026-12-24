import assert from "node:assert/strict"
import { test } from "node:test"
import { credentialsSchema, signupSchema } from "./auth"

const base = { name: "Test", email: " Me@Example.COM ", password: "long enough", confirmPassword: "long enough" }

test("sign-up and sign-in spell an address the same way", () => {
  assert.equal(signupSchema.parse(base).email, "me@example.com")
  assert.equal(credentialsSchema.parse({ email: "ME@example.com", password: "long enough" }).email, "me@example.com")
})

test("a password bcrypt would cut off is refused", () => {
  const password = "é".repeat(37) // 74 bytes
  assert.equal(signupSchema.safeParse({ ...base, password, confirmPassword: password }).success, false)
})
