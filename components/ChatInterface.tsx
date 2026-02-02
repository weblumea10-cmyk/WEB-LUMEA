
import React, { useState, useRef, useEffect } from 'react';
import { Send, Paperclip, Loader2, User, Bot, Terminal, Clock, CheckCircle2, Cpu } from 'lucide-react';
import { Message } from '../types';
import Button from './Button';

interface ChatInterfaceProps {
  messages: Message[];
  onSendMessage: (content: string) => void;
  isGenerating: boolean;
}

const ChatInterface: React.FC<ChatInterfaceProps> = ({ messages, onSendMessage, isGenerating }) => {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isGenerating]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (input.trim() && !isGenerating) {
      onSendMessage(input.trim());
      setInput('');
    }
  };

  // Find the last assistant message ID to show "live" indicator on it
  const lastMessage = messages[messages.length - 1];

  return (
    <div className="flex flex-col h-full bg-[#0a0a0a] overflow-hidden">
      <div ref={scrollRef} className="flex-1 overflow-y-auto p-4 space-y-6 scroll-smooth">
        {messages.map((msg, idx) => (
          <div 
            key={msg.id} 
            className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'} animate-message`}
            style={{ animationDelay: `${Math.min(idx * 50, 200)}ms` }}
          >
            <div className={`flex max-w-[90%] ${msg.role === 'user' ? 'flex-row-reverse' : 'flex-row'}`}>
              <div className={`mt-1 flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center ${msg.role === 'user' ? 'ml-3 bg-neutral-800' : 'mr-3 bg-blue-600 shadow-[0_0_10px_rgba(37,99,235,0.4)]'}`}>
                {msg.role === 'user' ? <User size={16} /> : <Bot size={16} className="text-white" />}
              </div>
              <div className="flex flex-col space-y-1">
                <div className={`flex items-center space-x-2 mb-1 ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                   <span className="text-[10px] font-bold text-neutral-500 uppercase tracking-tighter">
                     {msg.role === 'user' ? 'You' : 'Edis AI @EdesChat_bot'}
                   </span>
                   {isGenerating && idx === messages.length - 1 && msg.role === 'assistant' && (
                     <span className="flex items-center text-[10px] font-bold text-blue-400 animate-pulse">
                        <Loader2 size={10} className="mr-1 animate-spin" /> WRITING...
                     </span>
                   )}
                </div>
                <div className={`p-4 rounded-2xl text-sm leading-relaxed ${
                  msg.role === 'user' 
                    ? 'bg-neutral-800 text-white rounded-tr-none' 
                    : 'bg-neutral-900/50 text-neutral-300 border border-neutral-800 rounded-tl-none font-sans relative'
                }`}>
                  {msg.content.split('\n').map((line, i) => (
                    <p key={i} className={i > 0 ? 'mt-2' : ''}>
                      {line}
                    </p>
                  ))}
                  
                  {!isGenerating && msg.role === 'assistant' && msg.generationTime && (
                    <div className="mt-4 pt-3 border-t border-neutral-800/50 flex items-center justify-between text-[10px] text-neutral-500 font-mono">
                      <div className="flex items-center space-x-2">
                        <Clock size={10} />
                        <span>Generated in {msg.generationTime.toFixed(1)}s</span>
                      </div>
                      <div className="flex items-center space-x-1 text-green-500/70">
                        <CheckCircle2 size={10} />
                        <span>Ready</span>
                      </div>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
        {isGenerating && (!lastMessage || lastMessage.role === 'user') && (
          <div className="flex justify-start animate-message">
            <div className="flex items-start">
              <div className="mr-3 w-8 h-8 rounded-full bg-blue-600 flex items-center justify-center animate-pulse">
                <Bot size={16} className="text-white" />
              </div>
              <div className="flex flex-col space-y-2">
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-tighter animate-pulse">
                  Edis AI @EdesChat_bot is thinking...
                </span>
                <div className="bg-neutral-900/50 border border-blue-500/20 rounded-2xl p-4 rounded-tl-none max-w-sm">
                  <div className="flex items-center space-x-3 text-neutral-400">
                    <Loader2 size={14} className="animate-spin text-blue-400" />
                    <span className="text-xs font-mono">Architecting modules...</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>

      <div className="p-4 border-t border-neutral-800 bg-[#0d0d0d]">
        <form onSubmit={handleSubmit} className="relative group">
          <textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Talk to Edis AI..."
            rows={1}
            className="w-full bg-[#121212] text-white border border-neutral-800 rounded-xl py-4 pl-12 pr-14 focus:outline-none focus:border-blue-600/50 transition-all resize-none overflow-hidden min-h-[56px]"
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                handleSubmit(e);
              }
            }}
          />
          <button
            type="button"
            className="absolute left-4 top-1/2 -translate-y-1/2 text-neutral-500 hover:text-white transition-colors"
          >
            <Paperclip size={18} />
          </button>
          <button
            type="submit"
            disabled={!input.trim() || isGenerating}
            className={`absolute right-4 top-1/2 -translate-y-1/2 p-1.5 rounded-lg bg-blue-600 text-white hover:bg-blue-500 transition-all disabled:opacity-50 disabled:hover:bg-blue-600 ${!input.trim() ? '' : 'active:scale-90'}`}
          >
            <Send size={18} />
          </button>
        </form>
      </div>
    </div>
  );
};

export default ChatInterface;
