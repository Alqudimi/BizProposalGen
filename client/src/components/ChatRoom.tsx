import React, { useState, useEffect, useRef } from 'react';
import { 
  MessageCircle, 
  Users, 
  Settings, 
  LogOut, 
  Send, 
  Volume2, 
  VolumeX,
  Wifi,
  WifiOff
} from 'lucide-react';
import ChatMessage from './ChatMessage';
import ChatInput from './ChatInput';
import UsersList from './UsersList';
import StatusBar from './StatusBar';

interface User {
  id: number;
  username: string;
  displayName: string;
  avatarColor: string;
  isOnline: boolean;
}

interface Message {
  id: number;
  username: string;
  content: string;
  timestamp: Date;
  avatarColor: string;
}

interface ChatRoomProps {
  currentUser: User;
  onLogout: () => void;
}

function ChatRoom({ currentUser, onLogout }: ChatRoomProps) {
  const [messages, setMessages] = useState<Message[]>([]);
  const [users, setUsers] = useState<User[]>([]);
  const [isConnected, setIsConnected] = useState(true);
  const [isSoundEnabled, setIsSoundEnabled] = useState(true);
  const [showUsersList, setShowUsersList] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const audioRef = useRef<HTMLAudioElement>(null);

  // Sound effects
  const playSound = (type: 'message' | 'join' | 'leave') => {
    if (!isSoundEnabled) return;
    
    // Create simple sound using Web Audio API
    const audioContext = new (window.AudioContext || (window as any).webkitAudioContext)();
    const oscillator = audioContext.createOscillator();
    const gainNode = audioContext.createGain();
    
    oscillator.connect(gainNode);
    gainNode.connect(audioContext.destination);
    
    // Different frequencies for different sounds
    const frequencies = {
      message: 800,
      join: 600,
      leave: 400
    };
    
    oscillator.frequency.setValueAtTime(frequencies[type], audioContext.currentTime);
    oscillator.type = 'sine';
    
    gainNode.gain.setValueAtTime(0, audioContext.currentTime);
    gainNode.gain.linearRampToValueAtTime(0.1, audioContext.currentTime + 0.01);
    gainNode.gain.exponentialRampToValueAtTime(0.01, audioContext.currentTime + 0.3);
    
    oscillator.start(audioContext.currentTime);
    oscillator.stop(audioContext.currentTime + 0.3);
  };

  // Fetch messages
  const fetchMessages = async () => {
    try {
      const response = await fetch('/api/messages');
      if (response.ok) {
        const data = await response.json();
        setMessages(data.map((msg: any) => ({
          ...msg,
          timestamp: new Date(msg.timestamp)
        })));
        setIsConnected(true);
      }
    } catch (error) {
      console.error('خطأ في جلب الرسائل:', error);
      setIsConnected(false);
    }
  };

  // Fetch users
  const fetchUsers = async () => {
    try {
      const response = await fetch('/api/users');
      if (response.ok) {
        const data = await response.json();
        setUsers(data);
        setIsConnected(true);
      }
    } catch (error) {
      console.error('خطأ في جلب المستخدمين:', error);
      setIsConnected(false);
    }
  };

  // Send message
  const handleSendMessage = async (content: string) => {
    try {
      const response = await fetch('/api/messages', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          username: currentUser.username,
          content,
          avatarColor: currentUser.avatarColor,
        }),
      });

      if (response.ok) {
        const newMessage = await response.json();
        setMessages(prev => [...prev, {
          ...newMessage,
          timestamp: new Date(newMessage.timestamp)
        }]);
        playSound('message');
        setIsConnected(true);
      }
    } catch (error) {
      console.error('خطأ في إرسال الرسالة:', error);
      setIsConnected(false);
    }
  };

  // Auto-scroll to bottom
  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  // Initial load and polling
  useEffect(() => {
    const loadData = async () => {
      await Promise.all([fetchMessages(), fetchUsers()]);
      setIsLoading(false);
    };

    loadData();

    // Poll for new messages every 2 seconds
    const interval = setInterval(() => {
      fetchMessages();
      fetchUsers();
    }, 2000);

    return () => clearInterval(interval);
  }, []);

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[var(--primary-color)] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-[var(--text-secondary)]">جاري تحميل الدردشة...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen flex flex-col bg-gradient-to-br from-[var(--bg-primary)] via-[var(--bg-secondary)] to-[var(--bg-tertiary)]">
      {/* Header */}
      <header className="bg-[var(--bg-glass)] backdrop-blur-lg border-b border-[var(--border-color)] p-4 shadow-[var(--shadow-medium)]">
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 rtl:space-x-reverse">
            <div className="flex items-center space-x-2 rtl:space-x-reverse">
              <MessageCircle className="w-8 h-8 text-[var(--primary-color)]" />
              <h1 className="text-xl font-bold text-[var(--text-primary)]">
                الدردشة العربية
              </h1>
            </div>
            
            <StatusBar 
              isConnected={isConnected}
              onlineUsers={users.filter(u => u.isOnline).length}
            />
          </div>

          <div className="flex items-center space-x-2 rtl:space-x-reverse">
            {/* Sound Toggle */}
            <button
              onClick={() => setIsSoundEnabled(!isSoundEnabled)}
              className="p-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] hover:bg-[var(--bg-tertiary)] transition-colors"
              title={isSoundEnabled ? 'إيقاف الصوت' : 'تشغيل الصوت'}
              data-testid="button-sound-toggle"
            >
              {isSoundEnabled ? (
                <Volume2 className="w-5 h-5 text-[var(--text-primary)]" />
              ) : (
                <VolumeX className="w-5 h-5 text-[var(--text-muted)]" />
              )}
            </button>

            {/* Users List Toggle */}
            <button
              onClick={() => setShowUsersList(!showUsersList)}
              className="p-2 rounded-lg bg-[var(--bg-secondary)] border border-[var(--border-color)] hover:bg-[var(--bg-tertiary)] transition-colors"
              title="قائمة المستخدمين"
              data-testid="button-users-toggle"
            >
              <Users className="w-5 h-5 text-[var(--text-primary)]" />
            </button>

            {/* Logout */}
            <button
              onClick={onLogout}
              className="p-2 rounded-lg bg-red-500/20 border border-red-500/50 hover:bg-red-500/30 transition-colors"
              title="تسجيل الخروج"
              data-testid="button-logout"
            >
              <LogOut className="w-5 h-5 text-red-300" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <div className="flex-1 flex overflow-hidden">
        {/* Chat Area */}
        <div className="flex-1 flex flex-col">
          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 scrollbar-thin scrollbar-track-[var(--bg-secondary)] scrollbar-thumb-[var(--primary-color)]">
            {messages.length === 0 ? (
              <div className="text-center py-12">
                <MessageCircle className="w-16 h-16 text-[var(--text-muted)] mx-auto mb-4" />
                <p className="text-[var(--text-muted)] text-lg">
                  لا توجد رسائل حتى الآن
                </p>
                <p className="text-[var(--text-muted)] text-sm mt-2">
                  كن أول من يبدأ المحادثة!
                </p>
              </div>
            ) : (
              messages.map((message) => (
                <ChatMessage 
                  key={message.id} 
                  message={message}
                  isOwnMessage={message.username === currentUser.username}
                />
              ))
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Chat Input */}
          <ChatInput 
            onSendMessage={handleSendMessage}
            disabled={!isConnected}
            currentUser={currentUser}
          />
        </div>

        {/* Users Sidebar */}
        {showUsersList && (
          <div className="w-80 border-l border-[var(--border-color)] bg-[var(--bg-glass)] backdrop-blur-lg">
            <UsersList users={users} currentUser={currentUser} />
          </div>
        )}
      </div>

      {/* Background Effects */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden">
        <div className="absolute top-1/4 left-1/4 w-64 h-64 bg-[var(--primary-color)] rounded-full blur-3xl opacity-5 animate-pulse"></div>
        <div className="absolute bottom-1/4 right-1/4 w-64 h-64 bg-[var(--secondary-color)] rounded-full blur-3xl opacity-5 animate-pulse delay-1000"></div>
        <div className="absolute top-3/4 left-1/2 w-32 h-32 bg-[var(--accent-color)] rounded-full blur-2xl opacity-10 animate-bounce"></div>
      </div>
    </div>
  );
}

export default ChatRoom;