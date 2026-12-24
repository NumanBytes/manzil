import { z } from "zod"

// One spelling per address: "Me@x.com" and "me@x.com" are the same account.
const email = z.string().trim().toLowerCase().pipe(z.email())

// bcrypt only reads the first 72 bytes, so anything longer would be cut off without a word.
const MAX_PASSWORD_BYTES = 72

export const credentialsSchema = z.object({
  email,
  password: z.string().min(8),
})

export const signupSchema = z
.object({
    name: z.string().min(2, "Name must be at least 2 characters"),
    email,
    password: z
      .string()
      .min(8, "Password must be at least 8 characters")
      .refine((p) => new TextEncoder().encode(p).length <= MAX_PASSWORD_BYTES, "Password must be at most 72 bytes"),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  })

export type SignupInput = z.infer<typeof signupSchema>
