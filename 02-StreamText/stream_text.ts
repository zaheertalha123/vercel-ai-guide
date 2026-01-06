import { streamText } from 'ai';
import { anthropic } from "@ai-sdk/anthropic";
import 'dotenv/config';


const model = anthropic("claude-3-5-haiku-20241022");

export const askTutor = async (prompt: string) => {
  const { textStream } = await streamText({
    model,
    prompt,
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