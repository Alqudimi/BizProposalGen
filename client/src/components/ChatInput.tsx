import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, Smile, Paperclip } from 'lucide-react';

interface User {
  id: number;
  username: string;
  displayName: string;
  avatarColor: string;
  isOnline: boolean;
}

interface ChatInputProps {
  onSendMessage: (content: string) => void;
  disabled?: boolean;
  currentUser: User;
}

function ChatInput({ onSendMessage, disabled = false, currentUser }: ChatInputProps) {
  const [message, setMessage] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const typingTimeoutRef = useRef<NodeJS.Timeout | null>(null);

  // Auto-resize textarea
  const adjustTextareaHeight = () => {
    const textarea = textareaRef.current;
    if (textarea) {
      textarea.style.height = 'auto';
      textarea.style.height = `${Math.min(textarea.scrollHeight, 120)}px`;
    }
  };

  useEffect(() => {
    adjustTextareaHeight();
  }, [message]);

  // Handle typing indicator
  useEffect(() => {
    if (message.trim() && !isTyping) {
      setIsTyping(true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
    }, 1000);

    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, [message, isTyping]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    
    const trimmedMessage = message.trim();
    if (!trimmedMessage || disabled) return;

    onSendMessage(trimmedMessage);
    setMessage('');
    setIsTyping(false);
    
    // Focus back to textarea
    setTimeout(() => {
      textareaRef.current?.focus();
    }, 0);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSubmit(e);
    }
  };

  const emojis = ['😀', '😂', '❤️', '👍', '👋', '🔥', '✨', '🎉'];

  const insertEmoji = (emoji: string) => {
    setMessage(prev => prev + emoji);
    textareaRef.current?.focus();
  };

  return (
    <div className="border-t border-[var(--border-color)] bg-[var(--bg-glass)] backdrop-blur-lg p-4">
      {/* Emoji Bar */}
      <div className="flex items-center space-x-2 rtl:space-x-reverse mb-3 overflow-x-auto">
        <Smile className="w-5 h-5 text-[var(--text-muted)] flex-shrink-0" />
        {emojis.map((emoji) => (
          <button
            key={emoji}
            onClick={() => insertEmoji(emoji)}
            className="text-lg hover:scale-125 transition-transform duration-200 flex-shrink-0"
            disabled={disabled}
            data-testid={`emoji-${emoji}`}
          >
            {emoji}
          </button>
        ))}
      </div>

      {/* Input Form */}
      <form onSubmit={handleSubmit} className="flex items-end space-x-3 rtl:space-x-reverse">
        {/* Message Input */}
        <div className="flex-1 relative">
          <textarea
            ref={textareaRef}
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            onKeyDown={handleKeyDown}
            placeholder={disabled ? 'غير متصل...' : 'اكتب رسالتك هنا...'}
            disabled={disabled}
            className="w-full min-h-[48px] max-h-[120px] px-4 py-3 bg-[var(--bg-secondary)] border border-[var(--border-color)] rounded-2xl text-[var(--text-primary)] placeholder-[var(--text-muted)] focus:outline-none focus:ring-2 focus:ring-[var(--primary-color)] focus:border-transparent transition-all duration-300 resize-none scrollbar-thin scrollbar-track-[var(--bg-secondary)] scrollbar-thumb-[var(--primary-color)]"
            style={{ direction: 'rtl' }}
            data-testid="input-message"
          />
          
          {/* Character count */}
          {message.length > 0 && (
            <div className="absolute bottom-1 left-2 text-xs text-[var(--text-muted)]">
              {message.length}/1000
            </div>
          )}
        </div>

        {/* Additional Actions */}
        <div className="flex items-center space-x-2 rtl:space-x-reverse">
          {/* Voice Message (placeholder) */}
          <button
            type="button"
            className="p-3 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] hover:bg-[var(--bg-tertiary)] transition-colors"
            disabled={disabled}
            title="رسالة صوتية (قريباً)"
            data-testid="button-voice"
          >
            <Mic className="w-5 h-5 text-[var(--text-muted)]" />
          </button>

          {/* Attachment (placeholder) */}
          <button
            type="button"
            className="p-3 rounded-full bg-[var(--bg-secondary)] border border-[var(--border-color)] hover:bg-[var(--bg-tertiary)] transition-colors"
            disabled={disabled}
            title="إرفاق ملف (قريباً)"
            data-testid="button-attachment"
          >
            <Paperclip className="w-5 h-5 text-[var(--text-muted)]" />
          </button>

          {/* Send Button */}
          <button
            type="submit"
            disabled={disabled || !message.trim()}
            className="p-3 rounded-full bg-gradient-to-r from-[var(--primary-color)] to-[var(--secondary-color)] text-white transition-all duration-300 hover:shadow-[var(--glow-primary)] hover:scale-110 disabled:opacity-50 disabled:cursor-not-allowed disabled:transform-none"
            data-testid="button-send"
          >
            <Send className="w-5 h-5" />
          </button>
        </div>
      </form>

      {/* Typing Indicator */}
      {isTyping && (
        <div className="mt-2 text-xs text-[var(--text-muted)] animate-pulse">
          {currentUser.displayName} يكتب...
        </div>
      )}

      {/* Connection Status */}
      {disabled && (
        <div className="mt-2 text-xs text-red-400 animate-pulse">
          ⚠️ غير متصل - جاري المحاولة...
        </div>
      )}
    </div>
  );
}

export default ChatInput;