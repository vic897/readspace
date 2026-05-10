import mongoose, { Schema, Document, models } from "mongoose";

export interface ICommunity extends Document {
  name: string;
  description: string;
  slug: string;
  members: mongoose.Types.ObjectId[];
  creator: mongoose.Types.ObjectId;
  avatar: string;
  createdAt: Date;
}

const CommunitySchema = new Schema<ICommunity>(
  {
    name: {
      type: String,
      required: [true, "Community name is required"],
      trim: true,
      maxlength: 80,
    },
    description: {
      type: String,
      default: "",
      maxlength: 500,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    members: [{ type: Schema.Types.ObjectId, ref: "User" }],
    creator: { type: Schema.Types.ObjectId, ref: "User", required: true },
    avatar: { type: String, default: "" },
  },
  { timestamps: true }
);

export default models.Community ||
  mongoose.model<ICommunity>("Community", CommunitySchema);
