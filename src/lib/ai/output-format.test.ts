import assert from "node:assert/strict"
import { test } from "node:test"
import type { z } from "zod"
import { outputFormat } from "./output-format"
import { lessonSchema, modelAnswerSchema, pathDraftSchema, stepSplitSchema, weeklyReadSchema } from "./prompts"

const all: Record<string, z.ZodType> = { lessonSchema, modelAnswerSchema, pathDraftSchema, stepSplitSchema, weeklyReadSchema }

test("the step kind reaches the API as an enum, not a hint in prose", () => {
  assert.match(JSON.stringify(outputFormat(pathDraftSchema).schema), /"enum":\["LEARN","BUILD","PROVE"\]/)
})

test("no schema uses a keyword structured outputs reject", () => {
  const rejected = /"(minimum|maximum|exclusiveMinimum|exclusiveMaximum|multipleOf|minLength|maxLength|maxItems|uniqueItems)":/
  for (const [name, schema] of Object.entries(all)) assert.doesNotMatch(JSON.stringify(outputFormat(schema).schema), rejected, name)
})

test("a reply that isn't JSON, or breaks the schema, is an error we can catch", () => {
  const f = outputFormat(weeklyReadSchema)
  assert.throws(() => f.parse('{"read": "cut off'), /not valid JSON/)
  assert.throws(() => f.parse('{"read": 1}'), /did not match/)
  assert.deepEqual(f.parse('{"read":"a","oneChange":"b"}'), { read: "a", oneChange: "b" })
})
