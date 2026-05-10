// Custom Next.js server to support Socket.io
// Run with: node server.js
const { createServer } = require("http");
const { parse } = require("url");
const next = require("next");
const { Server: SocketServer } = require("socket.io");

const dev = process.env.NODE_ENV !== "production";
const hostname = "localhost";
const port = parseInt(process.env.PORT || "3000", 10);

const app = next({ dev, hostname, port });
const handle = app.getRequestHandler();

app.prepare().then(() => {
  const httpServer = createServer((req, res) => {
    const parsedUrl = parse(req.url, true);
    handle(req, res, parsedUrl);
  });

  // Initialize Socket.io
  const io = new SocketServer(httpServer, {
    cors: {
      origin: "*",
      methods: ["GET", "POST"],
    },
    path: "/api/socket",
  });

  // Store io globally so API routes can access it
  global.io = io;

  io.on("connection", (socket) => {
    console.log(`[Socket] Connected: ${socket.id}`);

    socket.on("join-room", (communityId) => {
      socket.join(communityId);
      console.log(`[Socket] ${socket.id} joined: ${communityId}`);
    });

    socket.on("leave-room", (communityId) => {
      socket.leave(communityId);
    });

    socket.on("send-message", ({ communityId, message }) => {
      io.to(communityId).emit("receive-message", message);
    });

    socket.on("disconnect", () => {
      console.log(`[Socket] Disconnected: ${socket.id}`);
    });
  });

  httpServer.listen(port, () => {
    console.log(`> Ready on http://${hostname}:${port}`);
  });
});
