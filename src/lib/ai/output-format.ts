import { AnthropicError } from "@anthropic-ai/sdk"
import { z } from "zod"

/**
 * Structured-output format for a Zod schema.
 *
 * The SDK's betaZodOutputFormat (0.110) moves `enum` out of the JSON schema and into the
 * description, so the API only sees "string" and Claude may answer "Build" where we need "BUILD".
 * That failed after the call was paid for. Sending Zod's own JSON schema keeps the enum enforced.
 */
export function outputFormat<S extends z.ZodType>(schema: S) {
  const { $schema: _dialect, ...jsonSchema } = z.toJSONSchema(schema)
  void _dialect
  return {
    type: "json_schema" as const,
    schema: jsonSchema as Record<string, unknown>,
    parse: (content: string): z.infer<S> => {
      let json: unknown
      try {
        json = JSON.parse(content)
      } catch {
        throw new AnthropicError("Structured output was not valid JSON")
      }
      const parsed = schema.safeParse(json)
      if (!parsed.success) throw new AnthropicError(`Structured output did not match the schema: ${parsed.error.message}`)
      return parsed.data
    },
  }
}
