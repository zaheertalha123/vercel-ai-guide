import { z } from "zod";
import { streamObject } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import 'dotenv/config';

const model = anthropic("claude-3-5-haiku-20241022");

const schema = z.object({
  book: z.object({
    title: z
      .string()
      .describe("The title of the book"),
    author: z
      .string()
      .describe("The author's full name"),
    genre: z
      .string()
      .describe("The literary genre of the book"),
    publicationYear: z
      .number()
      .describe("The year the book was first published"),
    chapters: z
      .array(z.string())
      .describe("List of chapter titles in order"),
    mainCharacters: z
      .array(
        z.object({
          name: z.string(),
          description: z.string(),
        }),
      )
      .describe("The main characters in the book with brief descriptions"),
    summary: z
      .string()
      .describe("A brief summary of the book's plot"),
  }),
});

export const streamBookSummary = async (prompt: string) => {
  const result = await streamObject({
    model,
    system:
      `You are a literary assistant helping users learn about books. ` +
      `Provide accurate and detailed information about the requested book.`,
    schemaName: "Book",
    schema,
    prompt,
  });

  for await (const obj of result.partialObjectStream) {
    console.clear();
    console.dir(obj, { depth: null });
  }

  const finalObject = await result.object;

  return finalObject.book;
};

(async () => {
  const book = await streamBookSummary(
    "Tell me about Rich dad poor dad",
  );
})();