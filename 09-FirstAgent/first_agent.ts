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

const formatNumberTool = tool({
  description: "Format a number in different ways (currency, percentage, scientific notation, or with commas)",
  inputSchema: z.object({
    number: z.number().describe("The number to format"),
    format: z.enum(["currency", "percentage", "scientific", "comma"]).describe("The format type"),
  }),
  execute: async ({ number, format }) => {
    switch (format) {
      case "currency":
        return { formatted: new Intl.NumberFormat('en-US', { style: 'currency', currency: 'USD' }).format(number) };
      case "percentage":
        return { formatted: `${(number * 100).toFixed(2)}%` };
      case "scientific":
        return { formatted: number.toExponential(2) };
      case "comma":
        return { formatted: number.toLocaleString('en-US') };
    }
  },
});

export const mathAssistant = async (prompt: string) => {
  const result = await streamText({
    model,
    system: "You are a helpful math assistant. Use the calculator tool first, then format the result using the format tool.",
    prompt,
    tools: {
      calculate: calculateTool,
      formatNumber: formatNumberTool,
    },
    stopWhen: stepCountIs(5),
  });

  return result;
};

(async () => {
  const result = await mathAssistant("What is 25 multiplied by 17? Format the result as currency.");

  for await (const chunk of result.textStream) {
    process.stdout.write(chunk);
  }

  console.log("\n");
})();

