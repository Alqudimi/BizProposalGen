import { useState, useCallback, useEffect, useRef } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import type { Message, User, ChatState, InsertMessage, InsertUser } from '@shared/schema';
import { apiRequest } from '@/lib/queryClient';
import { useSound } from './useSound';

export const useChat = () => {
  const queryClient = useQueryClient();
  const { playSound } = useSound();
  const [chatState, setChatState] = useState<ChatState>({
    currentRoom: null,
    currentUser: null,
    isConnected: true,
    typingUsers: [],
    soundEnabled: true,
    notificationsEnabled: true,
  });

  const typingTimeoutRef = useRef<ReturnType<typeof setTimeout>>();
  const lastMessageCountRef = useRef(0);

  // جلب الرسائل
  const {
    data: messages = [],
    isLoading: messagesLoading,
    error: messagesError
  } = useQuery({
    queryKey: ['/api/messages'],
    refetchInterval: 2000, // تحديث كل ثانيتين
  });

  // جلب المستخدمين
  const {
    data: users = [],
    isLoading: usersLoading
  } = useQuery({
    queryKey: ['/api/users'],
    refetchInterval: 5000, // تحديث كل 5 ثوانٍ
  });

  // جلب الغرف
  const {
    data: rooms = [],
    isLoading: roomsLoading
  } = useQuery({
    queryKey: ['/api/rooms']
  });

  // إرسال رسالة
  const sendMessageMutation = useMutation({
    mutationFn: async (messageData: InsertMessage) => {
      return apiRequest('/api/messages', {
        method: 'POST',
        body: messageData
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/messages'] });
      playSound('message');
    },
    onError: () => {
      playSound('error');
    }
  });

  // إنشاء مستخدم جديد
  const createUserMutation = useMutation({
    mutationFn: async (userData: InsertUser) => {
      return apiRequest('/api/users', {
        method: 'POST',
        body: userData
      });
    },
    onSuccess: (user: User) => {
      setChatState(prev => ({ ...prev, currentUser: user }));
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
      playSound('success');
    },
    onError: () => {
      playSound('error');
    }
  });

  // تحديث حالة الكتابة
  const updateTypingMutation = useMutation({
    mutationFn: async ({ username, roomId, isTyping }: { username: string; roomId: number; isTyping: boolean }) => {
      return apiRequest('/api/typing', {
        method: 'POST',
        body: { username, roomId, isTyping }
      });
    }
  });

  // تحديث حالة المستخدم (متصل/غير متصل)
  const updateUserStatusMutation = useMutation({
    mutationFn: async ({ username, isOnline }: { username: string; isOnline: boolean }) => {
      return apiRequest(`/api/users/${username}/status`, {
        method: 'PATCH',
        body: { isOnline }
      });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/users'] });
    }
  });

  // إرسال رسالة
  const sendMessage = useCallback((content: string) => {
    if (!chatState.currentUser || !content.trim()) return;

    const messageData: InsertMessage = {
      username: chatState.currentUser.username,
      content: content.trim(),
      messageType: 'text',
      avatarColor: chatState.currentUser.avatarColor,
      isTyping: false
    };

    sendMessageMutation.mutate(messageData);
  }, [chatState.currentUser, sendMessageMutation]);

  // إنشاء مستخدم جديد
  const createUser = useCallback((username: string, displayName?: string, avatarColor?: string) => {
    const userData: InsertUser = {
      username: username.trim(),
      displayName: displayName?.trim() || username.trim(),
      avatarColor: avatarColor || `#${Math.floor(Math.random()*16777215).toString(16)}`,
      isOnline: true
    };

    createUserMutation.mutate(userData);
  }, [createUserMutation]);

  // بدء الكتابة
  const startTyping = useCallback(() => {
    if (!chatState.currentUser || !chatState.currentRoom) return;

    updateTypingMutation.mutate({
      username: chatState.currentUser.username,
      roomId: chatState.currentRoom.id,
      isTyping: true
    });

    // إيقاف الكتابة بعد 3 ثوانٍ من عدم النشاط
    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      stopTyping();
    }, 3000);

    playSound('typing');
  }, [chatState.currentUser, chatState.currentRoom, updateTypingMutation, playSound]);

  // إيقاف الكتابة
  const stopTyping = useCallback(() => {
    if (!chatState.currentUser || !chatState.currentRoom) return;

    updateTypingMutation.mutate({
      username: chatState.currentUser.username,
      roomId: chatState.currentRoom.id,
      isTyping: false
    });

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }
  }, [chatState.currentUser, chatState.currentRoom, updateTypingMutation]);

  // تحديث حالة الاتصال
  const updateConnectionStatus = useCallback((isOnline: boolean) => {
    if (!chatState.currentUser) return;

    updateUserStatusMutation.mutate({
      username: chatState.currentUser.username,
      isOnline
    });

    setChatState(prev => ({ ...prev, isConnected: isOnline }));
    
    if (isOnline) {
      playSound('join');
    } else {
      playSound('leave');
    }
  }, [chatState.currentUser, updateUserStatusMutation, playSound]);

  // تبديل الصوت
  const toggleSound = useCallback(() => {
    setChatState(prev => ({ ...prev, soundEnabled: !prev.soundEnabled }));
  }, []);

  // تبديل الإشعارات
  const toggleNotifications = useCallback(() => {
    setChatState(prev => ({ ...prev, notificationsEnabled: !prev.notificationsEnabled }));
  }, []);

  // تحديد الغرفة الحالية
  const setCurrentRoom = useCallback((roomId: number) => {
    const room = rooms.find(r => r.id === roomId);
    if (room) {
      setChatState(prev => ({ ...prev, currentRoom: room }));
    }
  }, [rooms]);

  // مراقبة الرسائل الجديدة للأصوات
  useEffect(() => {
    if (messages.length > lastMessageCountRef.current && lastMessageCountRef.current > 0) {
      const newMessages = messages.slice(lastMessageCountRef.current);
      newMessages.forEach(message => {
        if (message.username !== chatState.currentUser?.username) {
          if (chatState.soundEnabled) {
            playSound('notification');
          }
          
          // إشعار المتصفح
          if (chatState.notificationsEnabled && 'Notification' in window && Notification.permission === 'granted') {
            new Notification(`رسالة جديدة من ${message.username}`, {
              body: message.content,
              icon: '/favicon.ico',
              badge: '/favicon.ico'
            });
          }
        }
      });
    }
    lastMessageCountRef.current = messages.length;
  }, [messages, chatState.currentUser, chatState.soundEnabled, chatState.notificationsEnabled, playSound]);

  // طلب إذن الإشعارات عند التحميل
  useEffect(() => {
    if ('Notification' in window && Notification.permission === 'default') {
      Notification.requestPermission();
    }
  }, []);

  // تحديد الغرفة الافتراضية
  useEffect(() => {
    if (rooms.length > 0 && !chatState.currentRoom) {
      setCurrentRoom(rooms[0].id);
    }
  }, [rooms, chatState.currentRoom, setCurrentRoom]);

  // تنظيف المؤقتات عند إلغاء التحميل
  useEffect(() => {
    return () => {
      if (typingTimeoutRef.current) {
        clearTimeout(typingTimeoutRef.current);
      }
    };
  }, []);

  return {
    // البيانات
    messages,
    users,
    rooms,
    chatState,
    
    // حالات التحميل
    isLoading: messagesLoading || usersLoading || roomsLoading,
    
    // الأخطاء
    error: messagesError,
    
    // الإجراءات
    sendMessage,
    createUser,
    startTyping,
    stopTyping,
    updateConnectionStatus,
    toggleSound,
    toggleNotifications,
    setCurrentRoom,
    
    // حالات الطلبات
    isSending: sendMessageMutation.isPending,
    isCreatingUser: createUserMutation.isPending,
  };
};