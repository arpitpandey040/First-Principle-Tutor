
import React, { useRef, useEffect } from 'react';
import { Message } from '../types';

interface ChatWindowProps {
  messages: Message[];
  isThinking: boolean;
}

export const ChatWindow: React.FC<ChatWindowProps> = ({ messages, isThinking }) => {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isThinking]);

  return (
    <div className="flex-1 overflow-y-auto px-4 py-8 md:px-12" ref={scrollRef}>
      <div className="max-w-3xl mx-auto space-y-12">
        {messages.map((msg) => (
          <div 
            key={msg.id} 
            className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
          >
            <div className={`
              max-w-[90%] md:max-w-[80%] rounded-2xl px-5 py-4 text-[15px] leading-relaxed
              ${msg.role === 'user' 
                ? 'bg-neutral-800 text-neutral-100 border border-neutral-700' 
                : 'text-neutral-300'
              }
            `}>
              {msg.role === 'assistant' && (
                <div className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-2">Tutor</div>
              )}
              <div className="whitespace-pre-wrap mono text-sm">
                {msg.content}
              </div>
            </div>
            <div className="text-[10px] text-neutral-600 mt-2 mx-2">
              {new Date(msg.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </div>
          </div>
        ))}
        
        {isThinking && (
          <div className="flex flex-col items-start">
            <div className="text-neutral-300">
              <div className="text-[10px] font-bold uppercase tracking-widest text-neutral-500 mb-2">Tutor</div>
              <div className="flex gap-1 items-center px-5 py-4 bg-neutral-900/50 rounded-2xl border border-neutral-800">
                <div className="w-1.5 h-1.5 bg-neutral-600 rounded-full animate-bounce [animation-delay:-0.3s]"></div>
                <div className="w-1.5 h-1.5 bg-neutral-600 rounded-full animate-bounce [animation-delay:-0.15s]"></div>
                <div className="w-1.5 h-1.5 bg-neutral-600 rounded-full animate-bounce"></div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
