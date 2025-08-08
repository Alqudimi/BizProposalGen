import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";

// In-memory storage
const messages: Array<{
  id: number;
  username: string;
  content: string;
  timestamp: Date;
  avatarColor: string;
}> = [];

const users: Array<{
  id: number;
  username: string;
  displayName: string;
  avatarColor: string;
  isOnline: boolean;
}> = [];

let messageId = 1;
let userId = 1;

// Create Hono app
const app = new Hono();

// Enable CORS
app.use("*", cors());

// API Routes
app.get("/api/messages", (c) => {
  return c.json(messages.slice(-50)); // Last 50 messages
});

app.post("/api/messages", async (c) => {
  try {
    const body = await c.req.json();
    const message = {
      id: messageId++,
      username: body.username,
      content: body.content,
      timestamp: new Date(),
      avatarColor: body.avatarColor || "#667eea",
    };
    messages.push(message);
    return c.json(message);
  } catch (error) {
    return c.json({ error: "فشل في إرسال الرسالة" }, 500);
  }
});

app.get("/api/users", (c) => {
  return c.json(users);
});

app.post("/api/users", async (c) => {
  try {
    const body = await c.req.json();
    
    // Check if username already exists
    if (users.find(u => u.username === body.username)) {
      return c.json({ error: "اسم المستخدم موجود بالفعل" }, 409);
    }
    
    const user = {
      id: userId++,
      username: body.username,
      displayName: body.displayName || body.username,
      avatarColor: body.avatarColor || "#667eea",
      isOnline: true,
    };
    
    users.push(user);
    return c.json(user);
  } catch (error) {
    return c.json({ error: "فشل في إنشاء المستخدم" }, 500);
  }
});

app.get("/api/health", (c) => {
  return c.json({ 
    status: "ok", 
    message: "خادم الدردشة يعمل بشكل طبيعي",
    timestamp: new Date().toISOString()
  });
});

// Start server
const port = 3000;
console.log(`🚀 خادم الدردشة يعمل على المنفذ ${port}`);

serve({
  fetch: app.fetch,
  port,
  hostname: "0.0.0.0",
});