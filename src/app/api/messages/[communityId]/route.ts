import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import Message from "@/models/Message";
import { successResponse, errorResponse } from "@/lib/apiResponse";

// GET /api/messages/[communityId] — fetch message history
export async function GET(
  req: NextRequest,
  { params }: { params: Promise<{ communityId: string }> }
) {
  const authUser = getAuthUser(req);
  if (!authUser) return errorResponse("Unauthorized", 401);

  try {
    const { communityId } = await params;
    await dbConnect();

    const messages = await Message.find({ communityId })
      .sort({ timestamp: 1 })
      .limit(100)
      .populate("userId", "name email avatar")
      .lean();

    const formatted = messages.map((m) => ({
      _id: m._id.toString(),
      text: m.text,
      timestamp: m.timestamp,
      user: m.userId as unknown as { name: string; email: string; avatar: string },
    }));

    return successResponse({ messages: formatted });
  } catch (err) {
    console.error("[Messages/GET]", err);
    return errorResponse("Failed to fetch messages", 500);
  }
}

// POST /api/messages/[communityId] — persist a new message
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ communityId: string }> }
) {
  const authUser = getAuthUser(req);
  if (!authUser) return errorResponse("Unauthorized", 401);

  try {
    const { communityId } = await params;
    const { text } = await req.json();

    if (!text?.trim()) return errorResponse("Message text is required");
    if (text.length > 2000) return errorResponse("Message too long (max 2000 chars)");

    await dbConnect();

    const msg = await Message.create({
      communityId,
      userId: authUser.userId,
      text: text.trim(),
      timestamp: new Date(),
    });

    const populated = await msg.populate("userId", "name email avatar");
    const user = populated.userId as unknown as {
      name: string;
      email: string;
      avatar: string;
    };

    const formatted = {
      _id: msg._id.toString(),
      text: msg.text,
      timestamp: msg.timestamp,
      user,
    };

    // Emit via Socket.io if available
    const globalIO = (global as unknown as { io?: import("socket.io").Server }).io;
    if (globalIO) {
      globalIO.to(communityId).emit("receive-message", formatted);
    }

    return successResponse({ message: formatted }, 201);
  } catch (err) {
    console.error("[Messages/POST]", err);
    return errorResponse("Failed to send message", 500);
  }
}
