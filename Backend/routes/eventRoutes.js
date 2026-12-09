
const express = require("express");

const router = express.Router();

const {
  createEvent,
  getPublishedEvents,
  getAllEventsForAdmin,
  updateEvent,
  deleteEvent,
  updateEventPublishStatus,
} = require("../controllers/eventController");

const { protect } = require("../middleware/authMiddleware");
const { adminOnly } = require("../middleware/adminMiddleware");

// Public: Homepage events
router.get("/", getPublishedEvents);

// Admin: All events
router.get("/admin", protect, adminOnly, getAllEventsForAdmin);

// Admin: Create event
router.post("/", protect, adminOnly, createEvent);

// Admin: Update event
router.put("/:id", protect, adminOnly, updateEvent);

// Admin: Delete event
router.delete("/:id", protect, adminOnly, deleteEvent);

// Admin: Publish / Unpublish
router.patch(
  "/:id/publish",
  protect,
  adminOnly,
  updateEventPublishStatus
);

module.exports = router;
