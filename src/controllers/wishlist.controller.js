const mongoose = require("mongoose");
const User = require("../models/User");
const Product = require("../models/Product");

async function getWishlist(req, res, next) {
  try {
    const user = await User.findById(req.user.id).select("wishlist");
    if (!user) return res.status(404).json({ error: "User not found." });

    const ids = (user.wishlist || []).map((id) => String(id));
    const products = ids.length > 0
      ? await Product.find({ _id: { $in: ids }, is_active: true }).lean()
      : [];

    const validIds = products.map((p) => String(p._id));
    res.json({ productIds: validIds, count: validIds.length });
  } catch (err) {
    next(err);
  }
}

async function toggleWishlist(req, res, next) {
  try {
    const { productId } = req.body;
    if (!productId || !mongoose.Types.ObjectId.isValid(productId)) {
      return res.status(400).json({ error: "Valid productId is required." });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found." });

    const existingIdx = (user.wishlist || []).findIndex((id) => String(id) === String(productId));
    let wishlisted = false;

    if (existingIdx >= 0) {
      user.wishlist.splice(existingIdx, 1);
      wishlisted = false;
    } else {
      user.wishlist.push(productId);
      wishlisted = true;
    }

    await user.save();
    res.json({
      wishlisted,
      productIds: user.wishlist.map((id) => String(id)),
    });
  } catch (err) {
    next(err);
  }
}

async function syncWishlist(req, res, next) {
  try {
    const { productIds } = req.body;
    if (!Array.isArray(productIds)) {
      return res.status(400).json({ error: "productIds array is required." });
    }

    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found." });

    const currentSet = new Set((user.wishlist || []).map((id) => String(id)));
    for (const pid of productIds) {
      if (mongoose.Types.ObjectId.isValid(pid)) {
        currentSet.add(String(pid));
      }
    }

    user.wishlist = Array.from(currentSet);
    await user.save();

    res.json({
      productIds: user.wishlist.map((id) => String(id)),
    });
  } catch (err) {
    next(err);
  }
}

async function removeFromWishlist(req, res, next) {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user.id);
    if (!user) return res.status(404).json({ error: "User not found." });

    user.wishlist = (user.wishlist || []).filter((id) => String(id) !== String(productId));
    await user.save();

    res.json({
      productIds: user.wishlist.map((id) => String(id)),
    });
  } catch (err) {
    next(err);
  }
}

module.exports = { getWishlist, toggleWishlist, syncWishlist, removeFromWishlist };
