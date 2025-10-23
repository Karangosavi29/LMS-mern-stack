import Lesson from "../models/Lesson.js";
import Course from "../models/Course.js";

/**
 * @desc Create a new lesson (Instructor only)
 * @route POST /api/courses/:courseId/lessons
 * @access Private (Instructor)
 */
export const createLesson = async (req, res) => {
  const { title, description, videoUrl, duration, resources } = req.body;
  const { courseId } = req.params;

  try {
    const course = await Course.findById(courseId);
    if (!course) return res.status(404).json({ message: "Course not found" });

    // Ensure only course instructor can add lessons
    if (course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to add lessons" });
    }

    const lesson = await Lesson.create({
      title,
      description,
      videoUrl,
      duration,
      resources,
      course: courseId,
      order: course.lessons.length,
    });

    // Link lesson to course
    course.lessons.push(lesson._id);
    await course.save();

    res.status(201).json(lesson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc Get all lessons for a course
 * @route GET /api/courses/:courseId/lessons
 * @access Public (or Private depending on your design)
 */
export const getLessonsByCourse = async (req, res) => {
  const { courseId } = req.params;

  try {
    const lessons = await Lesson.find({ course: courseId }).sort({ order: 1 });
    res.json(lessons);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc Get single lesson
 * @route GET /api/lessons/:id
 * @access Public or Private (depending on your rules)
 */
export const getLessonById = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id).populate("course", "title");
    if (!lesson) return res.status(404).json({ message: "Lesson not found" });
    res.json(lesson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc Update a lesson
 * @route PUT /api/lessons/:id
 * @access Private (Instructor)
 */
export const updateLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id).populate("course");

    if (!lesson) return res.status(404).json({ message: "Lesson not found" });

    // Only the course instructor can edit
    if (lesson.course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to update lesson" });
    }

    const updatedLesson = await Lesson.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true }
    );

    res.json(updatedLesson);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

/**
 * @desc Delete a lesson
 * @route DELETE /api/lessons/:id
 * @access Private (Instructor)
 */
export const deleteLesson = async (req, res) => {
  try {
    const lesson = await Lesson.findById(req.params.id).populate("course");
    if (!lesson) return res.status(404).json({ message: "Lesson not found" });

    if (lesson.course.instructor.toString() !== req.user._id.toString()) {
      return res.status(403).json({ message: "Not authorized to delete lesson" });
    }

    // Remove from course
    await Course.findByIdAndUpdate(lesson.course._id, {
      $pull: { lessons: lesson._id },
    });

    await lesson.deleteOne();

    res.json({ message: "Lesson deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};
