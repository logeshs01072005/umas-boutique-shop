const express = require("express");
const {
  subscribeNewsletter,
  submitContact,
  getAdminInquiries,
  markInquiryReviewed,
} = require("../controllers/inquiries.controller");
const { requireAuth, requireAdmin } = require("../middleware/auth");

const router = express.Router();

router.post("/newsletter", subscribeNewsletter);
router.post("/contact", submitContact);
router.get("/admin", requireAuth, requireAdmin, getAdminInquiries);
router.patch("/admin/:id/reviewed", requireAuth, requireAdmin, markInquiryReviewed);

module.exports = router;
