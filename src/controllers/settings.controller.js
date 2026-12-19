const Setting = require("../models/Setting");

const DEFAULT_CATEGORIES = ["Sarees", "Lehengas", "Kurtis", "Tops", "Western Wear", "Accessories", "Footwear"];

const DEFAULT_PAYMENT_SETTINGS = {
  cod: { enabled: true, customMessage: "Cash on Delivery available" },
  online: { enabled: true, customMessage: "Pay securely via Razorpay (UPI, Cards, Net Banking)" },
  upi: { enabled: true, customMessage: "Pay using Google Pay / PhonePe / Paytm", phoneNumber: "", qrImageUrl: "" },
  net_banking: { enabled: true, customMessage: "Pay via Net Banking" },
  card: { enabled: true, customMessage: "Credit / Debit Cards accepted" },
};

async function getPaymentSettings(req, res, next) {
  try {
    let settingDoc = await Setting.findOne({ key: "payment_methods" });
    if (!settingDoc) {
      settingDoc = await Setting.create({ key: "payment_methods", value: DEFAULT_PAYMENT_SETTINGS });
    }
    const paymentMethods = {
      ...DEFAULT_PAYMENT_SETTINGS,
      ...settingDoc.value,
      upi: {
        ...DEFAULT_PAYMENT_SETTINGS.upi,
        ...(settingDoc.value?.upi || {}),
      },
    };
    res.json({ paymentMethods });
  } catch (err) {
    next(err);
  }
}

async function updatePaymentSettings(req, res, next) {
  try {
    const { paymentMethods } = req.body;
    if (!paymentMethods) {
      return res.status(400).json({ error: "paymentMethods object is required." });
    }

    const settingDoc = await Setting.findOneAndUpdate(
      { key: "payment_methods" },
      { value: paymentMethods, updated_at: Date.now() },
      { new: true, upsert: true }
    );

    res.json({ paymentMethods: settingDoc.value, message: "Payment settings updated successfully." });
  } catch (err) {
    next(err);
  }
}

const DEFAULT_PROMO_SETTINGS = {
  tickerText: "✨ FREE SHIPPING ACROSS INDIA • 100% SECURE PAYMENTS • EASY 7-DAY RETURNS • FLAT 20% OFF CODE: UMA20",
  couponCode: "UMA20",
  heroTag: "EXCLUSIVE BOUTIQUE COLLECTION",
  heroTitle: "Style That Feels Like You",
  heroSubtitle: "Discover timeless elegance with our exclusive collection.",
  heroImageUrl: "/images/hero-boutique.jpg",
  seasonName: "Signature Boutique Collection",
};

async function getPromoSettings(req, res, next) {
  try {
    let settingDoc = await Setting.findOne({ key: "promo_settings" });
    if (!settingDoc) {
      settingDoc = await Setting.create({ key: "promo_settings", value: DEFAULT_PROMO_SETTINGS });
    }
    res.json({ promoSettings: { ...DEFAULT_PROMO_SETTINGS, ...settingDoc.value } });
  } catch (err) {
    next(err);
  }
}

async function updatePromoSettings(req, res, next) {
  try {
    const { promoSettings } = req.body;
    if (!promoSettings) {
      return res.status(400).json({ error: "promoSettings object is required." });
    }

    const settingDoc = await Setting.findOneAndUpdate(
      { key: "promo_settings" },
      { value: promoSettings, updated_at: Date.now() },
      { new: true, upsert: true }
    );

    res.json({ promoSettings: settingDoc.value, message: "Promotional season settings updated successfully." });
  } catch (err) {
    next(err);
  }
}

async function getActiveTheme(req, res, next) {
  try {
    let settingDoc = await Setting.findOne({ key: "active_theme" });
    if (!settingDoc) {
      settingDoc = await Setting.create({ key: "active_theme", value: { theme: "boutique" } });
    }
    let current = settingDoc.value?.theme;
    if (!current || current === "diwali" || current === "christmas") {
      settingDoc.value = { theme: "boutique" };
      await settingDoc.save();
      current = "boutique";
    }
    res.json({ activeTheme: current });
  } catch (err) {
    next(err);
  }
}

async function updateActiveTheme(req, res, next) {
  try {
    const { theme } = req.body;
    if (!theme) {
      return res.status(400).json({ error: "Theme string is required." });
    }
    const safeTheme = theme === "christmas" || theme === "diwali" ? "boutique" : theme;

    const settingDoc = await Setting.findOneAndUpdate(
      { key: "active_theme" },
      { value: { theme: safeTheme }, updated_at: Date.now() },
      { new: true, upsert: true }
    );

    res.json({ activeTheme: settingDoc.value.theme, message: "Global seasonal theme updated successfully." });
  } catch (err) {
    next(err);
  }
}

async function getCategories(req, res, next) {
  try {
    let settingDoc = await Setting.findOne({ key: "categories" });
    if (!settingDoc) {
      settingDoc = await Setting.create({ key: "categories", value: { list: DEFAULT_CATEGORIES } });
    }
    const list = settingDoc.value?.list;
    res.json({ categories: Array.isArray(list) && list.length > 0 ? list : DEFAULT_CATEGORIES });
  } catch (err) {
    next(err);
  }
}

async function updateCategories(req, res, next) {
  try {
    const { categories } = req.body;
    if (!Array.isArray(categories) || categories.length === 0) {
      return res.status(400).json({ error: "categories must be a non-empty array." });
    }
    const settingDoc = await Setting.findOneAndUpdate(
      { key: "categories" },
      { value: { list: categories }, updated_at: Date.now() },
      { new: true, upsert: true }
    );
    res.json({ categories: settingDoc.value.list, message: "Categories updated successfully." });
  } catch (err) {
    next(err);
  }
}

module.exports = {
  getPaymentSettings,
  updatePaymentSettings,
  getPromoSettings,
  updatePromoSettings,
  getActiveTheme,
  updateActiveTheme,
  getCategories,
  updateCategories,
};

