import mongoose, { Schema, Document, models } from "mongoose";

export interface IBook extends Document {
  externalId: string;
  source: "google" | "openlibrary";
  title: string;
  authors: string[];
  thumbnail: string;
  description: string;
  publishedDate: string;
  pageCount: number;
  categories: string[];
  previewLink: string;
  gutenbergId?: number;
}

const BookSchema = new Schema<IBook>(
  {
    externalId: { type: String, required: true, unique: true },
    source: { type: String, enum: ["google", "openlibrary"], required: true },
    title: { type: String, required: true },
    authors: [{ type: String }],
    thumbnail: { type: String, default: "" },
    description: { type: String, default: "" },
    publishedDate: { type: String, default: "" },
    pageCount: { type: Number, default: 0 },
    categories: [{ type: String }],
    previewLink: { type: String, default: "" },
    gutenbergId: { type: Number },
  },
  { timestamps: true }
);

export default models.Book || mongoose.model<IBook>("Book", BookSchema);
