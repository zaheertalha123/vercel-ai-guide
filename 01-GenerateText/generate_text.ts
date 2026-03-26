import { generateText } from 'ai';
import { anthropic } from "@ai-sdk/anthropic";
import 'dotenv/config';


const model = anthropic("claude-3-5-haiku-20241022");

export const askTutor = async (prompt: string) => {
  const { text } = await generateText({
    model,
    prompt,
  });

  return text;
};

(async () => {
  const answer = await askTutor(
    "what is AI?"
  );

  console.log(answer);
})();