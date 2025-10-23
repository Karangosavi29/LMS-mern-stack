import express from "express";

import protect from "../middlewares/authMiddleware.js";
import {
  getCourses,
  getCourseById,
  createCourse,
  enrollCourse,
  getEnrolledCourses,
} from "../controllers/courseController.js";

const router = express.Router();

router.route("/").get(getCourses).post(protect, createCourse);
router.route("/enrolled").get(protect, getEnrolledCourses);
router.get("/", getCourses);
router.post("/", protect, createCourse);

router.get("/enrolled", protect, getEnrolledCourses);
router.get("/:id", getCourseById);
router.post("/:id/enroll", protect, enrollCourse);

export default router;
