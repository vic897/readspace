import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import Community from "@/models/Community";
import User from "@/models/User";
import { successResponse, errorResponse } from "@/lib/apiResponse";

// GET /api/community — list all communities
export async function GET(req: NextRequest) {
  try {
    await dbConnect();

    const { searchParams } = new URL(req.url);
    const search = searchParams.get("search") || "";

    const filter = search
      ? { name: { $regex: search, $options: "i" } }
      : {};

    const communities = await Community.find(filter)
      .sort({ createdAt: -1 })
      .limit(50)
      .populate("creator", "name email")
      .lean();

    return successResponse({ communities });
  } catch (err) {
    console.error("[Community/GET]", err);
    return errorResponse("Failed to fetch communities", 500);
  }
}

// POST /api/community — create a new community
export async function POST(req: NextRequest) {
  const authUser = getAuthUser(req);
  if (!authUser) return errorResponse("Unauthorized", 401);

  try {
    const { name, description } = await req.json();

    if (!name?.trim()) return errorResponse("Community name is required");

    await dbConnect();

    // Generate a URL-safe slug
    const slug = name
      .toLowerCase()
      .replace(/\s+/g, "-")
      .replace(/[^a-z0-9-]/g, "")
      .substring(0, 50) + "-" + Date.now().toString(36);

    const existing = await Community.findOne({ slug });
    if (existing) {
      return errorResponse("Community with similar name exists", 409);
    }

    const community = await Community.create({
      name: name.trim(),
      description: description?.trim() || "",
      slug,
      creator: authUser.userId,
      members: [authUser.userId],
    });

    // Add community to user's joinedCommunities
    await User.findByIdAndUpdate(authUser.userId, {
      $addToSet: { joinedCommunities: community._id },
    });

    return successResponse({ community }, 201);
  } catch (err) {
    console.error("[Community/POST]", err);
    return errorResponse("Failed to create community", 500);
  }
}
