import assert from "node:assert/strict"
import { test } from "node:test"
import { mayCreateAccount } from "./access"

test("an empty list opens sign-up to everyone", () => {
  assert.equal(mayCreateAccount("a@x.com", ""), true)
  assert.equal(mayCreateAccount("a@x.com", " , "), true)
})

test("a list admits only its own addresses, in any case", () => {
  assert.equal(mayCreateAccount("Me@X.com", "me@x.com, you@x.com"), true)
  assert.equal(mayCreateAccount("other@x.com", "me@x.com"), false)
  assert.equal(mayCreateAccount(null, "me@x.com"), false)
})
