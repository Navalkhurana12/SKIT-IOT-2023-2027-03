
const express = require("express");
const router = express.Router();

const {
  createProject,
  getPublishedFeaturedProjects,
  getAllProjectsForAdmin,
  updateProject,
  deleteProject,
  updateProjectPublishStatus,
  updateProjectFeaturedStatus,
} = require("../controllers/projectController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

// Public: Homepage featured projects
router.get("/", getPublishedFeaturedProjects);

// Admin: All projects
router.get("/admin", protect, adminOnly, getAllProjectsForAdmin);

router.post("/", protect, adminOnly, createProject);
router.put("/:id", protect, adminOnly, updateProject);
router.delete("/:id", protect, adminOnly, deleteProject);

router.patch("/:id/publish", protect, adminOnly, updateProjectPublishStatus);
router.patch("/:id/feature", protect, adminOnly, updateProjectFeaturedStatus);

module.exports = router;
