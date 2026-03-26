import { z } from "zod";
import { generateObject } from "ai";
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

export const getBookSummary = async (prompt: string) => {
  const { object } = await generateObject({
    model,
    schema,
    prompt,
    schemaName: "Book",
    system:
      `You are a literary assistant helping users learn about books. ` +
      `Provide accurate and detailed information about the requested book.`,
  });

  return object.book;
};

(async () => {
  const book = await getBookSummary(
    "Tell me about Rich dad poor dad",
  );

  console.dir(book, { depth: null });
})();