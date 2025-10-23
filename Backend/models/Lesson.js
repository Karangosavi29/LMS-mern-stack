import mongoose from "mongoose";

const lessonSchema = new mongoose.Schema(
  {
    title: { type: String, required: true },
    description: { type: String },
    videoUrl: {
      type: String,
      required: true,
      validate: {
        validator: (v) => /^https?:\/\/.+/.test(v),
        message: "Invalid video URL format",
      },
    },
    duration: { type: String }, // e.g., "12:45" or "1h 10m"
    resources: [String], // optional URLs or filenames
    course: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Course",
      required: true,
    },
    order: { type: Number, default: 0 }, // to maintain lesson sequence
  },
  { timestamps: true }
);

export default mongoose.model("Lesson", lessonSchema);
