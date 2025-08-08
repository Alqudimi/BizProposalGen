import type { Message, InsertMessage, User, InsertUser, ChatRoom, InsertChatRoom } from "@shared/schema";

export interface IStorage {
  // Messages
  getMessages(roomId?: number, limit?: number): Promise<Message[]>;
  createMessage(message: InsertMessage): Promise<Message>;
  deleteMessage(id: number): Promise<boolean>;
  getMessagesByUser(username: string): Promise<Message[]>;

  // Users
  getUsers(): Promise<User[]>;
  getUser(username: string): Promise<User | null>;
  createUser(user: InsertUser): Promise<User>;
  updateUser(username: string, updates: Partial<User>): Promise<User | null>;
  deleteUser(username: string): Promise<boolean>;
  setUserOnlineStatus(username: string, isOnline: boolean): Promise<void>;

  // Chat Rooms
  getChatRooms(): Promise<ChatRoom[]>;
  getChatRoom(id: number): Promise<ChatRoom | null>;
  createChatRoom(room: InsertChatRoom): Promise<ChatRoom>;
  updateChatRoom(id: number, updates: Partial<ChatRoom>): Promise<ChatRoom | null>;
  deleteChatRoom(id: number): Promise<boolean>;

  // Typing indicators
  setUserTyping(username: string, roomId: number, isTyping: boolean): Promise<void>;
  getTypingUsers(roomId: number): Promise<string[]>;
}

export class MemStorage implements IStorage {
  private messages: Message[] = [];
  private users: User[] = [];
  private chatRooms: ChatRoom[] = [];
  private typingUsers: Map<number, Set<string>> = new Map();
  private nextMessageId = 1;
  private nextUserId = 1;
  private nextRoomId = 1;

  constructor() {
    // Initialize default chat room
    this.chatRooms.push({
      id: this.nextRoomId++,
      name: "الدردشة العامة",
      description: "غرفة الدردشة الرئيسية للجميع",
      createdAt: new Date(),
      isActive: true,
      participantCount: 0,
    });

    // Add some sample users
    this.users.push({
      id: this.nextUserId++,
      username: "admin",
      displayName: "المدير",
      avatarColor: "#667eea",
      isOnline: true,
      lastSeen: new Date(),
      joinedAt: new Date(),
    });
  }

  async getMessages(roomId?: number, limit: number = 50): Promise<Message[]> {
    let filteredMessages = this.messages;
    
    if (roomId) {
      // For this demo, we'll assume all messages are in the default room
      filteredMessages = this.messages;
    }
    
    return filteredMessages
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(-limit);
  }

  async createMessage(message: InsertMessage): Promise<Message> {
    const newMessage: Message = {
      id: this.nextMessageId++,
      ...message,
      timestamp: new Date(),
    };
    
    this.messages.push(newMessage);
    return newMessage;
  }

  async deleteMessage(id: number): Promise<boolean> {
    const index = this.messages.findIndex(m => m.id === id);
    if (index > -1) {
      this.messages.splice(index, 1);
      return true;
    }
    return false;
  }

  async getMessagesByUser(username: string): Promise<Message[]> {
    return this.messages.filter(m => m.username === username);
  }

  async getUsers(): Promise<User[]> {
    return [...this.users];
  }

  async getUser(username: string): Promise<User | null> {
    return this.users.find(u => u.username === username) || null;
  }

  async createUser(user: InsertUser): Promise<User> {
    const existingUser = await this.getUser(user.username);
    if (existingUser) {
      throw new Error("اسم المستخدم موجود بالفعل");
    }

    const newUser: User = {
      id: this.nextUserId++,
      ...user,
      joinedAt: new Date(),
      lastSeen: new Date(),
    };
    
    this.users.push(newUser);
    return newUser;
  }

  async updateUser(username: string, updates: Partial<User>): Promise<User | null> {
    const userIndex = this.users.findIndex(u => u.username === username);
    if (userIndex > -1) {
      this.users[userIndex] = { ...this.users[userIndex], ...updates };
      return this.users[userIndex];
    }
    return null;
  }

  async deleteUser(username: string): Promise<boolean> {
    const index = this.users.findIndex(u => u.username === username);
    if (index > -1) {
      this.users.splice(index, 1);
      return true;
    }
    return false;
  }

  async setUserOnlineStatus(username: string, isOnline: boolean): Promise<void> {
    await this.updateUser(username, { isOnline, lastSeen: new Date() });
  }

  async getChatRooms(): Promise<ChatRoom[]> {
    return [...this.chatRooms];
  }

  async getChatRoom(id: number): Promise<ChatRoom | null> {
    return this.chatRooms.find(r => r.id === id) || null;
  }

  async createChatRoom(room: InsertChatRoom): Promise<ChatRoom> {
    const newRoom: ChatRoom = {
      id: this.nextRoomId++,
      ...room,
      createdAt: new Date(),
    };
    
    this.chatRooms.push(newRoom);
    return newRoom;
  }

  async updateChatRoom(id: number, updates: Partial<ChatRoom>): Promise<ChatRoom | null> {
    const roomIndex = this.chatRooms.findIndex(r => r.id === id);
    if (roomIndex > -1) {
      this.chatRooms[roomIndex] = { ...this.chatRooms[roomIndex], ...updates };
      return this.chatRooms[roomIndex];
    }
    return null;
  }

  async deleteChatRoom(id: number): Promise<boolean> {
    const index = this.chatRooms.findIndex(r => r.id === id);
    if (index > -1) {
      this.chatRooms.splice(index, 1);
      return true;
    }
    return false;
  }

  async setUserTyping(username: string, roomId: number, isTyping: boolean): Promise<void> {
    if (!this.typingUsers.has(roomId)) {
      this.typingUsers.set(roomId, new Set());
    }
    
    const roomTypingUsers = this.typingUsers.get(roomId)!;
    
    if (isTyping) {
      roomTypingUsers.add(username);
    } else {
      roomTypingUsers.delete(username);
    }
  }

  async getTypingUsers(roomId: number): Promise<string[]> {
    const roomTypingUsers = this.typingUsers.get(roomId);
    return roomTypingUsers ? Array.from(roomTypingUsers) : [];
  }
}

export const storage = new MemStorage();