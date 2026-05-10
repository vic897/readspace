import mongoose, { Schema, Document, models } from "mongoose";

export interface IMessage extends Document {
  communityId: mongoose.Types.ObjectId;
  userId: mongoose.Types.ObjectId;
  text: string;
  timestamp: Date;
  user?: {
    name: string;
    email: string;
    avatar: string;
  };
}

const MessageSchema = new Schema<IMessage>(
  {
    communityId: {
      type: Schema.Types.ObjectId,
      ref: "Community",
      required: true,
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    text: {
      type: String,
      required: true,
      maxlength: 2000,
    },
    timestamp: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

// Index for fast community message lookup
MessageSchema.index({ communityId: 1, timestamp: -1 });

export default models.Message ||
  mongoose.model<IMessage>("Message", MessageSchema);
