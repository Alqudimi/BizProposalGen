import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ar } from 'date-fns/locale';

interface Message {
  id: number;
  username: string;
  content: string;
  timestamp: Date;
  avatarColor: string;
}

interface ChatMessageProps {
  message: Message;
  isOwnMessage: boolean;
}

function ChatMessage({ message, isOwnMessage }: ChatMessageProps) {
  const formatTime = (timestamp: Date) => {
    try {
      return formatDistanceToNow(timestamp, { 
        addSuffix: true, 
        locale: ar 
      });
    } catch (error) {
      return new Date(timestamp).toLocaleTimeString('ar-SA', {
        hour: '2-digit',
        minute: '2-digit'
      });
    }
  };

  return (
    <div
      className={`flex ${isOwnMessage ? 'justify-end' : 'justify-start'} mb-4 animate-fadeIn`}
      data-testid={`message-${message.id}`}
    >
      <div
        className={`flex max-w-xs lg:max-w-md ${
          isOwnMessage ? 'flex-row-reverse' : 'flex-row'
        } items-end space-x-2 rtl:space-x-reverse`}
      >
        {/* Avatar */}
        <div
          className={`w-8 h-8 rounded-full flex items-center justify-center text-white text-sm font-bold shadow-lg transform transition-transform hover:scale-110 ${
            isOwnMessage ? 'ml-2' : 'mr-2'
          }`}
          style={{ backgroundColor: message.avatarColor }}
          data-testid={`avatar-${message.username}`}
        >
          {message.username.charAt(0).toUpperCase()}
        </div>

        {/* Message Bubble */}
        <div
          className={`relative px-4 py-3 rounded-2xl shadow-lg backdrop-blur-sm transition-all duration-300 hover:shadow-xl ${
            isOwnMessage
              ? 'bg-gradient-to-br from-[var(--primary-color)] to-[var(--primary-dark)] text-white rounded-br-md'
              : 'bg-[var(--bg-glass)] border border-[var(--border-color)] text-[var(--text-primary)] rounded-bl-md'
          }`}
          data-testid={`bubble-${message.id}`}
        >
          {/* Username (for other users) */}
          {!isOwnMessage && (
            <div className="text-xs font-semibold mb-1 opacity-70">
              {message.username}
            </div>
          )}

          {/* Message Content */}
          <div className="text-sm leading-relaxed whitespace-pre-wrap break-words">
            {message.content}
          </div>

          {/* Timestamp */}
          <div
            className={`text-xs mt-2 opacity-60 ${
              isOwnMessage ? 'text-white' : 'text-[var(--text-muted)]'
            }`}
          >
            {formatTime(message.timestamp)}
          </div>

          {/* Message Tail */}
          <div
            className={`absolute bottom-0 w-3 h-3 transform rotate-45 ${
              isOwnMessage
                ? 'right-0 -mr-1 bg-[var(--primary-color)]'
                : 'left-0 -ml-1 bg-[var(--bg-glass)] border-l border-b border-[var(--border-color)]'
            }`}
          />
        </div>
      </div>
    </div>
  );
}

export default ChatMessage;