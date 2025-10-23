import Course from "../models/Course.js";

// @desc Get all courses
export const getCourses = async (req, res) => {
  try {
    const courses = await Course.find().populate("instructor", "name email");
    res.json(courses);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get course by ID
export const getCourseById = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }
    res.json(course);
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// ✅ @desc Create new course (Instructor only)
export const createCourse = async (req, res) => {
  const { title, description, category, level, price, thumbnail, videoUrl, lessons } = req.body;

  try {
    // Ensure only instructors can create courses
    if (req.user.role !== "instructor") {
      return res.status(403).json({ message: "Only instructors can create courses" });
    }

    // Parse lessons if stringified JSON
    let parsedLessons = [];
    if (lessons) {
      parsedLessons = typeof lessons === "string" ? JSON.parse(lessons) : lessons;
    }

    const newCourse = new Course({
      title,
      description,
      category,
      level,
      price,
      thumbnail,  // could be image URL or Cloudinary link
      videoUrl,   // optional main video link
      lessons: parsedLessons,
      instructor: req.user._id,
    });

    await newCourse.save();
    res.status(201).json({ message: "Course created successfully", newCourse });
  } catch (error) {
    console.error("Error creating course:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// @desc Enroll a student in a course
export const enrollCourse = async (req, res) => {
  try {
    const course = await Course.findById(req.params.id);
    if (!course) return res.status(404).json({ message: "Course not found" });

    if (course.studentsEnrolled.includes(req.user._id)) {
      return res.status(400).json({ message: "Already enrolled" });
    }

    course.studentsEnrolled.push(req.user._id);
    await course.save();

    res.json({ message: "Enrolled successfully", course });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// @desc Get all courses enrolled by current student
export const getEnrolledCourses = async (req, res) => {
  try {
    if (!req.user) {
      return res.status(401).json({ message: "Not authorized, user not found" });
    }

    const courses = await Course.find({
      studentsEnrolled: req.user._id,
    }).populate("instructor", "name");

    res.json(courses);
  } catch (error) {
    console.error("Error in getEnrolledCourses:", error.message);
    res.status(500).json({ message: error.message });
  }
};
