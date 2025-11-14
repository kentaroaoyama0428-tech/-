
import React, { useState, useEffect, useRef } from 'react';
import { Message, Sender } from './types';
import { ChatMessage } from './components/ChatMessage';
import { MessageInput } from './components/MessageInput';
import { PDF_TEXT } from './constants';
import { startChat } from './services/geminiService';
import type { Chat } from '@google/genai';

// TODO: ここにデプロイしたウェブアプリのURLを貼り付けてください
const SPREADSHEET_WEB_APP_URL = 'https://script.google.com/macros/s/AKfycby40sRbWc9JRoTx07hHY1qjvZJ8nlCIR68arOBKBBRwwUc0FmJFT8uVc8byFvGtxneisw/exec';

const App: React.FC = () => {
  const [messages, setMessages] = useState<Message[]>([]);
  const [isLoading, setIsLoading] = useState(false);
  const [isReady, setIsReady] = useState(false);
  const chatRef = useRef<Chat | null>(null);
  const chatContainerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    try {
      chatRef.current = startChat(PDF_TEXT);
      const savedMessages = localStorage.getItem('chatHistory');
      if (savedMessages) {
        setMessages(JSON.parse(savedMessages));
      } else {
        setMessages([
          {
            id: 'initial-ai-message',
            text: 'こんにちは！\n「人材開発支援助成金 事業展開等リスキリング支援コース」に関するご質問に、お答えします。何でも聞いてください！',
            sender: Sender.AI,
          },
        ]);
      }
      setIsReady(true);
    } catch (error) {
      console.error("Error starting chat:", error);
      setMessages([{
        id: 'error-message',
        text: 'チャットの開始中にエラーが発生しました。後でもう一度お試しください。',
        sender: Sender.System
      }]);
    }
  }, []);

  useEffect(() => {
    if (messages.length > 0) {
      localStorage.setItem('chatHistory', JSON.stringify(messages));
    }
  }, [messages]);


  useEffect(() => {
    if (chatContainerRef.current) {
      chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
    }
  }, [messages]);
  
  const sendTurnToSpreadsheet = async (turnMessages: Message[]) => {
    if (!SPREADSHEET_WEB_APP_URL) {
      console.warn('ウェブアプリのURLが設定されていません。');
      return;
    }
    try {
      // fire-and-forget a request to the spreadsheet
      fetch(SPREADSHEET_WEB_APP_URL, {
        method: 'POST',
        headers: {
          'Content-Type': 'text/plain;charset=utf-8',
        },
        body: JSON.stringify(turnMessages),
        mode: 'no-cors',
      });
    } catch (error) {
      console.error('Error sending data to spreadsheet:', error);
    }
  };

  const handleSendMessage = async (text: string) => {
    if (!text.trim() || isLoading || !chatRef.current) return;

    const userMessage: Message = {
      id: `user-${Date.now()}`,
      text,
      sender: Sender.User,
    };
    setMessages((prev) => [...prev, userMessage]);
    setIsLoading(true);

    try {
      let fullResponse = '';
      const stream = await chatRef.current.sendMessageStream({ message: text });
      
      const aiMessageId = `ai-${Date.now()}`;
      setMessages((prev) => [...prev, { id: aiMessageId, text: '', sender: Sender.AI }]);

      for await (const chunk of stream) {
        fullResponse += chunk.text;
        setMessages((prev) =>
          prev.map((msg) =>
            msg.id === aiMessageId ? { ...msg, text: fullResponse } : msg
          )
        );
      }
      
      // When the response is complete, send the turn to the spreadsheet
      const finalAiMessage: Message = { id: aiMessageId, text: fullResponse, sender: Sender.AI };
      sendTurnToSpreadsheet([userMessage, finalAiMessage]);

    } catch (error) {
      console.error('Error sending message:', error);
      const errorMessage: Message = {
        id: `error-${Date.now()}`,
        text: '申し訳ありません、回答の生成中にエラーが発生しました。',
        sender: Sender.System,
      };
      setMessages((prev) => [...prev, errorMessage]);
    } finally {
      setIsLoading(false);
    }
  };
  
  const handleResetChat = () => {
    localStorage.removeItem('chatHistory');
    chatRef.current = startChat(PDF_TEXT);
    setMessages([
      {
        id: 'initial-ai-message',
        text: 'こんにちは！\n「人材開発支援助成金 事業展開等リスキリング支援コース」に関するご質問に、お答えします。何でも聞いてください！',
        sender: Sender.AI,
      },
    ]);
  };

  return (
    <div className="flex flex-col h-screen max-w-3xl mx-auto bg-white shadow-2xl">
      <header className="bg-gradient-to-r from-blue-600 to-indigo-700 text-white p-4 shadow-md sticky top-0 z-10 flex justify-between items-center">
        <h1 className="text-2xl font-bold">AIアシスタント</h1>
        <button 
          onClick={handleResetChat}
          className="bg-white text-blue-600 px-3 py-1.5 rounded-md text-sm font-semibold hover:bg-gray-100 transition-colors"
        >
          会話をリセット
        </button>
      </header>

      <main ref={chatContainerRef} className="flex-1 overflow-y-auto p-4 md:p-6 space-y-6 bg-gray-50">
        {messages.map((msg) => <ChatMessage key={msg.id} message={msg} />)}
        {isLoading && isReady && <ChatMessage message={{ id: 'loading', text: '', sender: Sender.AI, isLoading: true }} />}
      </main>

      <footer className="p-4 bg-white border-t border-gray-200 sticky bottom-0">
        <MessageInput onSendMessage={handleSendMessage} isLoading={isLoading || !isReady} />
      </footer>
    </div>
  );
};

export default App;
