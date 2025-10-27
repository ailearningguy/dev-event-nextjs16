import { Schema, model, models, Document } from "mongoose";
import Event from "./event.model";

// Interface for the Booking document
export interface IBooking extends Document {
  eventId: Schema.Types.ObjectId;
  email: string;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>(
  {
    eventId: {
      type: Schema.Types.ObjectId,
      ref: "Event",
      required: [true, "Event ID is required"],
    },
    email: {
      type: String,
      required: [true, "Email is required"],
      match: [/.+\@.+\..+/, "Please enter a valid email address"],
    },
  },
  {
    timestamps: true, // Enable automatic createdAt and updatedAt fields
  }
);

// Pre-save hook to verify that the referenced eventId exists
bookingSchema.pre<IBooking>("save", async function () {
  if (this.isNew) {
    const exists = await Event.exists({ _id: this.eventId });
    if (!exists) throw new Error("Event not found");
  }
});

// Add an index on eventId for faster queries
bookingSchema.index({ eventId: 1 });

const Booking = models.Booking || model<IBooking>("Booking", bookingSchema);

export default Booking;