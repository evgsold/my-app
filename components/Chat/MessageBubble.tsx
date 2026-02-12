'use client';

import React, { useState } from 'react';
import ReactMarkdown from 'react-markdown';
import { Message } from '@/store/useChatStore';
import { Bot, User, Download, Maximize2, RefreshCw } from 'lucide-react';
import clsx from 'clsx';

interface MessageBubbleProps {
  message: Message;
}

export const MessageBubble: React.FC<MessageBubbleProps> = ({ message }) => {
  const isUser = message.role === 'user';
  const [imageError, setImageError] = useState<Record<number, boolean>>({});
  const [isDownloading, setIsDownloading] = useState<Record<number, boolean>>({});

  const handleImageError = (index: number) => {
    setImageError((prev) => ({ ...prev, [index]: true }));
  };

  const downloadImage = async (url: string, index: number) => {
    try {
      setIsDownloading((prev) => ({ ...prev, [index]: true }));
      const response = await fetch(url);
      const blob = await response.blob();
      const blobUrl = window.URL.createObjectURL(blob);
      
      const link = document.createElement('a');
      link.href = blobUrl;
      link.download = `nano-banana-pro-${Date.now()}.png`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(blobUrl);
    } catch (error) {
      console.error('Download failed:', error);
      alert('Failed to download image. Try opening it in a new tab.');
    } finally {
      setIsDownloading((prev) => ({ ...prev, [index]: false }));
    }
  };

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
                      {!imageError[idx] ? (
                        <>
                          <img 
                            src={url} 
                            alt={`Generated content ${idx + 1}`}
                            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                            onError={() => handleImageError(idx)}
                            loading="lazy"
                          />
                          <div className="absolute inset-0 bg-black/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center gap-3">
                            <button 
                              onClick={() => window.open(url, '_blank')}
                              className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-sm transition-colors"
                              title="View Full Size"
                            >
                              <Maximize2 className="w-5 h-5" />
                            </button>
                            <button 
                              onClick={() => downloadImage(url, idx)}
                              disabled={isDownloading[idx]}
                              className="p-2 bg-white/10 hover:bg-white/20 text-white rounded-full backdrop-blur-sm transition-colors disabled:opacity-50"
                              title="Download"
                            >
                              {isDownloading[idx] ? (
                                <RefreshCw className="w-5 h-5 animate-spin" />
                              ) : (
                                <Download className="w-5 h-5" />
                              )}
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-gray-500 p-4 text-center">
                          <span className="text-red-400 mb-2">Failed to load image</span>
                          <button 
                            onClick={() => window.open(url, '_blank')}
                            className="text-xs text-blue-400 hover:underline"
                          >
                            Try opening directly
                          </button>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              ) : (
                 <div className="aspect-square bg-gray-800 rounded-lg flex items-center justify-center border border-gray-700 animate-pulse">
                    <span className="text-gray-500 text-sm">Generating Image...</span>
                 </div>
              )}
            </div>
          )}
          
          {/* User Attachments Display */}
          {message.attachments && message.attachments.length > 0 && (
            <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 mt-4">
              {message.attachments.map((att, i) => (
                <div key={i} className="relative aspect-square rounded-lg overflow-hidden border border-gray-700">
                  <img src={att} alt="attachment" className="w-full h-full object-cover" />
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
