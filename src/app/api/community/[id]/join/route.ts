import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import Community from "@/models/Community";
import User from "@/models/User";
import { successResponse, errorResponse } from "@/lib/apiResponse";

// POST /api/community/[id]/join
export async function POST(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authUser = getAuthUser(req);
  if (!authUser) return errorResponse("Unauthorized", 401);

  try {
    const { id } = await params;
    await dbConnect();

    const community = await Community.findByIdAndUpdate(
      id,
      { $addToSet: { members: authUser.userId } },
      { new: true }
    );
    if (!community) return errorResponse("Community not found", 404);

    await User.findByIdAndUpdate(authUser.userId, {
      $addToSet: { joinedCommunities: id },
    });

    return successResponse({
      communityId: id,
      memberCount: community.members.length,
    });
  } catch (err) {
    console.error("[Community/Join]", err);
    return errorResponse("Failed to join community", 500);
  }
}

// DELETE /api/community/[id]/join — leave community
export async function DELETE(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const authUser = getAuthUser(req);
  if (!authUser) return errorResponse("Unauthorized", 401);

  try {
    const { id } = await params;
    await dbConnect();

    const community = await Community.findByIdAndUpdate(
      id,
      { $pull: { members: authUser.userId } },
      { new: true }
    );
    if (!community) return errorResponse("Community not found", 404);

    await User.findByIdAndUpdate(authUser.userId, {
      $pull: { joinedCommunities: id },
    });

    return successResponse({
      communityId: id,
      memberCount: community.members.length,
    });
  } catch (err) {
    console.error("[Community/Leave]", err);
    return errorResponse("Failed to leave community", 500);
  }
}
