// Custom Next.js server to support Socket.io
// Run with: node server.js
const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server: SocketServer } = require("socket.io");
const jwt = require("jsonwebtoken");

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = parseInt(process.env.PORT || "3000", 10);
const JWT_SECRET = process.env.JWT_SECRET || "your-super-secret-jwt-key-change-in-production-min-32-chars";

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

function parseCookies(cookieHeader) {
  const list = {};
  if (!cookieHeader) return list;
  cookieHeader.split(";").forEach((cookie) => {
    const parts = cookie.split("=");
    const name = parts[0]?.trim();
    if (!name) return;
    const value = parts.slice(1).join("=").trim();
    list[name] = decodeURIComponent(value);
  });
  return list;
}

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
  const allowedOrigins = [appUrl, "http://localhost:3000", "http://127.0.0.1:3000"];

  // Initialize Socket.io with restricted CORS and credentials support
  const io = new SocketServer(httpServer, {
    cors: {
      origin: (origin, callback) => {
        if (!origin || allowedOrigins.includes(origin)) {
          return callback(null, true);
        }
        return callback(new Error("CORS policy violation"));
      },
      methods: ["GET", "POST"],
      credentials: true,
    },
    path: "/api/socket",
  });

  // Store io globally so API routes can access it
  global.io = io;

  // Connection authentication middleware: validates token from auth object, cookie, or header
  io.use((socket, nextMiddleware) => {
    const cookies = parseCookies(socket.handshake.headers?.cookie);
    const token =
      socket.handshake.auth?.token ||
      cookies.drp_token ||
      socket.handshake.headers?.authorization?.replace(/^Bearer\s+/i, "");

    if (!token) {
      console.warn(`[Socket] Connection rejected: Missing authentication token (${socket.id})`);
      return nextMiddleware(new Error("Authentication required"));
    }

    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      socket.user = decoded;
      nextMiddleware();
    } catch (err) {
      console.warn(`[Socket] Connection rejected: Invalid token (${socket.id})`);
      return nextMiddleware(new Error("Invalid or expired authentication token"));
    }
  });

  io.on("connection", (socket) => {
    const userId = socket.user?.userId || socket.id;
    console.log(`[Socket] Authenticated connection: ${userId} (${socket.id})`);

    socket.on("join-room", (communityId) => {
      if (typeof communityId === "string" && communityId.trim()) {
        socket.join(communityId.trim());
        console.log(`[Socket] User ${userId} joined room: ${communityId}`);
      }
    });

    socket.on("leave-room", (communityId) => {
      if (typeof communityId === "string" && communityId.trim()) {
        socket.leave(communityId.trim());
      }
    });

    // Note: Authoritative message persistence and broadcast is handled via POST /api/messages/[communityId]
    // Socket send-message is kept as a verified fallback using authenticated session identity
    socket.on("send-message", ({ communityId, message }) => {
      if (!communityId || !message) return;
      // Ensure sender identity matches the authenticated socket session to prevent impersonation
      if (socket.user && message.user) {
        message.user.email = socket.user.email || message.user.email;
        message.user.name = socket.user.name || message.user.name;
      }
      io.to(communityId).emit("receive-message", message);
    });

    socket.on("disconnect", () => {
      console.log(`[Socket] Disconnected: ${userId} (${socket.id})`);
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
