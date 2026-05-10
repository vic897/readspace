import { Server as SocketServer } from "socket.io";
import { Server as HttpServer } from "http";
import { NextApiRequest } from "next";

let io: SocketServer | null = null;

/**
 * Initialize Socket.io server (singleton) attached to a custom Next.js HTTP server.
 * This is used in the custom server.js file.
 */
export function initSocket(httpServer: HttpServer): SocketServer {
  if (!io) {
    io = new SocketServer(httpServer, {
      cors: {
        origin: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
        methods: ["GET", "POST"],
        credentials: true,
      },
      path: "/api/socket",
    });

    io.on("connection", (socket) => {
      console.log(`[Socket.io] Client connected: ${socket.id}`);

      // Join a community room
      socket.on("join-room", (communityId: string) => {
        socket.join(communityId);
        console.log(`[Socket.io] ${socket.id} joined room: ${communityId}`);
      });

      // Leave a community room
      socket.on("leave-room", (communityId: string) => {
        socket.leave(communityId);
      });

      // Send a message to a community room
      socket.on(
        "send-message",
        (payload: {
          communityId: string;
          message: {
            _id: string;
            text: string;
            timestamp: string;
            user: { name: string; email: string; avatar: string };
          };
        }) => {
          // Broadcast to all in the room (including sender)
          io?.to(payload.communityId).emit("receive-message", payload.message);
        }
      );

      socket.on("disconnect", () => {
        console.log(`[Socket.io] Client disconnected: ${socket.id}`);
      });
    });
  }
  return io;
}

export function getIO(): SocketServer | null {
  return io;
}

// Required for Next.js API route socket config
export type NextApiRequestWithSocket = NextApiRequest & {
  socket: {
    server: HttpServer & { io?: SocketServer };
  };
};
