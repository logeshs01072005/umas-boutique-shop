const Inquiry = require("../models/Inquiry");

async function subscribeNewsletter(req, res, next) {
  try {
    const { email } = req.body;
    if (!email || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(String(email).trim())) {
      return res.status(400).json({ error: "Please enter a valid email address." });
    }
    const cleanEmail = String(email).trim().toLowerCase();
    const existing = await Inquiry.findOne({ type: "newsletter", email: cleanEmail });
    if (existing) {
      return res.json({
        success: true,
        alreadySubscribed: true,
        message: "You are already subscribed to Uma's Fashion & Boutique updates!",
      });
    }
    await Inquiry.create({ type: "newsletter", email: cleanEmail });
    res.status(201).json({
      success: true,
      message: "Welcome to Uma's Insider Club! Use code UMA15 for 15% off your first purchase.",
    });
  } catch (err) {
    next(err);
  }
}

async function submitContact(req, res, next) {
  try {
    const { name, email, phone, subject, message } = req.body;
    if (!name || !email || !message) {
      return res.status(400).json({ error: "Name, email and message are required." });
    }
    const doc = await Inquiry.create({
      type: "contact",
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      phone: phone ? String(phone).trim() : "",
      subject: subject ? String(subject).trim() : "Boutique Inquiry",
      message: String(message).trim(),
    });
    res.status(201).json({
      success: true,
      inquiry: doc,
      message: "Thank you for contacting Uma's Fashion & Boutique. Our stylist will reply shortly!",
    });
  } catch (err) {
    next(err);
  }
}

async function getAdminInquiries(req, res, next) {
  try {
    const [newsletters, contacts] = await Promise.all([
      Inquiry.find({ type: "newsletter" }).sort({ created_at: -1 }).limit(100).lean(),
      Inquiry.find({ type: "contact" }).sort({ created_at: -1 }).limit(100).lean(),
    ]);
    res.json({ newsletters, contacts });
  } catch (err) {
    next(err);
  }
}

async function markInquiryReviewed(req, res, next) {
  try {
    const doc = await Inquiry.findByIdAndUpdate(
      req.params.id,
      { status: "Reviewed" },
      { new: true }
    );
    if (!doc) return res.status(404).json({ error: "Inquiry not found." });
    res.json({ success: true, inquiry: doc });
  } catch (err) {
    next(err);
  }
}

module.exports = { subscribeNewsletter, submitContact, getAdminInquiries, markInquiryReviewed };
