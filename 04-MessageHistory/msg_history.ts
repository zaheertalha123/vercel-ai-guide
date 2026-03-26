import { streamText } from 'ai';
import { anthropic } from "@ai-sdk/anthropic";
import * as readline from 'readline';
import 'dotenv/config';

const model = anthropic("claude-3-5-haiku-20241022");

// Define message type
type CoreMessage = {
  role: "system" | "user" | "assistant";
  content: string;
};

// Initialize message history with system message
const messages: CoreMessage[] = [
  {
    role: "system",
    content: "You are a helpful assistant that answers questions concisely.",
  },
];

// Create readline interface for user input
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

// Function to get user input
const getUserInput = (): Promise<string> => {
  return new Promise((resolve) => {
    rl.question('\nYou: ', (answer) => {
      resolve(answer);
    });
  });
};

// Function to get AI response and stream it
const getAIResponse = async (userMessage: string) => {
  // Add user message to history
  messages.push({
    role: "user",
    content: userMessage,
  });

  // Stream AI response
  const { textStream } = await streamText({
    model,
    messages,
  });

  // Stream and accumulate the response
  let fullResponse = '';
  process.stdout.write('\nAssistant: ');
  for await (const chunk of textStream) {
    process.stdout.write(chunk);
    fullResponse += chunk;
  }
  process.stdout.write('\n');

  // Add assistant response to history
  messages.push({
    role: "assistant",
    content: fullResponse,
  });
};

// Main chatbot loop
(async () => {
  console.log('Chatbot started! Type your message and press Enter.');
  console.log('Type "exit" to quit.\n');

  while (true) {
    const userInput = await getUserInput();
    
    // Exit condition
    if (userInput.toLowerCase() === 'exit') {
      console.log('\nGoodbye!');
      rl.close();
      break;
    }

    // Get and display AI response
    await getAIResponse(userInput);
  }
})();