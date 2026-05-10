import { NextRequest } from "next/server";
import { getAuthUser } from "@/lib/auth";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import { successResponse, errorResponse } from "@/lib/apiResponse";

export async function GET(req: NextRequest) {
  try {
    const authUser = getAuthUser(req);
    if (!authUser) return errorResponse("Unauthorized", 401);

    await dbConnect();
    const user = await User.findById(authUser.userId).select("-password");
    if (!user) return errorResponse("User not found", 404);

    return successResponse({
      id: user._id.toString(),
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      savedBooks: user.savedBooks,
      joinedCommunities: user.joinedCommunities.map((id: { toString(): string }) => id.toString()),
    });
  } catch (err) {
    console.error("[Auth/Me]", err);
    return errorResponse("Internal server error", 500);
  }
}
