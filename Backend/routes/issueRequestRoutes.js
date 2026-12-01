
  const express = require("express");
  const router = express.Router();

  const {
    createIssueRequest,
    getAllIssueRequests,
    getMyIssueRequests,
    approveIssueRequest,
    rejectIssueRequest,
    returnIssueRequest,
    getOverdueIssueRequests,
    getStudentUsageReport, // Added
  } = require("../controllers/issueRequestController");

  const { protect } = require("../middleware/authMiddleware");
  const { adminOnly } = require("../middleware/adminMiddleware");

  // Student routes
  router.post("/", protect, createIssueRequest);
  router.get("/my", protect, getMyIssueRequests);

  // Admin routes
  router.get("/", protect, adminOnly, getAllIssueRequests);

  // Student Usage Reports
  router.get(
    "/student-reports",
    protect,
    adminOnly,
    getStudentUsageReport
  );

  // Overdue Requests
  router.get(
    "/overdue",
    protect,
    adminOnly,
    getOverdueIssueRequests
  );

  // Approve Request
  router.patch(
    "/:id/approve",
    protect,
    adminOnly,
    approveIssueRequest
  );

  // Reject Request
  router.patch(
    "/:id/reject",
    protect,
    adminOnly,
    rejectIssueRequest
  );

  // Return Request
  router.put(
    "/:id/return",
    protect,
    adminOnly,
    returnIssueRequest
  );

  module.exports = router;
