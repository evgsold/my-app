'use client';

import React from 'react';
import ReactMarkdown from 'react-markdown';
import { Message } from '@/store/useChatStore';
import { Bot, User } from 'lucide-react';
import clsx from 'clsx';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';

  return (
    <div
      className={clsx(
        'flex w-full gap-4 p-6 border-b border-gray-800/50',
        isUser ? 'bg-transparent' : 'bg-gray-900/30'
      )}
    >
      <div className="flex-shrink-0">
        <div
          className={clsx(
            'w-8 h-8 rounded-full flex items-center justify-center',
            isUser ? 'bg-gray-700' : 'bg-yellow-400/20 text-yellow-400'
          )}
        >
          {isUser ? <User className="w-5 h-5" /> : <Bot className="w-5 h-5" />}
        </div>
      </div>

      <div className="flex-1 space-y-4 overflow-hidden">
        <div className="prose prose-invert max-w-none">
          {message.type === 'text' ? (
            <ReactMarkdown>{message.content}</ReactMarkdown>
          ) : (
            <div className="space-y-2">
              <p>{message.content}</p>
              {message.imageUrls && message.imageUrls.length > 0 ? (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 mt-4">
                  {message.imageUrls.map((url, idx) => (
                    <div key={idx} className="relative aspect-square bg-gray-800 rounded-lg overflow-hidden border border-gray-700 group">
                      <img 
                        src={url} 
                        alt="Generated content" 
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-2">
                        <a 
                          href={url} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="px-4 py-2 bg-white text-black rounded-full text-sm font-medium hover:bg-gray-200"
                        >
                          Download
                        </a>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                 <div className="aspect-square bg-gray-800 rounded-lg flex items-center justify-center border border-gray-700">
                    <span className="text-gray-500 text-sm">Generating Image...</span>
                 </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
