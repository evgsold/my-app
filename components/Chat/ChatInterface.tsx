'use client';

import React, { useState, useRef, useEffect } from 'react';
import { useChatStore, Message } from '@/store/useChatStore';
import { MessageBubble } from './MessageBubble';
import { Send, Loader2, Paperclip, X } from 'lucide-react';

export const ChatInterface = () => {
  const { messages, addMessage, isLoading, setLoading, settings } = useChatStore();
  const [input, setInput] = useState('');
  const [attachments, setAttachments] = useState<string[]>([]);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach((file) => {
        const reader = new FileReader();
        reader.onloadend = () => {
          if (typeof reader.result === 'string') {
            setAttachments((prev) => [...prev, reader.result as string]);
          }
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeAttachment = (index: number) => {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if ((!input.trim() && attachments.length === 0) || isLoading) return;

    const userMessage: Message = {
      id: Date.now().toString(),
      role: 'user',
      content: input,
      type: 'text',
      attachments: attachments.length > 0 ? attachments : undefined,
      timestamp: Date.now(),
    };

    addMessage(userMessage);
    setInput('');
    setAttachments([]);
    setLoading(true);

    try {
      const response = await fetch('/api/chat', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          message: userMessage.content,
          history: messages,
          settings: settings,
          attachments: userMessage.attachments,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        throw new Error(errorData.error || 'Failed to fetch response');
      }

      const data = await response.json();
      
      const botMessage: Message = {
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: data.content,
        type: data.type,
        imageUrls: data.imageUrls,
        timestamp: Date.now(),
      };

      addMessage(botMessage);
    } catch (error: any) {
      console.error(error);
      addMessage({
        id: (Date.now() + 1).toString(),
        role: 'model',
        content: `Error: ${error.message || 'Something went wrong. Please check your API key.'}`,
        type: 'text',
        timestamp: Date.now(),
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex flex-col h-full bg-black text-white">
      {/* Messages Area */}
      <div className="flex-1 overflow-y-auto custom-scrollbar p-4">
        {messages.length === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-gray-500 space-y-4">
            <div className="w-16 h-16 bg-gray-800 rounded-2xl flex items-center justify-center">
               <span className="text-2xl">🍌</span>
            </div>
            <p className="text-lg font-medium">Nano Banana Pro Chat</p>
            <p className="text-sm">Start by typing a message or describing an image...</p>
          </div>
        ) : (
          <div className="flex flex-col">
            {messages.map((msg) => (
              <MessageBubble key={msg.id} message={msg} />
            ))}
            {isLoading && (
              <div className="p-6 flex items-center gap-3 text-gray-500">
                <Loader2 className="w-5 h-5 animate-spin" />
                <span>Nano Banana is thinking...</span>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>
        )}
      </div>

      {/* Input Area */}
      <div className="p-4 border-t border-gray-800 bg-black">
        {/* Attachments Preview */}
        {attachments.length > 0 && (
          <div className="flex gap-2 mb-2 overflow-x-auto pb-2">
            {attachments.map((att, i) => (
              <div key={i} className="relative w-16 h-16 flex-shrink-0">
                <img src={att} alt="attachment" className="w-full h-full object-cover rounded-lg border border-gray-700" />
                <button
                  onClick={() => removeAttachment(i)}
                  className="absolute -top-1 -right-1 bg-red-500 text-white rounded-full p-0.5"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        )}

        <form onSubmit={handleSubmit} className="relative max-w-4xl mx-auto">
          <input
            type="file"
            ref={fileInputRef}
            onChange={handleFileSelect}
            className="hidden"
            accept="image/*"
            multiple
          />
          
          <button
            type="button"
            onClick={() => fileInputRef.current?.click()}
            className="absolute left-3 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-yellow-400 transition-colors"
          >
            <Paperclip className="w-5 h-5" />
          </button>

          <input
            type="text"
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Message Nano Banana Pro..."
            className="w-full bg-gray-900 border border-gray-700 rounded-xl pl-12 pr-12 py-4 focus:outline-none focus:ring-2 focus:ring-yellow-400 text-white placeholder-gray-500"
            disabled={isLoading}
          />
          <button
            type="submit"
            disabled={(!input.trim() && attachments.length === 0) || isLoading}
            className="absolute right-3 top-1/2 -translate-y-1/2 p-2 text-gray-400 hover:text-yellow-400 disabled:opacity-50 disabled:hover:text-gray-400 transition-colors"
          >
            <Send className="w-5 h-5" />
          </button>
        </form>
        <div className="text-center mt-2">
          <p className="text-xs text-gray-600">
            Nano Banana Pro can make mistakes. Check important info.
          </p>
        </div>
      </div>
    </div>
  );
};
