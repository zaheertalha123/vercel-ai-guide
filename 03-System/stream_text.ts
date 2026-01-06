import { streamText } from 'ai';
import { anthropic } from "@ai-sdk/anthropic";
import 'dotenv/config';


const model = anthropic("claude-3-5-haiku-20241022");

const SYSTEM_PROMPT = `You are a helpful assistant that can answer questions and help with tasks. but ans in short and to the point.`;

export const askTutor = async (prompt: string) => {
  const { textStream } = await streamText({
    model,
    prompt,
    system: SYSTEM_PROMPT,
  });


  for await (const text of textStream) {
    process.stdout.write(text);
  }
  return textStream;
};

(async () => {
  const answer = await askTutor(
    "what is AI?"
  );

  console.log(answer);
})();