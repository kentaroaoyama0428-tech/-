
import React from 'react';
import { Message, Sender } from '../types';
import { AiIcon } from './icons/AiIcon';
import { UserIcon } from './icons/UserIcon';
import { SystemIcon } from './icons/SystemIcon';

interface ChatMessageProps {
  message: Message;
}

const LoadingIndicator: React.FC = () => (
  <div className="flex items-center justify-center space-x-1 p-2">
    <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse [animation-delay:-0.3s]"></div>
    <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse [animation-delay:-0.15s]"></div>
    <div className="w-2 h-2 bg-gray-500 rounded-full animate-pulse"></div>
  </div>
);

export const ChatMessage: React.FC<ChatMessageProps> = ({ message }) => {
  const isUser = message.sender === Sender.User;
  const isSystem = message.sender === Sender.System;

  if (isSystem) {
    return (
      <div className="flex items-center justify-center text-sm text-red-600 bg-red-100 p-2 rounded-lg my-2 gap-2">
        <SystemIcon />
        <span>{message.text}</span>
      </div>
    );
  }

  const alignment = isUser ? 'justify-end' : 'justify-start';
  const bubbleColor = isUser
    ? 'bg-blue-600 text-white'
    : 'bg-white text-gray-800 border border-gray-200';
  const flexDirection = isUser ? 'flex-row-reverse' : 'flex-row';

  return (
    <div className={`flex items-end gap-2 md:gap-3 ${alignment}`}>
      <div className="flex-shrink-0">
        {isUser ? <UserIcon /> : <AiIcon />}
      </div>
      <div
        className={`max-w-xs md:max-w-md lg:max-w-xl px-4 py-3 rounded-2xl shadow-sm ${bubbleColor}`}
      >
        {message.isLoading ? <LoadingIndicator /> : <p className="whitespace-pre-wrap">{message.text}</p>}
      </div>
    </div>
  );
};
