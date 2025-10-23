// routes/lessonRoutes.js
import express from "express";
import multer from "multer";
import Lesson from "../models/Lesson.js";
import Course from "../models/Course.js";
import protect from "../middlewares/authMiddleware.js";
import  instructorOnly  from "../middlewares/authMiddleware.js";

const router = express.Router();

// 🗂️ Multer setup (handle video uploads)
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/"); // Save in /uploads folder
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + "-" + file.originalname;
    cb(null, uniqueSuffix);
  },
});
const upload = multer({ storage }); // ✅ Only once

// 📚 GET all lessons for a course (students + instructors)
router.get("/:courseId/lessons", protect, async (req, res) => {
  try {
    const lessons = await Lesson.find({ course: req.params.courseId });
    if (!lessons.length) {
      return res.status(404).json({ message: "No lessons found for this course" });
    }
    res.json(lessons);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

// 🎥 POST: Add lesson (only instructors)
router.post("/:courseId/lessons", protect, instructorOnly, upload.single("video"), async (req, res) => {
  try {
    const { courseId } = req.params;
    const { title, description, duration } = req.body;

    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    let videoUrl = req.body.videoUrl;
    if (req.file) {
      videoUrl = `${req.protocol}://${req.get("host")}/uploads/${req.file.filename}`;
    }

    const lesson = new Lesson({
      course: courseId,
      title,
      description,
      duration,
      videoUrl,
    });

    await lesson.save();
    course.lessons.push(lesson._id);
    await course.save();

    res.status(201).json({ message: "Lesson added successfully", lesson });
  } catch (error) {
    console.error("Error adding lesson:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});

export default router;
