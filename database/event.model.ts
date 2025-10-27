import { Schema, model, models, Document } from "mongoose";
import slugify from "slugify";

// Interface for the Event document
export interface IEvent extends Document {
  title: string;
  slug: string;
  description: string;
  overview: string;
  image: string;
  venue: string;
  location: string;
  date: string;
  time: string;
  mode: "online" | "offline" | "hybrid";
  audience: string;
  agenda: string[];
  organizer: string;
  tags: string[];
  createdAt: Date;
  updatedAt: Date;
}

const eventSchema = new Schema<IEvent>(
  {
    title: { type: String, required: [true, "Title is required"] },
    slug: { type: String, unique: true },
    description: { type: String, required: [true, "Description is required"] },
    overview: { type: String, required: [true, "Overview is required"] },
    image: { type: String, required: [true, "Image is required"] },
    venue: { type: String, required: [true, "Venue is required"] },
    location: { type: String, required: [true, "Location is required"] },
    date: { type: String, required: [true, "Date is required"] },
    time: { type: String, required: [true, "Time is required"] },
    mode: {
      type: String,
      enum: ["online", "offline", "hybrid"],
      required: [true, "Mode is required"],
    },
    audience: { type: String, required: [true, "Audience is required"] },
    agenda: { type: [String], required: [true, "Agenda is required"] },
    organizer: { type: String, required: [true, "Organizer is required"] },
    tags: { type: [String], required: [true, "Tags are required"] },
  },
  {
    timestamps: true, // Enable automatic createdAt and updatedAt fields
  }
);

// Pre-save hook for slug generation and data normalization
eventSchema.pre<IEvent>("save", function (next) {
  // Generate a URL-friendly slug from the title if it has been modified
  if (this.isModified("title")) {
    this.slug = slugify(this.title, { lower: true, strict: true });
  }

  // Validate and normalize the date to ISO format
  if (this.date) {
    const isoDate = new Date(this.date).toISOString();
    this.date = isoDate;
  }

  next();
});

// Add a unique index to the slug field for faster queries
eventSchema.index({ slug: 1 });

const Event = models.Event || model<IEvent>("Event", eventSchema);

export default Event;
