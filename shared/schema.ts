import { z } from "zod";
import { pgTable, text, timestamp, serial, boolean } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";

// Chat Messages Table
export const messages = pgTable("messages", {
  id: serial("id").primaryKey(),
  username: text("username").notNull(),
  content: text("content").notNull(),
  timestamp: timestamp("timestamp").defaultNow().notNull(),
  isTyping: boolean("is_typing").default(false),
  messageType: text("message_type").default("text"), // text, emoji, system
  avatarColor: text("avatar_color").default("#667eea"),
});

// Chat Rooms Table
export const chatRooms = pgTable("chat_rooms", {
  id: serial("id").primaryKey(),
  name: text("name").notNull(),
  description: text("description"),
  createdAt: timestamp("created_at").defaultNow().notNull(),
  isActive: boolean("is_active").default(true),
  participantCount: serial("participant_count").default(0),
});

// Users Table
export const users = pgTable("users", {
  id: serial("id").primaryKey(),
  username: text("username").notNull().unique(),
  displayName: text("display_name"),
  avatarColor: text("avatar_color").default("#667eea"),
  isOnline: boolean("is_online").default(false),
  lastSeen: timestamp("last_seen").defaultNow(),
  joinedAt: timestamp("joined_at").defaultNow().notNull(),
});

// Zod Schemas
export const insertMessageSchema = createInsertSchema(messages).omit({
  id: true,
  timestamp: true,
});

export const insertChatRoomSchema = createInsertSchema(chatRooms).omit({
  id: true,
  createdAt: true,
});

export const insertUserSchema = createInsertSchema(users).omit({
  id: true,
  joinedAt: true,
  lastSeen: true,
});

// TypeScript Types
export type Message = typeof messages.$inferSelect;
export type InsertMessage = z.infer<typeof insertMessageSchema>;

export type ChatRoom = typeof chatRooms.$inferSelect;
export type InsertChatRoom = z.infer<typeof insertChatRoomSchema>;

export type User = typeof users.$inferSelect;
export type InsertUser = z.infer<typeof insertUserSchema>;

// Chat State Types
export type ChatState = {
  currentRoom: ChatRoom | null;
  currentUser: User | null;
  isConnected: boolean;
  typingUsers: string[];
  soundEnabled: boolean;
  notificationsEnabled: boolean;
};

// Message Status Types
export type MessageStatus = "sending" | "sent" | "delivered" | "read" | "failed";

// Sound Types
export type SoundType = "message" | "notification" | "join" | "leave" | "typing" | "error" | "success";