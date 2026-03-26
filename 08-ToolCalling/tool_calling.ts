import { z } from "zod";
import { streamText, stepCountIs, tool } from "ai";
import { anthropic } from "@ai-sdk/anthropic";
import 'dotenv/config';

const model = anthropic("claude-3-5-haiku-20241022");

const calculateTool = tool({
  description: "Perform basic arithmetic calculations",
  inputSchema: z.object({
    a: z.number().describe("First number"),
    b: z.number().describe("Second number"),
    operation: z.enum(["add", "subtract", "multiply", "divide"]).describe("The operation"),
  }),
  execute: async ({ a, b, operation }) => {
    if (operation === "divide" && b === 0) {
      throw new Error("Cannot divide by zero");
    }
    const result = 
      operation === "add" ? a + b :
      operation === "subtract" ? a - b :
      operation === "multiply" ? a * b :
      a / b;
    return result;
  },
});

export const mathAssistant = async (prompt: string) => {
  const result = await streamText({
    model,
    system: "You are a helpful math assistant. Use the calculator tool when needed.",
    prompt,
    tools: {
      calculate: calculateTool,
    },
    stopWhen: stepCountIs(3),
  });

  return result;
};

(async () => {
  const result = await mathAssistant("What is 25 multiplied by 17?");

  for await (const chunk of result.textStream) {
    process.stdout.write(chunk);
  }

  console.log("\n");
})();

