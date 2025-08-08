import { serve } from "@hono/node-server";
import { Hono } from "hono";
import { cors } from "hono/cors";
import { logger } from "hono/logger";
import routes from "./routes";
import { serveStatic } from "@hono/node-server/serve-static";

const app = new Hono();

// Middleware
app.use("*", cors());
app.use("*", logger());

// API Routes
app.route("/", routes);

// Serve static files
app.use("/*", serveStatic({ root: "./dist" }));

const port = parseInt(process.env.PORT || "3000");

console.log(`🚀 خادم الدردشة يعمل على المنفذ ${port}`);

serve({
  fetch: app.fetch,
  port
});