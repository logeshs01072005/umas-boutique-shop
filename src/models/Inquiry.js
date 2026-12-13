const mongoose = require("mongoose");

const inquirySchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ["newsletter", "contact"],
    required: true,
  },
  name: { type: String, trim: true, default: "" },
  email: { type: String, required: true, trim: true, lowercase: true },
  phone: { type: String, trim: true, default: "" },
  subject: { type: String, trim: true, default: "" },
  message: { type: String, trim: true, default: "" },
  status: { type: String, enum: ["New", "Reviewed"], default: "New" },
  created_at: { type: Date, default: Date.now },
});

module.exports = mongoose.model("Inquiry", inquirySchema);
