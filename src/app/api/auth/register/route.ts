import { NextRequest } from "next/server";
import bcrypt from "bcryptjs";
import dbConnect from "@/lib/dbConnect";
import User from "@/models/User";
import { signToken } from "@/lib/auth";
import { successResponse, errorResponse } from "@/lib/apiResponse";

export async function POST(req: NextRequest) {
  try {
    const { email, password, name } = await req.json();

    if (!email || !password || !name) {
      return errorResponse("Email, password, and name are required");
    }

    if (password.length < 6) {
      return errorResponse("Password must be at least 6 characters");
    }

    await dbConnect();

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return errorResponse("Email already registered", 409);
    }

    const hashed = await bcrypt.hash(password, 12);
    const user = await User.create({
      email: email.toLowerCase(),
      password: hashed,
      name,
      savedBooks: [],
      joinedCommunities: [],
    });

    const token = signToken({
      userId: user._id.toString(),
      email: user.email,
      name: user.name,
    });

    return successResponse(
      {
        token,
        user: {
          id: user._id.toString(),
          email: user.email,
          name: user.name,
          avatar: user.avatar,
          savedBooks: user.savedBooks,
          joinedCommunities: user.joinedCommunities.map((id: { toString(): string }) => id.toString()),
        },
      },
      201
    );
  } catch (err) {
    console.error("[Auth/Register]", err);
    return errorResponse("Internal server error", 500);
  }
}
