
import { GoogleGenAI, Chat } from '@google/genai';

const API_KEY = process.env.API_KEY;

if (!API_KEY) {
  throw new Error("API_KEY environment variable not set");
}

const ai = new GoogleGenAI({ apiKey: API_KEY });

const model = 'gemini-2.5-flash';

export function startChat(context: string): Chat {
  const chat = ai.chats.create({
    model: model,
    config: {
      systemInstruction: `あなたは親切なAIアシスタントです。ユーザーから提供された以下の文書の内容にのみ基づいて、質問に回答してください。
文書に記載されていない情報については、その旨を伝えてください。回答はすべて日本語で行ってください。

---文書ここから---
${context}
---文書ここまで---
`
    },
  });
  return chat;
}
