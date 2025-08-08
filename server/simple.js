const http = require('http');
const url = require('url');

// In-memory storage
const messages = [];
const users = [];
let messageId = 1;
let userId = 1;

// CORS headers
const corsHeaders = {
  'Access-Control-Allow-Origin': '*',
  'Access-Control-Allow-Methods': 'GET, POST, PUT, DELETE, OPTIONS',
  'Access-Control-Allow-Headers': 'Content-Type, Authorization',
  'Content-Type': 'application/json'
};

const server = http.createServer((req, res) => {
  const parsedUrl = url.parse(req.url, true);
  const method = req.method;
  const pathname = parsedUrl.pathname;

  // Handle CORS preflight
  if (method === 'OPTIONS') {
    res.writeHead(200, corsHeaders);
    res.end();
    return;
  }

  // Set CORS headers
  Object.keys(corsHeaders).forEach(key => {
    res.setHeader(key, corsHeaders[key]);
  });

  // Health check
  if (pathname === '/api/health') {
    res.writeHead(200);
    res.end(JSON.stringify({ 
      status: 'ok', 
      message: 'خادم الدردشة يعمل بشكل طبيعي',
      timestamp: new Date().toISOString()
    }));
    return;
  }

  // Get messages
  if (pathname === '/api/messages' && method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify(messages.slice(-50)));
    return;
  }

  // Post message
  if (pathname === '/api/messages' && method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        const message = {
          id: messageId++,
          username: data.username,
          content: data.content,
          timestamp: new Date(),
          avatarColor: data.avatarColor || '#667eea'
        };
        messages.push(message);
        res.writeHead(200);
        res.end(JSON.stringify(message));
      } catch (error) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'فشل في إرسال الرسالة' }));
      }
    });
    return;
  }

  // Get users
  if (pathname === '/api/users' && method === 'GET') {
    res.writeHead(200);
    res.end(JSON.stringify(users));
    return;
  }

  // Post user
  if (pathname === '/api/users' && method === 'POST') {
    let body = '';
    req.on('data', chunk => {
      body += chunk.toString();
    });
    req.on('end', () => {
      try {
        const data = JSON.parse(body);
        
        // Check if username exists
        if (users.find(u => u.username === data.username)) {
          res.writeHead(409);
          res.end(JSON.stringify({ error: 'اسم المستخدم موجود بالفعل' }));
          return;
        }
        
        const user = {
          id: userId++,
          username: data.username,
          displayName: data.displayName || data.username,
          avatarColor: data.avatarColor || '#667eea',
          isOnline: true
        };
        
        users.push(user);
        res.writeHead(200);
        res.end(JSON.stringify(user));
      } catch (error) {
        res.writeHead(500);
        res.end(JSON.stringify({ error: 'فشل في إنشاء المستخدم' }));
      }
    });
    return;
  }

  // 404
  res.writeHead(404);
  res.end(JSON.stringify({ error: 'Not found' }));
});

const port = process.env.PORT || 3000;
server.listen(port, '0.0.0.0', () => {
  console.log(`🚀 خادم الدردشة يعمل على المنفذ ${port}`);
  console.log(`📡 API متاح على: http://0.0.0.0:${port}`);
});