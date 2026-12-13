const express = require("express");
const {
  getWishlist,
  toggleWishlist,
  syncWishlist,
  removeFromWishlist,
} = require("../controllers/wishlist.controller");
const { requireAuth } = require("../middleware/auth");

const router = express.Router();

router.use(requireAuth);

router.get("/", getWishlist);
router.post("/toggle", toggleWishlist);
router.post("/sync", syncWishlist);
router.delete("/:productId", removeFromWishlist);

module.exports = router;
