import { Hono } from "hono";
import { zValidator } from "@hono/zod-validator";
import { storage } from "./storage";
import { insertMessageSchema, insertUserSchema, insertChatRoomSchema } from "@shared/schema";
import { z } from "zod";

const app = new Hono();

// Messages Routes
app.get("/api/messages", async (c) => {
  try {
    const roomId = c.req.query("roomId");
    const limit = c.req.query("limit");
    
    const messages = await storage.getMessages(
      roomId ? parseInt(roomId) : undefined,
      limit ? parseInt(limit) : 50
    );
    
    return c.json(messages);
  } catch (error) {
    return c.json({ error: "فشل في جلب الرسائل" }, 500);
  }
});

app.post("/api/messages", zValidator("json", insertMessageSchema), async (c) => {
  try {
    const messageData = c.req.valid("json");
    const message = await storage.createMessage(messageData);
    return c.json(message);
  } catch (error) {
    return c.json({ error: "فشل في إرسال الرسالة" }, 500);
  }
});

app.delete("/api/messages/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const success = await storage.deleteMessage(id);
    
    if (success) {
      return c.json({ success: true });
    } else {
      return c.json({ error: "الرسالة غير موجودة" }, 404);
    }
  } catch (error) {
    return c.json({ error: "فشل في حذف الرسالة" }, 500);
  }
});

// Users Routes
app.get("/api/users", async (c) => {
  try {
    const users = await storage.getUsers();
    return c.json(users);
  } catch (error) {
    return c.json({ error: "فشل في جلب المستخدمين" }, 500);
  }
});

app.get("/api/users/:username", async (c) => {
  try {
    const username = c.req.param("username");
    const user = await storage.getUser(username);
    
    if (user) {
      return c.json(user);
    } else {
      return c.json({ error: "المستخدم غير موجود" }, 404);
    }
  } catch (error) {
    return c.json({ error: "فشل في جلب بيانات المستخدم" }, 500);
  }
});

app.post("/api/users", zValidator("json", insertUserSchema), async (c) => {
  try {
    const userData = c.req.valid("json");
    const user = await storage.createUser(userData);
    return c.json(user);
  } catch (error) {
    if (error instanceof Error && error.message.includes("موجود بالفعل")) {
      return c.json({ error: error.message }, 409);
    }
    return c.json({ error: "فشل في إنشاء المستخدم" }, 500);
  }
});

app.patch("/api/users/:username/status", 
  zValidator("json", z.object({ isOnline: z.boolean() })), 
  async (c) => {
    try {
      const username = c.req.param("username");
      const { isOnline } = c.req.valid("json");
      
      await storage.setUserOnlineStatus(username, isOnline);
      return c.json({ success: true });
    } catch (error) {
      return c.json({ error: "فشل في تحديث حالة المستخدم" }, 500);
    }
  }
);

// Chat Rooms Routes
app.get("/api/rooms", async (c) => {
  try {
    const rooms = await storage.getChatRooms();
    return c.json(rooms);
  } catch (error) {
    return c.json({ error: "فشل في جلب الغرف" }, 500);
  }
});

app.get("/api/rooms/:id", async (c) => {
  try {
    const id = parseInt(c.req.param("id"));
    const room = await storage.getChatRoom(id);
    
    if (room) {
      return c.json(room);
    } else {
      return c.json({ error: "الغرفة غير موجودة" }, 404);
    }
  } catch (error) {
    return c.json({ error: "فشل في جلب بيانات الغرفة" }, 500);
  }
});

app.post("/api/rooms", zValidator("json", insertChatRoomSchema), async (c) => {
  try {
    const roomData = c.req.valid("json");
    const room = await storage.createChatRoom(roomData);
    return c.json(room);
  } catch (error) {
    return c.json({ error: "فشل في إنشاء الغرفة" }, 500);
  }
});

// Typing Indicators
app.post("/api/typing", 
  zValidator("json", z.object({
    username: z.string(),
    roomId: z.number(),
    isTyping: z.boolean()
  })), 
  async (c) => {
    try {
      const { username, roomId, isTyping } = c.req.valid("json");
      await storage.setUserTyping(username, roomId, isTyping);
      return c.json({ success: true });
    } catch (error) {
      return c.json({ error: "فشل في تحديث حالة الكتابة" }, 500);
    }
  }
);

app.get("/api/typing/:roomId", async (c) => {
  try {
    const roomId = parseInt(c.req.param("roomId"));
    const typingUsers = await storage.getTypingUsers(roomId);
    return c.json({ typingUsers });
  } catch (error) {
    return c.json({ error: "فشل في جلب حالة الكتابة" }, 500);
  }
});

// Health Check
app.get("/api/health", (c) => {
  return c.json({ 
    status: "ok", 
    message: "خادم الدردشة يعمل بشكل طبيعي",
    timestamp: new Date().toISOString()
  });
});

export default app;