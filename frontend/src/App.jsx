import React, { useState, useEffect, useMemo, lazy, Suspense } from "react";
import {
  ShoppingBag, User, X, Plus, Minus, Trash2,
  ArrowRight, Lock, Edit2, Upload, AlertCircle, Star,
  Clock, RotateCcw, Truck, ShieldCheck, Sliders,
  RefreshCw, FileText, CreditCard, Tag,
  Bell, Sparkles, CheckCircle, Printer, Download,
  Ruler, MessageSquare, Check, Search, Heart, Eye, EyeOff, Gift, Share2
} from "lucide-react";
import ImageCropModal from "./components/ImageCropModal";
import { ProductArt, ProductCard, RatingStars, QuickViewModal } from "./components/ProductComponents";
import { Toast, Nav, MobileBottomNav, Footer } from "./components/StorefrontLayout";
import HomeView from "./components/HomeView";
import { ShopView, SearchResultsView, WishlistView, OrderTrackingPage, AboutView, ContactView } from "./components/ShopAndPages";
import WhatsAppSupportWidget from "./components/WhatsAppBotWidget";
const AdminDashboard = lazy(() => import("./components/AdminDashboard"));
import {
  API_BASE, WHATSAPP_NUMBER, SIZE_GUIDE_CM, DEFAULT_CATEGORIES, SEASONAL_THEMES,
  inr, formatDateTime, discountPct, getImageUrl, calculateEstimatedDelivery,
  isOrderPaid, uploadProofImage, shareProduct
} from "./utils/boutique";

/* -------------------------- Size Guide Modal (CM / Inches) -------------------------- */

function SizeGuideModal({ onClose, activeSize }) {
  return (
    <div className="fixed inset-0 z-50 bg-[#23181C]/75 flex items-center justify-center p-4 backdrop-blur-xs overflow-y-auto">
      <div className="bg-[#FFFBF7] rounded-3xl max-w-2xl w-full p-6 relative border border-[#EAD7DD] shadow-2xl my-8">
        <button onClick={onClose} className="absolute top-4 right-4 text-[#6B5860] hover:text-[#6D1D3A] bg-[#FDF2F4] p-1.5 rounded-full"><X size={18} /></button>

        <div className="flex items-center gap-2.5 mb-1">
          <div className="bg-[#FDF2F4] p-2 rounded-xl text-[#6D1D3A] border border-[#E8CAD4]"><Ruler size={20} /></div>
          <div>
            <h2 className="font-serif text-2xl text-[#4F1229] font-bold">Standard Size Guide &amp; CM Chart</h2>
            <p className="text-[#6B5860] text-xs">All measurements in <b>Centimeters (cm)</b> and Inches (in) for perfect boutique fitting.</p>
          </div>
        </div>

        <div className="mt-5 overflow-x-auto border border-[#EAD7DD] rounded-2xl">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#4F1229] text-[#E7CF93] uppercase tracking-wider text-[11px]">
              <tr>
                <th className="p-3">Size</th>
                <th className="p-3">Bust / Chest (cm)</th>
                <th className="p-3">Waist (cm)</th>
                <th className="p-3">Hip (cm)</th>
                <th className="p-3">Shoulder</th>
                <th className="p-3">Length</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F4E8EC] text-[#23181C] bg-white">
              {Object.entries(SIZE_GUIDE_CM).map(([sz, m]) => (
                <tr key={sz} className={`hover:bg-[#FDF2F4]/60 transition-colors ${activeSize === sz ? "bg-[#FDF2F4] font-bold text-[#6D1D3A]" : ""}`}>
                  <td className="p-3 font-bold flex items-center gap-1">
                    <span className="px-2 py-0.5 rounded bg-[#FFFBF7] text-[#4F1229] border border-[#EAD7DD]">{sz}</span>
                    {activeSize === sz && <span className="text-[10px] bg-[#6D1D3A] text-white px-1.5 py-0.5 rounded font-bold">Selected</span>}
                  </td>
                  <td className="p-3 font-mono">{m.bust}</td>
                  <td className="p-3 font-mono">{m.waist}</td>
                  <td className="p-3 font-mono">{m.hip}</td>
                  <td className="p-3 font-mono">{m.shoulder}</td>
                  <td className="p-3 font-mono text-[#6B5860]">{m.length}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <div className="mt-5 text-center">
          <button onClick={onClose} className="bg-[#6D1D3A] hover:bg-[#55142C] text-white text-xs font-bold uppercase tracking-wider px-7 py-2.5 rounded-full transition-colors">
            Got it, Close Guide
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- Product detail view ------------------------------ */

function SpecRow({ label, value }) {
  const isMissing = !value || value === "Not specified" || value === "";
  return (
    <div
      style={{ borderColor: "var(--theme-border, #EAD7DD)" }}
      className="flex flex-col sm:flex-row sm:items-center justify-between py-2.5 px-3.5 rounded-xl border bg-[#FFFBF7] hover:bg-[var(--theme-surface)] transition-colors"
    >
      <span
        style={{ color: "var(--theme-primary, #6D1D3A)" }}
        className="text-[11px] font-bold uppercase tracking-wider"
      >
        {label}
      </span>
      <span className={`text-xs font-semibold mt-0.5 sm:mt-0 sm:text-right ${isMissing ? "text-[#8C7880] italic" : "text-[#23181C]"}`}>
        {isMissing ? "Standard Boutique Finish" : value}
      </span>
    </div>
  );
}

function ProductDetailView({
  product,
  allProducts = [],
  addToCart,
  setView,
  openProduct,
  onQuickView,
  currentUser,
  isWishlisted = false,
  wishlistIds = [],
  onToggleWishlist,
  onZoomImage,
  showToast,
}) {
  const [size, setSize] = useState(product.sizes && product.sizes[0] ? product.sizes[0] : "Free Size");
  const [qty, setQty] = useState(1);
  const [reviews, setReviews] = useState([]);
  const [showNotifyModal, setShowNotifyModal] = useState(false);
  const [showReviewModal, setShowReviewModal] = useState(false);
  const [editingReview, setEditingReview] = useState(null);
  const [showSizeGuide, setShowSizeGuide] = useState(false);
  const [productInfoTab, setProductInfoTab] = useState("all");
  const [sharedOk, setSharedOk] = useState(false);

  const pct = discountPct(product.price, product.mrp);
  const savings = Number(product.mrp) > Number(product.price) ? Number(product.mrp) - Number(product.price) : 0;
  const delivery = calculateEstimatedDelivery();
  const isOutOfStock = product.status === "Out of Stock" || product.stock <= 0 || product.status === "Unavailable";

  const similarProducts = useMemo(() => {
    const pid = String(product.id || product._id || "");
    const tokenize = (str) =>
      String(str || "")
        .toLowerCase()
        .split(/[\s,&/•-]+/)
        .filter((w) => w.length > 2 && !["and", "with", "the", "for", "not", "specified"].includes(w));

    const baseColors = new Set(tokenize(product.color));
    const basePatterns = new Set(tokenize(`${product.pattern || ""} ${product.style || ""}`));
    const baseFabrics = new Set(tokenize(product.fabric));

    const scored = (allProducts || [])
      .filter((item) => String(item.id || item._id || "") !== pid)
      .map((item) => {
        let score = 0;
        const reasons = [];
        if (item.category && product.category && item.category === product.category) {
          score += 5;
          reasons.push(`Similar ${item.category}`);
        }
        const colorOverlap = tokenize(item.color).filter((w) => baseColors.has(w));
        if (colorOverlap.length > 0) {
          score += colorOverlap.length * 4;
          reasons.unshift("Same Color");
        }
        const patternOverlap = tokenize(`${item.pattern || ""} ${item.style || ""}`).filter((w) => basePatterns.has(w));
        if (patternOverlap.length > 0) {
          score += patternOverlap.length * 3;
          reasons.unshift("Same Pattern");
        }
        const fabricOverlap = tokenize(item.fabric).filter((w) => baseFabrics.has(w));
        if (fabricOverlap.length > 0) {
          score += fabricOverlap.length * 2;
        }
        return { item, score, reason: reasons.slice(0, 2).join(" • ") || "Recommended Style" };
      })
      .sort((a, b) => b.score - a.score);

    return scored.slice(0, 6);
  }, [allProducts, product]);

  useEffect(() => {
    fetchReviews();
  }, [product.id]);

  const fetchReviews = async () => {
    try {
      const res = await fetch(`${API_BASE}/reviews/product/${product.id}`);
      const data = await res.json();
      if (res.ok) setReviews(data.reviews || []);
    } catch (e) {
      console.error("Error fetching reviews:", e);
    }
  };

  const displayReviews = useMemo(() => {
    if (reviews && reviews.length > 0) return reviews;
    return [
      {
        _id: "default-1",
        user_name: "Priya Sharma",
        created_at: new Date(Date.now() - 86400000 * 3).toISOString(),
        rating: 5,
        comment: "Absolutely stunning quality fabric! The stitching and finish exceeded my expectations. Will definitely order again from Uma's."
      },
      {
        _id: "default-2",
        user_name: "Ananya R.",
        created_at: new Date(Date.now() - 86400000 * 7).toISOString(),
        rating: 5,
        comment: "Super fast delivery and elegant boutique packaging. The color is exactly as shown in the picture!"
      }
    ];
  }, [reviews]);

  return (
    <div style={{ backgroundColor: "var(--theme-page-bg, #FFFBF7)" }} className="min-h-[75vh] py-8 sm:py-10 px-4 sm:px-6 transition-colors">
      <div className="max-w-6xl mx-auto">
        {/* Clean Breadcrumb Bar */}
        <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
          <div className="flex items-center gap-2 text-xs text-[#6B5860]">
            <button onClick={() => setView("home")} className="hover:underline font-medium">Home</button>
            <span>/</span>
            <button onClick={() => setView("shop")} className="hover:underline font-medium">Shop</button>
            <span>/</span>
            <span style={{ color: "var(--theme-primary, #6D1D3A)" }} className="font-bold truncate max-w-[200px] sm:max-w-xs">
              {product.name}
            </span>
          </div>
          <button
            onClick={() => setView("shop")}
            style={{ color: "var(--theme-primary, #6D1D3A)", borderColor: "var(--theme-border, #EAD7DD)" }}
            className="text-xs font-bold uppercase tracking-wider bg-white border px-4 py-1.5 rounded-full hover:bg-[var(--theme-surface)] transition-colors"
          >
            ← Back to Shop
          </button>
        </div>

        <div className="grid lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          {/* Left: Interactive Zoomable Studio Image */}
          <div className="lg:col-span-5 space-y-3">
            <div
              onClick={() => product.imageUrl && onZoomImage?.(product.imageUrl)}
              style={{ borderColor: "var(--theme-border, #EAD7DD)" }}
              className="relative rounded-3xl overflow-hidden border shadow-lg cursor-zoom-in group bg-white p-2"
            >
              <ProductArt
                category={product.category}
                tag={product.tag}
                status={product.status}
                imageUrl={product.imageUrl}
                size="h-[300px] sm:h-[440px] lg:h-[480px]"
                discountPercent={pct}
              />
              {/* Floating Share Button on Main Product Image */}
              <button
                type="button"
                onClick={async (e) => {
                  e.stopPropagation();
                  const ok = await shareProduct(product, showToast);
                  if (ok) {
                    setSharedOk(true);
                    setTimeout(() => setSharedOk(false), 1800);
                  }
                }}
                aria-label="Share Product"
                title="Share Product"
                style={sharedOk ? { backgroundColor: "#059669", color: "#fff" } : { color: "var(--theme-primary, #6D1D3A)" }}
                className="absolute top-5 right-5 z-20 bg-white/95 border border-[#EAD7DD] px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider hover:scale-105 transition-all"
              >
                {sharedOk ? <Check size={13} /> : <Share2 size={13} />}
                <span>{sharedOk ? "Copied" : "Share"}</span>
              </button>
              {product.imageUrl && (
                <span className="absolute bottom-5 right-5 bg-white/95 text-[#23181C] border border-[#EAD7DD] text-[10px] font-bold uppercase tracking-wider px-3 py-1.5 rounded-full shadow-md flex items-center gap-1.5">
                  <Search size={12} /> Tap to Zoom
                </span>
              )}
            </div>

            {/* Trust Micro-Cards under Photo */}
            <div className="grid grid-cols-3 gap-2 text-[11px] text-center">
              <div style={{ backgroundColor: "var(--theme-surface, #FDF2F4)", borderColor: "var(--theme-border, #EAD7DD)" }} className="border rounded-xl p-2.5">
                <ShieldCheck size={15} style={{ color: "var(--theme-primary)" }} className="mx-auto mb-1" />
                <span className="font-semibold text-[#23181C] block">100% Authentic</span>
              </div>
              <div style={{ backgroundColor: "var(--theme-surface, #FDF2F4)", borderColor: "var(--theme-border, #EAD7DD)" }} className="border rounded-xl p-2.5">
                <Truck size={15} style={{ color: "var(--theme-primary)" }} className="mx-auto mb-1" />
                <span className="font-semibold text-[#23181C] block">Free Pan-India</span>
              </div>
              <div style={{ backgroundColor: "var(--theme-surface, #FDF2F4)", borderColor: "var(--theme-border, #EAD7DD)" }} className="border rounded-xl p-2.5">
                <RotateCcw size={15} style={{ color: "var(--theme-primary)" }} className="mx-auto mb-1" />
                <span className="font-semibold text-[#23181C] block">7-Day Returns</span>
              </div>
            </div>
          </div>

          {/* Right: Purchase & Detailed Product Summary */}
          <div className="lg:col-span-7 bg-white border rounded-3xl p-4 sm:p-8 shadow-sm space-y-4 sm:space-y-5" style={{ borderColor: "var(--theme-border, #EAD7DD)" }}>
            <div className="flex flex-wrap items-center justify-between gap-2">
              <span
                style={{ backgroundColor: "var(--theme-surface, #FDF2F4)", color: "var(--theme-primary, #6D1D3A)" }}
                className="text-[11px] tracking-[0.2em] uppercase font-bold px-3.5 py-1 rounded-full"
              >
                {product.category}
              </span>
              <span className={`text-[11px] font-bold px-3 py-1 rounded-full ${isOutOfStock ? "bg-rose-100 text-rose-800" : "bg-emerald-50 text-emerald-700 border border-emerald-200"}`}>
                {isOutOfStock ? "Out of Stock" : `In Stock • Dispatch in ${delivery.timeframe}`}
              </span>
            </div>

            <div>
              <h1 style={{ color: "var(--theme-primary-dark, #4F1229)" }} className="font-serif text-3xl sm:text-4xl font-bold leading-tight">
                {product.name}
              </h1>
              <div className="mt-2.5 flex items-center gap-3">
                <RatingStars rating={product.avgRating || 4.8} numReviews={product.numReviews || 12} size={15} />
                <span className="text-xs text-[#6B5860]">• Verified Boutique Craftsmanship</span>
              </div>
            </div>

            {/* Price & Instant Savings Card */}
            <div
              style={{ backgroundColor: "var(--theme-surface, #FDF2F4)", borderColor: "var(--theme-border, #EAD7DD)" }}
              className="border rounded-2xl p-4 flex flex-wrap items-center justify-between gap-3"
            >
              <div>
                <span className="text-[10px] uppercase tracking-wider font-bold text-[#6B5860] block">Boutique Price (Inclusive of All Taxes)</span>
                <div className="flex items-baseline gap-3 mt-0.5">
                  <span style={{ color: "var(--theme-primary-dark, #4F1229)" }} className="text-3xl font-serif font-extrabold">
                    {inr(product.price)}
                  </span>
                  {pct > 0 && <span className="text-[#8C7880] text-sm line-through">{inr(product.mrp)}</span>}
                </div>
              </div>
              {pct > 0 && (
                <div className="text-right">
                  <span className="bg-emerald-600 text-white text-xs font-extrabold px-3 py-1 rounded-full inline-block shadow-2xs">
                    SAVE {inr(savings)} ({pct}% OFF)
                  </span>
                </div>
              )}
            </div>

            {/* Key Quick Specs Strip */}
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
              {[
                ["Fabric", product.fabric || "Pure Heritage Blend"],
                ["Color", product.color || "Signature Shade"],
                ["Occasion", product.occasion || "Festive & Casual"],
                ["Fit", product.fit || "Tailored Comfort"],
              ].map(([k, v]) => (
                <div key={k} className="bg-[#FFFBF7] border border-[#EAD7DD] rounded-xl p-2.5">
                  <div className="text-[10px] uppercase tracking-wider text-[#6B5860] font-bold">{k}</div>
                  <div className="font-semibold text-[#23181C] truncate mt-0.5" title={v}>{v}</div>
                </div>
              ))}
            </div>

            {/* Short Narrative Intro */}
            <p className="text-[#4A383F] text-sm leading-relaxed">
              {product.desc || product.description || "Discover this exquisite boutique design, handpicked for exceptional finish and celebration styling."}
            </p>

            {/* Estimated Delivery Information Box */}
            <div className="bg-emerald-50/70 border border-emerald-200 rounded-2xl p-4">
              <div className="flex items-center gap-2 text-emerald-800 font-bold text-xs uppercase tracking-wider mb-1">
                <Truck size={15} /> Estimated Express Delivery
              </div>
              <div className="text-[#23181C] text-sm font-medium">
                Arriving by <span className="text-emerald-800 font-bold">{delivery.weekday}, {delivery.dateStr}</span>
              </div>
            </div>

            {/* Size Selector + Size Guide */}
            {product.sizes && product.sizes.length > 0 && (
              <div>
                <div className="flex items-center justify-between mb-2">
                  <div className="text-xs tracking-widest uppercase font-bold text-[#4F1229]">Select Size</div>
                  <button
                    onClick={() => setShowSizeGuide(true)}
                    style={{ color: "var(--theme-primary, #6D1D3A)" }}
                    className="text-xs font-bold underline flex items-center gap-1 hover:opacity-80"
                  >
                    <Ruler size={13} /> Size Guide (cm / inches)
                  </button>
                </div>
                <div className="flex gap-2 flex-wrap">
                  {product.sizes.map((s) => (
                    <button
                      key={s}
                      onClick={() => setSize(s)}
                      style={
                        size === s
                          ? { backgroundColor: "var(--theme-primary, #6D1D3A)", borderColor: "var(--theme-primary, #6D1D3A)", color: "#fff" }
                          : { borderColor: "var(--theme-border, #EAD7DD)" }
                      }
                      className={`px-4 py-2 rounded-xl border text-sm font-bold transition-all ${size === s ? "shadow-sm scale-105" : "bg-white text-[#23181C] hover:bg-[var(--theme-surface)]"}`}
                    >
                      {s}
                    </button>
                  ))}
                </div>

                {SIZE_GUIDE_CM[size] && (
                  <div
                    style={{ backgroundColor: "var(--theme-surface, #FDF2F4)", borderColor: "var(--theme-border, #EAD7DD)" }}
                    className="mt-3 border rounded-xl p-3 text-xs text-[#23181C]"
                  >
                    <div className="font-bold flex items-center justify-between mb-1" style={{ color: "var(--theme-primary)" }}>
                      <span>Measurements for Size <b>{size}</b></span>
                      <span className="text-[10px] bg-white px-2 py-0.5 rounded-full border border-[#EAD7DD]">Centimeters</span>
                    </div>
                    <div className="grid grid-cols-3 gap-2 font-mono text-[11px] text-[#4A383F]">
                      <div><b>Bust:</b> {SIZE_GUIDE_CM[size].bust}</div>
                      <div><b>Waist:</b> {SIZE_GUIDE_CM[size].waist}</div>
                      <div><b>Hip:</b> {SIZE_GUIDE_CM[size].hip}</div>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* Quantity & Action Buttons */}
            <div className="pt-1 space-y-4">
              <div className="flex items-center gap-4">
                <span className="text-xs tracking-widest uppercase font-bold text-[#4F1229]">Quantity</span>
                <div className="flex items-center gap-3 border border-[#EAD7DD] rounded-full px-3 py-1 bg-[#FFFBF7]">
                  <button onClick={() => setQty((q) => Math.max(1, q - 1))} className="p-1.5 text-[#4A383F]" disabled={isOutOfStock}><Minus size={14} /></button>
                  <span className="w-6 text-center text-sm font-bold">{qty}</span>
                  <button onClick={() => setQty((q) => Math.min(product.stock || 99, q + 1))} className="p-1.5 text-[#4A383F]" disabled={isOutOfStock}><Plus size={14} /></button>
                </div>
                {product.stock <= 5 && product.stock > 0 && (
                  <span className="text-rose-600 text-xs uppercase font-bold">Only {product.stock} Left</span>
                )}
              </div>

              {isOutOfStock ? (
                <button
                  onClick={() => setShowNotifyModal(true)}
                  style={{ backgroundColor: "var(--theme-primary, #6D1D3A)" }}
                  className="w-full sm:w-auto text-white font-bold tracking-wide px-8 py-3.5 rounded-full transition-opacity hover:opacity-90 flex items-center justify-center gap-2"
                >
                  <Bell size={16} /> Notify Me When Available
                </button>
              ) : (
                <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
                  <button
                    onClick={() => addToCart(product, size, qty)}
                    style={{ backgroundColor: "var(--theme-primary, #6D1D3A)" }}
                    className="text-white font-bold tracking-wide px-7 py-3.5 rounded-full hover:opacity-90 transition-opacity shadow-lg flex-1 flex items-center justify-center gap-2 text-sm"
                  >
                    <ShoppingBag size={17} /> Add to Cart
                  </button>
                  <button
                    onClick={() => {
                      addToCart(product, size, qty);
                      setView("checkout");
                    }}
                    style={{ backgroundColor: "var(--theme-accent, #C9A24D)" }}
                    className="text-[#23181C] font-extrabold tracking-wide px-6 py-3.5 rounded-full hover:opacity-90 transition-opacity shadow-md flex items-center justify-center gap-1.5 text-sm"
                  >
                    Buy Now <ArrowRight size={15} />
                  </button>
                  {onToggleWishlist && (
                    <button
                      type="button"
                      onClick={() => onToggleWishlist(product)}
                      style={{ borderColor: "var(--theme-border, #EAD7DD)", color: "var(--theme-primary, #6D1D3A)" }}
                      className={`px-4 py-3.5 rounded-full border font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors ${
                        isWishlisted ? "bg-[var(--theme-surface)]" : "bg-white hover:bg-[var(--theme-surface)]"
                      }`}
                    >
                      <Heart size={16} className={isWishlisted ? "fill-current" : ""} />
                      {isWishlisted ? "Saved" : "Save"}
                    </button>
                  )}
                </div>
              )}

              {!isOutOfStock && (
                <button
                  onClick={() => {
                    const fullImg = product.imageUrl
                      ? (product.imageUrl.startsWith("http") ? product.imageUrl : `${window.location.origin}${product.imageUrl}`)
                      : "";
                    const pageUrl = window.location.href;
                    const lines = [
                      `*🛍️ PRODUCT INQUIRY - Uma's Fashion Boutique*`,
                      `✨ *Item:* ${product.name}`,
                      `🏷️ *Category:* ${product.category || "Fashion"}`,
                      `💰 *Price:* ₹${product.price}${product.mrp ? ` (MRP: ₹${product.mrp})` : ""}`,
                      `📏 *Selected Size:* ${size || "Free Size"}`,
                      fullImg ? `🖼️ *Product Photo:* ${fullImg}` : "",
                      `🔗 *Link:* ${pageUrl}`,
                      `Hi Uma's Fashion, could you confirm availability & fabric details for size ${size || "Free Size"}?`
                    ].filter(Boolean).join("\n");
                    window.open(`https://wa.me/91${WHATSAPP_NUMBER}?text=${encodeURIComponent(lines)}`, "_blank", "noopener,noreferrer");
                  }}
                  className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold px-5 py-3 rounded-full transition-colors shadow-xs flex items-center justify-center gap-2 text-xs"
                >
                  <MessageSquare size={15} /> Inquire Directly on WhatsApp (+91 8489943146)
                </button>
              )}
            </div>
          </div>
        </div>

        {/* ==================== DETAILED DESCRIPTION & SPECIFICATIONS ==================== */}
        <div className="mt-12 border-t pt-8" style={{ borderColor: "var(--theme-border, #EAD7DD)" }}>
          <div className="flex items-center gap-2 overflow-x-auto pb-3 mb-6 scrollbar-hide border-b" style={{ borderColor: "var(--theme-border, #EAD7DD)" }}>
            {[
              { id: "all", label: "Overview & Complete Specs", icon: FileText },
              { id: "description", label: "Description & Craft", icon: Sparkles },
              { id: "details", label: "Garment Details", icon: Tag },
              { id: "specifications", label: "Fabric & Care Specs", icon: Sliders },
            ].map((tab) => {
              const Icon = tab.icon;
              const active = productInfoTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  onClick={() => setProductInfoTab(tab.id)}
                  style={
                    active
                      ? { backgroundColor: "var(--theme-primary, #6D1D3A)", color: "#fff" }
                      : { borderColor: "var(--theme-border, #EAD7DD)" }
                  }
                  className={`flex items-center gap-2 px-4 py-2 rounded-full text-xs font-bold uppercase tracking-wider transition-all whitespace-nowrap ${
                    active ? "shadow-sm" : "bg-white text-[#4A383F] border hover:bg-[var(--theme-surface)]"
                  }`}
                >
                  <Icon size={14} />
                  <span>{tab.label}</span>
                </button>
              );
            })}
          </div>

          <div className="space-y-6">
            {/* 1. DESCRIPTION & STYLING NOTES */}
            {(productInfoTab === "all" || productInfoTab === "description") && (
              <div style={{ borderColor: "var(--theme-border, #EAD7DD)" }} className="bg-white border rounded-3xl p-6 sm:p-8 shadow-xs">
                <div className="flex items-center justify-between pb-3 mb-4 border-b border-[#F3E6EB]">
                  <div className="flex items-center gap-3">
                    <span style={{ backgroundColor: "var(--theme-surface)", color: "var(--theme-primary)" }} className="p-2.5 rounded-xl">
                      <Sparkles size={18} />
                    </span>
                    <div>
                      <h3 style={{ color: "var(--theme-primary-dark, #4F1229)" }} className="font-serif text-xl font-bold">
                        Description &amp; Craftsmanship
                      </h3>
                      <p className="text-xs text-[#6B5860]">Artisanal heritage details, weave notes, and styling guidance</p>
                    </div>
                  </div>
                </div>

                <p className="bg-[#FFFBF7] p-4 rounded-2xl border border-[#EAD7DD] text-[#23181C] text-sm leading-relaxed mb-5">
                  {product.description || product.desc || "Thoughtfully crafted in our signature women's fashion studio for radiant elegance, all-day comfort, and timeless draping."}
                </p>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div style={{ backgroundColor: "var(--theme-surface, #FDF2F4)", borderColor: "var(--theme-border, #EAD7DD)" }} className="p-4 rounded-2xl border">
                    <div style={{ color: "var(--theme-primary)" }} className="text-[10px] uppercase tracking-wider font-extrabold mb-1">
                      Pattern &amp; Palette
                    </div>
                    <div className="text-xs text-[#23181C] leading-relaxed">
                      {product.pattern && product.pattern !== "Not specified"
                        ? `${product.pattern} showcased in an authentic ${product.color || "boutique"} shade.`
                        : "Handcrafted artisan finish with fine boutique detailing."}
                    </div>
                  </div>
                  <div style={{ backgroundColor: "var(--theme-surface, #FDF2F4)", borderColor: "var(--theme-border, #EAD7DD)" }} className="p-4 rounded-2xl border">
                    <div style={{ color: "var(--theme-primary)" }} className="text-[10px] uppercase tracking-wider font-extrabold mb-1">
                      Style &amp; Silhouette
                    </div>
                    <div className="text-xs text-[#23181C] leading-relaxed">
                      {product.style && product.style !== "Not specified"
                        ? `${product.style} silhouette designed for graceful drape & movement.`
                        : "Fluid editorial silhouette tailored for effortless elegance."}
                    </div>
                  </div>
                  <div style={{ backgroundColor: "var(--theme-surface, #FDF2F4)", borderColor: "var(--theme-border, #EAD7DD)" }} className="p-4 rounded-2xl border">
                    <div style={{ color: "var(--theme-primary)" }} className="text-[10px] uppercase tracking-wider font-extrabold mb-1">
                      Ideal Occasions
                    </div>
                    <div className="text-xs text-[#23181C] leading-relaxed">
                      {product.occasion && product.occasion !== "Not specified"
                        ? product.occasion
                        : "Weddings, festive celebrations, cultural ceremonies, and special evenings."}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* 2. PRODUCT DETAILS */}
            {(productInfoTab === "all" || productInfoTab === "details") && (
              <div style={{ borderColor: "var(--theme-border, #EAD7DD)" }} className="bg-white border rounded-3xl p-6 sm:p-8 shadow-xs">
                <div className="flex items-center gap-3 pb-3 mb-4 border-b border-[#F3E6EB]">
                  <span style={{ backgroundColor: "var(--theme-surface)", color: "var(--theme-primary)" }} className="p-2.5 rounded-xl">
                    <Tag size={18} />
                  </span>
                  <div>
                    <h3 style={{ color: "var(--theme-primary-dark, #4F1229)" }} className="font-serif text-xl font-bold">
                      Garment Details
                    </h3>
                    <p className="text-xs text-[#6B5860]">Complete design attributes and tailoring profile</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <SpecRow label="Product Type" value={product.productType || product.category} />
                  <SpecRow label="Category" value={product.category} />
                  <SpecRow label="Style" value={product.style} />
                  <SpecRow label="Pattern" value={product.pattern} />
                  <SpecRow label="Color" value={product.color} />
                  <SpecRow label="Fabric" value={product.fabric} />
                  <SpecRow label="Occasion" value={product.occasion} />
                  <SpecRow label="Fit" value={product.fit} />
                  <SpecRow label="Sleeve Type" value={product.sleeveType} />
                  <SpecRow label="Neck Type" value={product.neckType} />
                </div>
              </div>
            )}

            {/* 3. SPECIFICATIONS & FABRIC CARE */}
            {(productInfoTab === "all" || productInfoTab === "specifications") && (
              <div style={{ borderColor: "var(--theme-border, #EAD7DD)" }} className="bg-white border rounded-3xl p-6 sm:p-8 shadow-xs">
                <div className="flex items-center gap-3 pb-3 mb-4 border-b border-[#F3E6EB]">
                  <span style={{ backgroundColor: "var(--theme-surface)", color: "var(--theme-primary)" }} className="p-2.5 rounded-xl">
                    <Sliders size={18} />
                  </span>
                  <div>
                    <h3 style={{ color: "var(--theme-primary-dark, #4F1229)" }} className="font-serif text-xl font-bold">
                      Specifications &amp; Wash Care
                    </h3>
                    <p className="text-xs text-[#6B5860]">Technical fabric parameters, available sizes, and maintenance care</p>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
                  <SpecRow label="Available Sizes" value={product.sizes && product.sizes.length > 0 ? product.sizes.join(", ") : "Free Size"} />
                  <SpecRow label="Material / Fabric" value={product.fabric} />
                  <SpecRow label="Colorway" value={product.color} />
                  <SpecRow label="Weave / Pattern" value={product.pattern} />
                  <SpecRow label="Sleeve Detail" value={product.sleeveType} />
                  <SpecRow label="Neckline" value={product.neckType} />
                  <SpecRow label="Fit Profile" value={product.fit} />
                  <SpecRow label="Care Instructions" value={product.careInstructions || "Dry Clean recommended for silk weaves; cold gentle wash for cottons"} />
                  <div className="sm:col-span-2">
                    <SpecRow label="Additional Specifications" value={product.otherSpecifications || "Quality inspected & packed cleanly at Uma's Fashion & Boutique studio"} />
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* ==================== SIMILAR STYLES & MATCHING COLOR / PATTERN (AMAZON-STYLE) ==================== */}
        {similarProducts.length > 0 && (
          <div className="mt-14 border-t pt-10" style={{ borderColor: "var(--theme-border, #EAD7DD)" }}>
            <div className="flex flex-wrap items-end justify-between gap-3 mb-6">
              <div>
                <span
                  style={{ color: "var(--theme-primary, #6D1D3A)" }}
                  className="text-[11px] uppercase tracking-[0.22em] font-bold block"
                >
                  Compare Similar Items
                </span>
                <h2 style={{ color: "var(--theme-primary-dark, #4F1229)" }} className="font-serif text-2xl sm:text-3xl font-bold mt-0.5">
                  Similar Styles, Colors &amp; Patterns
                </h2>
              </div>
              <button
                type="button"
                onClick={() => setView("shop")}
                style={{ color: "var(--theme-primary, #6D1D3A)" }}
                className="text-xs font-bold uppercase tracking-wider hover:underline flex items-center gap-1"
              >
                Explore All <ArrowRight size={14} />
              </button>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-3.5 sm:gap-5">
              {similarProducts.slice(0, 4).map(({ item, reason }) => (
                <div key={item.id || item._id} className="flex flex-col gap-1.5">
                  <span
                    style={{ backgroundColor: "var(--theme-surface, #FDF2F4)", color: "var(--theme-primary, #6D1D3A)", borderColor: "var(--theme-border, #EAD7DD)" }}
                    className="text-[10px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full border w-fit truncate max-w-full"
                  >
                    {reason}
                  </span>
                  <ProductCard
                    product={item}
                    onOpen={(p) => {
                      openProduct?.(p);
                      window.scrollTo({ top: 0, behavior: "smooth" });
                    }}
                    onQuickView={onQuickView}
                    onAddToCart={addToCart}
                    isWishlisted={wishlistIds.includes(String(item.id || item._id))}
                    onToggleWishlist={onToggleWishlist}
                  />
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Customer Reviews Section */}
        <div className="mt-14 border-t pt-10" style={{ borderColor: "var(--theme-border, #EAD7DD)" }}>
          <div className="flex flex-wrap items-center justify-between gap-3 mb-6">
            <h2 style={{ color: "var(--theme-primary-dark, #4F1229)" }} className="font-serif text-2xl sm:text-3xl font-bold">
              Customer Ratings &amp; Verified Reviews
            </h2>
            {currentUser && (
              <button
                onClick={() => setShowReviewModal(true)}
                style={{ backgroundColor: "var(--theme-primary, #6D1D3A)" }}
                className="text-white text-xs font-bold uppercase tracking-wider px-5 py-2.5 rounded-full hover:opacity-90"
              >
                Write a Review
              </button>
            )}
          </div>

          <div className="grid md:grid-cols-2 gap-4">
            {displayReviews.map((rev) => (
              <div key={rev._id} style={{ borderColor: "var(--theme-border, #EAD7DD)" }} className="bg-white border rounded-2xl p-5 shadow-2xs">
                <div className="flex items-center justify-between mb-2">
                  <span className="font-bold text-[#23181C] text-sm flex items-center gap-2">
                    {rev.user_name}
                    <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] px-2 py-0.5 rounded-full font-bold uppercase">Verified Buyer</span>
                  </span>
                  <div className="flex items-center gap-2">
                    <span className="text-xs text-[#6B5860]">{formatDateTime(rev.created_at)}</span>
                    {currentUser && rev.user_id && rev.user_id === currentUser._id && (
                      <button
                        onClick={() => { setEditingReview(rev); setShowReviewModal(true); }}
                        style={{ color: "var(--theme-primary)", borderColor: "var(--theme-border)" }}
                        className="text-xs border px-2 py-0.5 rounded-full flex items-center gap-1"
                      >
                        <Edit2 size={11} /> Edit
                      </button>
                    )}
                  </div>
                </div>
                <div className="mb-2">
                  <RatingStars rating={rev.rating} size={14} />
                </div>
                <p className="text-[#4A383F] text-sm leading-relaxed">{rev.comment}</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {showSizeGuide && <SizeGuideModal onClose={() => setShowSizeGuide(false)} activeSize={size} />}
      {showNotifyModal && <StockNotifyModal product={product} onClose={() => setShowNotifyModal(false)} />}
      {showReviewModal && (
        <WriteReviewModal
          product={product}
          editingReview={editingReview}
          onClose={() => { setShowReviewModal(false); setEditingReview(null); }}
          onSubmitted={fetchReviews}
        />
      )}
    </div>
  );
}

function StockNotifyModal({ product, onClose }) {
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [loading, setLoading] = useState(false);
  const [msg, setMsg] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!email && !phone) return alert("Please enter email or phone number.");
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/notifications/subscribe`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ productId: product.id, email, phone }),
      });
      const data = await res.json();
      if (res.ok) {
        setMsg(data.message);
      } else {
        alert(data.error || "Failed to subscribe.");
      }
    } catch (err) {
      alert("Error subscribing.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/75 flex items-center justify-center p-4">
      <div className="bg-white rounded-md max-w-md w-full p-6 relative border border-stone-200 shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-stone-400 hover:text-stone-700"><X size={18} /></button>
        <h2 className="font-serif text-xl text-stone-900 mb-2">Back in Stock Notification</h2>
        <p className="text-stone-500 text-xs mb-4">We will notify you immediately when <b>{product.name}</b> is restocked.</p>

        {msg ? (
          <div className="bg-emerald-50 text-emerald-800 p-4 rounded-md text-sm border border-emerald-200 text-center">
            {msg}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Email Address</label>
              <input type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="your@email.com" className="w-full border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-amber-500" />
            </div>
            <div>
              <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Phone Number (SMS)</label>
              <input type="tel" value={phone} onChange={(e) => setPhone(e.target.value)} placeholder="10 digit phone number" className="w-full border border-stone-300 rounded-md px-3 py-2 text-sm focus:outline-none focus:border-amber-500" />
            </div>
            <button type="submit" disabled={loading} className="w-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-medium py-2.5 rounded-full text-sm">
              {loading ? "Submitting…" : "Notify Me"}
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* -------------------------- Write Review Modal -------------------------- */

function WriteReviewModal({ product, editingReview, onClose, onSubmitted }) {
  const [rating, setRating] = useState(editingReview?.rating || 5);
  const [comment, setComment] = useState(editingReview?.comment || "");
  const [loading, setLoading] = useState(false);

  const isEdit = Boolean(editingReview?._id);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    const token = localStorage.getItem("umas:token");
    const url = isEdit ? `${API_BASE}/reviews/${editingReview._id}` : `${API_BASE}/reviews`;
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(isEdit ? { rating, comment } : { productId: product?.id, rating, comment }),
      });
      const data = await res.json();
      if (res.ok) {
        alert(isEdit ? "Review updated successfully!" : "Thank you! Your review has been submitted.");
        if (onSubmitted) onSubmitted();
        onClose();
      } else {
        alert(data.error || "Failed to save review.");
      }
    } catch (err) {
      alert("Error saving review.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-stone-950/75 flex items-center justify-center p-4">
      <div className="bg-white rounded-md max-w-md w-full p-6 relative border border-stone-200 shadow-2xl">
        <button onClick={onClose} className="absolute top-4 right-4 text-stone-400 hover:text-stone-700"><X size={18} /></button>
        <h2 className="font-serif text-xl text-stone-900 mb-1">{isEdit ? "Edit Your Review" : "Write a Review"}</h2>
        <p className="text-stone-500 text-xs mb-4">{isEdit ? "Update your rating & comments below." : `Share your feedback for ${product?.name || "this product"}`}</p>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs uppercase tracking-wider text-stone-600 mb-1">Rating</label>
            <div className="flex gap-2">
              {[1, 2, 3, 4, 5].map((star) => (
                <button type="button" key={star} onClick={() => setRating(star)} className="text-2xl focus:outline-none">
                  <Star className={star <= rating ? "fill-amber-400 text-amber-400" : "text-stone-300"} size={24} />
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs uppercase tracking-wider text-stone-700 font-bold mb-1">Review Comments</label>
            <textarea
              rows={4}
              value={comment}
              onChange={(e) => setComment(e.target.value)}
              placeholder="Tell us about the fabric, fit, and overall quality..."
              className="w-full bg-white text-stone-900 border border-stone-300 rounded-md p-3 text-sm focus:outline-none focus:border-amber-500 placeholder:text-stone-400 shadow-sm"
              style={{ color: "#1c1917", backgroundColor: "#ffffff" }}
            />
          </div>

          <button type="submit" disabled={loading} className="w-full bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold py-2.5 rounded-full text-sm shadow-md transition-all">
            {loading ? "Saving…" : (isEdit ? "Update Review" : "Submit Review")}
          </button>
        </form>
      </div>
    </div>
  );
}

/* -------------------------- Admin Product Form Modal -------------------------- */

function ProductFormModal({ product, onClose, onSave, categories = DEFAULT_CATEGORIES }) {
  const [form, setForm] = useState({
    id: product?.id || null,
    name: product?.name || "",
    category: product?.category || (categories[0] || "Sarees"),
    description: product?.description || product?.desc || "",
    price: product?.price || 1999,
    mrp: product?.mrp || 2999,
    stock: product?.stock !== undefined ? product.stock : 50,
    lowStockThreshold: product?.lowStockThreshold || 5,
    status: product?.status || "Available",
    tag: product?.tag || "",
    avgRating: product?.avgRating !== undefined ? product.avgRating : 4.5,
    numReviews: product?.numReviews !== undefined ? product.numReviews : 12,
    sizes: product?.sizes && product.sizes.length > 0 ? product.sizes : ["Free Size"],
    sizePrices: product?.sizePrices || product?.size_prices || {},
    imageUrl: product?.imageUrl || "",
    productType: product?.productType || product?.product_type || "",
    style: product?.style || "",
    pattern: product?.pattern || "",
    color: product?.color || "",
    fabric: product?.fabric || "",
    occasion: product?.occasion || "",
    fit: product?.fit || "",
    sleeveType: product?.sleeveType || product?.sleeve_type || "",
    neckType: product?.neckType || product?.neck_type || "",
    careInstructions: product?.careInstructions || product?.care_instructions || "",
    otherSpecifications: product?.otherSpecifications || product?.other_specifications || "",
  });

  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [cropFile, setCropFile] = useState(null);

  const ALL_SIZES = ["Free Size", "XS", "S", "M", "L", "XL", "XXL"];

  const handleSizeToggle = (sz) => {
    setForm((prev) => {
      const exists = prev.sizes.includes(sz);
      const newSizes = exists ? prev.sizes.filter((s) => s !== sz) : [...prev.sizes, sz];
      const newPrices = { ...prev.sizePrices };
      if (exists) {
        delete newPrices[sz];
      } else {
        newPrices[sz] = prev.price;
      }
      return { ...prev, sizes: newSizes, sizePrices: newPrices };
    });
  };

  const handleSizePriceChange = (sz, val) => {
    const num = parseFloat(val) || 0;
    setForm((prev) => ({
      ...prev,
      sizePrices: {
        ...prev.sizePrices,
        [sz]: num,
      },
    }));
  };

  const [imageMode, setImageMode] = useState(form.imageUrl && form.imageUrl.startsWith("http") ? "url" : "upload");

  const handleFileSelect = (e) => {
    const file = e.target.files?.[0];
    if (file) {
      setCropFile(file);
    }
  };

  const handleDirectUpload = async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const token = localStorage.getItem("umas:token");
    const formData = new FormData();
    formData.append("image", file);

    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.imageUrl) {
        setForm((prev) => ({ ...prev, imageUrl: data.imageUrl }));
      } else {
        alert(data.error || "Failed to upload image.");
      }
    } catch (err) {
      alert("Error uploading image file.");
    } finally {
      setUploading(false);
    }
  };

  const handleCropComplete = async (dataUrl, blob) => {
    setCropFile(null);
    setUploading(true);
    const token = localStorage.getItem("umas:token");
    const formData = new FormData();
    formData.append("image", blob || dataUrl, "product-image.jpg");

    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (res.ok && data.imageUrl) {
        setForm((prev) => ({ ...prev, imageUrl: data.imageUrl }));
      } else {
        alert(data.error || "Failed to upload image.");
      }
    } catch (err) {
      alert("Error uploading image file.");
    } finally {
      setUploading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.name || !form.price || !form.mrp) {
      return alert("Product Name, Base Price, and MRP are required.");
    }
    setSaving(true);
    await onSave(form);
    setSaving(false);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-[95] bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-5">
      {cropFile && (
        <ImageCropModal
          imageSrc={cropFile}
          onCropComplete={handleCropComplete}
          onClose={() => setCropFile(null)}
          title="Crop & Resize Product Image"
        />
      )}
      <div className="bg-white border border-stone-200 text-stone-900 rounded-2xl max-w-3xl w-full max-h-[92vh] flex flex-col shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        {/* Fixed Header */}
        <div className="p-4 sm:p-5 border-b border-[#EAD7DD] flex items-center justify-between shrink-0 bg-[#FDF2F4] rounded-t-2xl">
          <div>
            <span className="text-[10px] font-extrabold uppercase tracking-widest text-[#6D1D3A]">Boutique Product Management</span>
            <h2 className="font-serif text-xl sm:text-2xl text-[#4F1229] font-bold mt-0.5">{form.id ? "Edit Product Details" : "Add New Product"}</h2>
            <p className="text-[#6B5860] text-xs">Update pricing, stock, sizes, description &amp; specifications.</p>
          </div>
          <button onClick={onClose} className="p-2 text-[#6B5860] hover:text-[#6D1D3A] rounded-full hover:bg-white transition-colors">
            <X size={20} />
          </button>
        </div>

        {/* Scrollable Form Body & Sticky Action Footer */}
        <form onSubmit={handleSubmit} className="flex flex-col flex-1 min-h-0 overflow-hidden">
          <div className="p-4 sm:p-6 overflow-y-auto space-y-4 text-xs flex-1" style={{ WebkitOverflowScrolling: "touch" }}>
            <div className="grid sm:grid-cols-2 gap-4">
              <div className="sm:col-span-2">
                <label className="block uppercase tracking-wider text-stone-700 mb-1 font-bold">Product Name *</label>
                <input
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Kanjeevaram Soft Silk Saree"
                  className="w-full bg-white border border-stone-300 rounded-lg p-2.5 text-sm text-stone-900 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-stone-700 mb-1 font-bold">Category *</label>
                <select
                  value={form.category}
                  onChange={(e) => setForm({ ...form, category: e.target.value })}
                  className="w-full bg-white border border-stone-300 rounded-lg p-2.5 text-sm text-stone-900 focus:outline-none focus:border-amber-500"
                >
                  {(categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES).map((c) => (
                    <option key={c} value={c}>{c}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block uppercase tracking-wider text-stone-700 mb-1 font-bold">Product Tag</label>
                <select
                  value={form.tag}
                  onChange={(e) => setForm({ ...form, tag: e.target.value })}
                  className="w-full bg-white border border-stone-300 rounded-lg p-2.5 text-sm text-stone-900 focus:outline-none focus:border-amber-500"
                >
                  <option value="">None</option>
                  <option value="Bestseller">Bestseller</option>
                  <option value="Sale">Sale</option>
                  <option value="New Arrival">New Arrival</option>
                  <option value="Handloom Special">Handloom Special</option>
                  <option value="Bridal Collection">Bridal Collection</option>
                </select>
              </div>

              <div>
                <label className="block uppercase tracking-wider text-stone-700 mb-1 font-bold">Base Selling Price (₹) *</label>
                <input
                  type="number"
                  value={form.price}
                  onChange={(e) => setForm({ ...form, price: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-white border border-stone-300 rounded-lg p-2.5 text-sm text-stone-900 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-stone-700 mb-1 font-bold">MRP Original (₹) *</label>
                <input
                  type="number"
                  value={form.mrp}
                  onChange={(e) => setForm({ ...form, mrp: parseFloat(e.target.value) || 0 })}
                  className="w-full bg-white border border-stone-300 rounded-lg p-2.5 text-sm text-stone-900 focus:outline-none focus:border-amber-500"
                  required
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-stone-700 mb-1 font-bold">Stock Quantity</label>
                <input
                  type="number"
                  value={form.stock}
                  onChange={(e) => setForm({ ...form, stock: parseInt(e.target.value) || 0 })}
                  className="w-full bg-white border border-stone-300 rounded-lg p-2.5 text-sm text-stone-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-stone-700 mb-1 font-bold">Status</label>
                <select
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                  className="w-full bg-white border border-stone-300 rounded-lg p-2.5 text-sm text-stone-900 focus:outline-none focus:border-amber-500"
                >
                  <option value="Available">Available</option>
                  <option value="Coming Soon">Coming Soon</option>
                  <option value="Out of Stock">Out of Stock</option>
                  <option value="Unavailable">Unavailable</option>
                </select>
              </div>

              <div>
                <label className="block uppercase tracking-wider text-stone-700 mb-1 font-bold">Rating (1.0 to 5.0 Stars) ⭐</label>
                <input
                  type="number"
                  step="0.1"
                  min="1"
                  max="5"
                  value={form.avgRating}
                  onChange={(e) => setForm({ ...form, avgRating: parseFloat(e.target.value) || 4.5 })}
                  placeholder="e.g. 4.5"
                  className="w-full bg-white border border-stone-300 rounded-lg p-2.5 text-sm text-stone-900 focus:outline-none focus:border-amber-500"
                />
              </div>

              <div>
                <label className="block uppercase tracking-wider text-stone-700 mb-1 font-bold">Total Reviews Count</label>
                <input
                  type="number"
                  min="0"
                  value={form.numReviews}
                  onChange={(e) => setForm({ ...form, numReviews: parseInt(e.target.value) || 0 })}
                  placeholder="e.g. 12"
                  className="w-full bg-white border border-stone-300 rounded-lg p-2.5 text-sm text-stone-900 focus:outline-none focus:border-amber-500"
                />
              </div>
            </div>

            <div>
              <label className="block uppercase tracking-wider text-stone-700 mb-1 font-bold">Available Sizes</label>
              <div className="flex gap-2 flex-wrap bg-stone-50 p-3 rounded-lg border border-stone-200">
                {ALL_SIZES.map((sz) => (
                  <button
                    key={sz}
                    type="button"
                    onClick={() => handleSizeToggle(sz)}
                    className={`px-3 py-1.5 rounded-md font-medium text-xs border transition-all ${form.sizes.includes(sz) ? "bg-amber-500 text-stone-950 border-amber-500 font-bold" : "bg-white text-stone-700 border-stone-300 hover:border-stone-400"}`}
                  >
                    {sz}
                  </button>
                ))}
              </div>
            </div>

            {/* Size-Based Custom Pricing Matrix */}
            {form.sizes && form.sizes.length > 0 && (
              <div className="bg-stone-50 p-4 rounded-xl border border-stone-200">
                <label className="block uppercase tracking-wider text-amber-900 mb-2 font-bold flex items-center justify-between">
                  <span>Custom Price Rate per Size (M, L, XL, etc.)</span>
                  <span className="text-[10px] text-stone-500 font-normal">Optional: Set specific rates per size</span>
                </label>
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                  {form.sizes.map((sz) => (
                    <div key={sz} className="bg-white p-2.5 rounded-lg border border-stone-200 shadow-xs">
                      <span className="text-amber-800 font-bold block mb-1">Size {sz}</span>
                      <div className="flex items-center gap-1">
                        <span className="text-stone-500 text-xs">₹</span>
                        <input
                          type="number"
                          value={form.sizePrices?.[sz] !== undefined ? form.sizePrices[sz] : form.price}
                          onChange={(e) => handleSizePriceChange(sz, e.target.value)}
                          placeholder={form.price}
                          className="w-full bg-white border border-stone-300 rounded px-2 py-1 text-xs text-stone-900 focus:outline-none focus:border-amber-500"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Section 1: Customer-Friendly Product Description */}
            <div className="bg-amber-500/5 border border-amber-500/20 p-3.5 rounded-xl space-y-1.5">
              <label className="block uppercase tracking-wider text-amber-900 mb-1 font-bold">
                1. Customer-Friendly Product Description
              </label>
              <p className="text-[11px] text-stone-500 mb-1">
                Short, attractive customer-friendly description describing appearance, design, style, and suitable occasions without repeating tabular details.
              </p>
              <textarea
                rows={3}
                value={form.description}
                onChange={(e) => setForm({ ...form, description: e.target.value })}
                placeholder="e.g. Handcrafted pure silk saree with luminous gold zari border, designed to elevate weddings and festive evenings with regal grace..."
                className="w-full bg-white border border-stone-300 rounded-lg p-2.5 text-xs text-stone-900 focus:outline-none focus:border-amber-500"
              />
            </div>

            {/* Section 2: Product Details */}
            <div className="bg-stone-50 border border-stone-200 p-4 rounded-xl space-y-3">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                <span className="uppercase tracking-wider text-stone-900 font-bold text-xs flex items-center gap-1.5">
                  🏷️ 2. Product Details
                </span>
                <span className="text-[10px] text-stone-500">Displays "Not specified" if left blank</span>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div>
                  <label className="block uppercase tracking-wider text-stone-600 mb-1 font-semibold text-[10px]">Product Type</label>
                  <input
                    value={form.productType}
                    onChange={(e) => setForm({ ...form, productType: e.target.value })}
                    placeholder="e.g. Banarasi Saree, Anarkali Set, Lehenga Choli"
                    className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs text-stone-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-stone-600 mb-1 font-semibold text-[10px]">Style</label>
                  <input
                    value={form.style}
                    onChange={(e) => setForm({ ...form, style: e.target.value })}
                    placeholder="e.g. Traditional Heritage, Contemporary, Flared"
                    className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs text-stone-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-stone-600 mb-1 font-semibold text-[10px]">Pattern</label>
                  <input
                    value={form.pattern}
                    onChange={(e) => setForm({ ...form, pattern: e.target.value })}
                    placeholder="e.g. Floral Zari Jaal, Block Print, Sequin Scatter"
                    className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs text-stone-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-stone-600 mb-1 font-semibold text-[10px]">Color</label>
                  <input
                    value={form.color}
                    onChange={(e) => setForm({ ...form, color: e.target.value })}
                    placeholder="e.g. Crimson Red & Gold, Peacock Blue"
                    className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs text-stone-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-stone-600 mb-1 font-semibold text-[10px]">Fabric</label>
                  <input
                    value={form.fabric}
                    onChange={(e) => setForm({ ...form, fabric: e.target.value })}
                    placeholder="e.g. Pure Katan Silk, Georgette, Cotton Rayon"
                    className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs text-stone-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-stone-600 mb-1 font-semibold text-[10px]">Occasion</label>
                  <input
                    value={form.occasion}
                    onChange={(e) => setForm({ ...form, occasion: e.target.value })}
                    placeholder="e.g. Weddings, Bridal Festivities, Casual"
                    className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs text-stone-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-stone-600 mb-1 font-semibold text-[10px]">Fit</label>
                  <input
                    value={form.fit}
                    onChange={(e) => setForm({ ...form, fit: e.target.value })}
                    placeholder="e.g. Classic Draped, Empire Waist Flared, Straight"
                    className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs text-stone-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-stone-600 mb-1 font-semibold text-[10px]">Sleeve Type</label>
                  <input
                    value={form.sleeveType}
                    onChange={(e) => setForm({ ...form, sleeveType: e.target.value })}
                    placeholder="e.g. 3/4th Sleeves, Sleeveless, Blouse Piece Included"
                    className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs text-stone-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block uppercase tracking-wider text-stone-600 mb-1 font-semibold text-[10px]">Neck Type</label>
                  <input
                    value={form.neckType}
                    onChange={(e) => setForm({ ...form, neckType: e.target.value })}
                    placeholder="e.g. Round Neck with Slit, Sweetheart Neck, Customizable Blouse"
                    className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs text-stone-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            {/* Section 3: Product Specifications */}
            <div className="bg-stone-50 border border-stone-200 p-4 rounded-xl space-y-3">
              <div className="flex items-center justify-between border-b border-stone-200 pb-2">
                <span className="uppercase tracking-wider text-stone-900 font-bold text-xs flex items-center gap-1.5">
                  📐 3. Product Specifications (Technical & Care)
                </span>
                <span className="text-[10px] text-stone-500">Care Instructions and Weave Details</span>
              </div>
              <div className="space-y-3 text-xs">
                <div>
                  <label className="block uppercase tracking-wider text-stone-600 mb-1 font-semibold text-[10px]">Care Instructions</label>
                  <input
                    value={form.careInstructions}
                    onChange={(e) => setForm({ ...form, careInstructions: e.target.value })}
                    placeholder="e.g. Strictly Dry Clean Only. Store wrapped in pure muslin cloth."
                    className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs text-stone-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
                <div>
                  <label className="block uppercase tracking-wider text-stone-600 mb-1 font-semibold text-[10px]">Any Other Relevant Specifications</label>
                  <textarea
                    rows={2}
                    value={form.otherSpecifications}
                    onChange={(e) => setForm({ ...form, otherSpecifications: e.target.value })}
                    placeholder="e.g. Weave: Kadwa Jacquard; Zari: Tested Gold Zari; Lining: Attached Butter Crepe"
                    className="w-full bg-white border border-stone-300 rounded-lg p-2 text-xs text-stone-900 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>
            </div>

            <div className="bg-stone-50 p-4 rounded-xl border border-stone-200 space-y-3">
              <div className="flex items-center justify-between">
                <label className="block uppercase tracking-wider text-stone-700 font-bold text-xs">Product Image</label>
                <div className="flex bg-stone-200 p-0.5 rounded-lg text-[11px] font-medium">
                  <button
                    type="button"
                    onClick={() => setImageMode("upload")}
                    className={`px-2.5 py-1 rounded-md transition-all ${imageMode === "upload" ? "bg-white text-amber-700 shadow-xs font-bold" : "text-stone-600 hover:text-stone-900"}`}
                  >
                    Upload File
                  </button>
                  <button
                    type="button"
                    onClick={() => setImageMode("url")}
                    className={`px-2.5 py-1 rounded-md transition-all ${imageMode === "url" ? "bg-white text-amber-700 shadow-xs font-bold" : "text-stone-600 hover:text-stone-900"}`}
                  >
                    Paste URL
                  </button>
                </div>
              </div>

              {imageMode === "upload" ? (
                <div className="flex flex-wrap gap-3 items-center">
                  {form.imageUrl ? (
                    <div className="relative w-16 h-20 rounded-lg overflow-hidden border border-stone-300 bg-stone-100 flex-shrink-0 shadow-xs">
                      <img src={getImageUrl(form.imageUrl)} alt="Preview" className="w-full h-full object-cover" />
                    </div>
                  ) : null}
                  <div className="flex flex-wrap gap-2">
                    <label className="cursor-pointer bg-white hover:bg-amber-50 text-amber-900 font-semibold px-3.5 py-2 rounded-lg border border-amber-300 transition-colors inline-flex items-center gap-1.5 text-xs shadow-xs">
                      <Upload size={14} className="text-amber-600" />
                      <span>{uploading ? "Uploading..." : form.imageUrl ? "Crop & Change Image (HD)" : "Choose & Crop Image (HD)"}</span>
                      <input type="file" accept="image/*" onChange={handleFileSelect} className="hidden" disabled={uploading} />
                    </label>
                    <label className="cursor-pointer bg-stone-100 hover:bg-stone-200 text-stone-700 font-medium px-3.5 py-2 rounded-lg border border-stone-300 transition-colors inline-flex items-center gap-1.5 text-xs">
                      <span>Upload Original (Skip Crop)</span>
                      <input type="file" accept="image/*" onChange={handleDirectUpload} className="hidden" disabled={uploading} />
                    </label>
                  </div>
                </div>
              ) : (
                <div className="space-y-2">
                  <div className="flex gap-2">
                    <input
                      type="url"
                      placeholder="https://example.com/images/saree-hd.jpg (Paste direct image link)"
                      value={form.imageUrl || ""}
                      onChange={(e) => setForm({ ...form, imageUrl: e.target.value.trim() })}
                      className="flex-1 bg-white border border-stone-300 rounded-lg p-2 text-xs text-stone-900 focus:outline-none focus:border-amber-500"
                    />
                    {form.imageUrl && (
                      <button
                        type="button"
                        onClick={() => setForm({ ...form, imageUrl: "" })}
                        className="px-2.5 py-1 text-xs text-rose-600 hover:bg-rose-50 border border-rose-200 rounded-lg"
                      >
                        Clear
                      </button>
                    )}
                  </div>
                  {form.imageUrl && (
                    <div className="flex items-center gap-3 pt-1">
                      <div className="relative w-16 h-20 rounded-lg overflow-hidden border border-stone-300 bg-stone-100 flex-shrink-0 shadow-xs">
                        <img
                          src={getImageUrl(form.imageUrl)}
                          alt="URL Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => { e.target.style.display = 'none'; }}
                        />
                      </div>
                      <span className="text-[11px] text-stone-500">Live preview of pasted image URL</span>
                    </div>
                  )}
                  <p className="text-[10px] text-stone-500">
                    💡 Paste any direct high-res image link from Cloudinary, Imgur, Shopify, Google Drive, or your supplier CDN.
                  </p>
                </div>
              )}
            </div>
          </div>

          {/* Sticky Bottom Action Bar */}
          <div className="p-4 border-t border-[#EAD7DD] shrink-0 bg-[#FFFBF7] rounded-b-2xl flex items-center justify-between gap-3 z-10">
            <span className="text-xs text-[#6B5860] font-medium hidden sm:inline">
              {form.id ? `Editing Product #${String(form.id).slice(-6)}` : "Ready to publish to boutique"}
            </span>
            <div className="flex items-center gap-2.5 ml-auto">
              <button type="button" onClick={onClose} className="px-5 py-2.5 rounded-full text-[#5C4B51] hover:bg-[#FDF2F4] border border-[#EAD7DD] text-xs font-bold transition-colors">
                Cancel
              </button>
              <button type="submit" disabled={saving || uploading} className="bg-[#6D1D3A] hover:bg-[#4F1229] text-white font-extrabold px-7 py-2.5 rounded-full text-xs transition-colors shadow-md">
                {saving ? "Saving Product..." : form.id ? "Update Product" : "Publish Product"}
              </button>
            </div>
          </div>
        </form>
      </div>
    </div>
  );
}

/* ----------------------------------- Cart view ----------------------------------- */

function CartView({ cart, updateQty, removeItem, setView, subtotal }) {
  const totalMrp = cart.reduce((sum, item) => sum + Number(item.mrp || item.price) * item.quantity, 0);
  const savings = Math.max(0, totalMrp - subtotal);

  return (
    <div style={{ backgroundColor: "var(--theme-page-bg, #FFFBF7)" }} className="min-h-[75vh] pt-5 pb-24 sm:py-10 px-3 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto space-y-4 sm:space-y-6">
        <div className="flex items-center justify-between gap-3 bg-white border border-[#EAD7DD] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-xs">
          <div className="min-w-0">
            <span className="text-[10px] uppercase tracking-[0.2em] font-bold text-[#8A5A6B]">Boutique Shopping Bag</span>
            <h1 className="font-serif text-xl sm:text-3xl text-[#4F1229] font-bold mt-0.5 truncate">
              Your Cart ({cart.reduce((s, i) => s + i.quantity, 0)})
            </h1>
          </div>
          <button
            onClick={() => setView("shop")}
            className="inline-flex items-center justify-center px-3.5 sm:px-6 py-2 sm:py-2.5 rounded-full bg-[#FDF2F4] hover:bg-[#6D1D3A] text-[#6D1D3A] hover:text-white border border-[#E8CAD4] text-[10px] sm:text-xs font-bold uppercase tracking-wider transition-colors shrink-0"
          >
            Shop More
          </button>
        </div>

        {cart.length === 0 ? (
          <div className="bg-white border border-[#EAD7DD] rounded-3xl text-center py-14 sm:py-20 px-5 space-y-4 shadow-xs">
            <div className="w-14 h-14 sm:w-16 sm:h-16 rounded-full bg-[#FDF2F4] text-[#6D1D3A] border border-[#E8CAD4] flex items-center justify-center mx-auto">
              <ShoppingBag size={26} />
            </div>
            <h2 className="font-serif text-xl sm:text-2xl text-[#4F1229] font-bold">Your Shopping Bag Is Empty</h2>
            <p className="text-xs sm:text-sm text-[#6B5860] max-w-md mx-auto">
              Explore our curated Kurtis, Kanjivaram Sarees, Bridal Lehengas, and Western Wear to add your favorite styles.
            </p>
            <button
              onClick={() => setView("shop")}
              className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-[#6D1D3A] hover:bg-[#55142C] text-white text-xs font-bold uppercase tracking-wider shadow-md transition-colors"
            >
              Explore Boutique <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 lg:gap-8 items-start">
            <div className="lg:col-span-7 min-w-0 w-full flex flex-col gap-3">
              {cart.map((item) => (
                <div
                  key={item.cartItemId}
                  className="w-full min-w-0 flex flex-row gap-3 sm:gap-4 bg-white border border-[#EAD7DD] rounded-2xl p-3 sm:p-4 shadow-2xs hover:border-[#C9A24D]/70 transition-colors overflow-hidden"
                >
                  <div className="w-20 sm:w-24 shrink-0">
                    <ProductArt category={item.category} imageUrl={item.imageUrl} size="h-24 sm:h-28" showStatusTag={false} />
                  </div>
                  <div className="flex-1 min-w-0 flex flex-col justify-between gap-1.5">
                    <div className="flex items-start justify-between gap-2 min-w-0">
                      <div className="min-w-0 flex-1">
                        <span className="text-[9px] sm:text-[10px] uppercase tracking-widest font-bold text-[#8A5A6B]">{item.category}</span>
                        <div className="font-serif text-sm sm:text-base text-[#23181C] font-bold line-clamp-2 break-words leading-snug">{item.name}</div>
                        <div className="text-[11px] text-[#6B5860] mt-0.5">
                          Size: <strong className="text-[#6D1D3A]">{item.size}</strong>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="text-sm sm:text-base font-bold text-[#6D1D3A]">{inr(item.price * item.quantity)}</div>
                        {Number(item.mrp) > Number(item.price) && (
                          <div className="text-[10px] sm:text-xs text-[#9E8B92] line-through">{inr(item.mrp * item.quantity)}</div>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center justify-between gap-2 pt-1">
                      <div className="flex items-center border border-[#E5D5DA] bg-[#FFFBF7] rounded-full overflow-hidden">
                        <button
                          onClick={() => updateQty(item.cartItemId, Math.max(1, item.quantity - 1))}
                          className="p-1.5 sm:p-2 text-[#6D1D3A] hover:bg-[#FDF2F4]"
                          aria-label="Decrease quantity"
                        >
                          <Minus size={11} />
                        </button>
                        <span className="w-6 sm:w-8 text-center text-xs font-bold text-[#23181C]">{item.quantity}</span>
                        <button
                          onClick={() => updateQty(item.cartItemId, item.quantity + 1)}
                          className="p-1.5 sm:p-2 text-[#6D1D3A] hover:bg-[#FDF2F4]"
                          aria-label="Increase quantity"
                        >
                          <Plus size={11} />
                        </button>
                      </div>
                      <button
                        onClick={() => removeItem(item.cartItemId)}
                        className="text-rose-700 hover:text-rose-800 hover:bg-rose-50 px-2 py-1 rounded-full text-[11px] font-semibold inline-flex items-center gap-1 transition-colors"
                      >
                        <Trash2 size={13} /> Remove
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {/* Order Price Summary */}
            <div className="lg:col-span-5 min-w-0 w-full bg-white border border-[#EAD7DD] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm space-y-3.5 sm:space-y-4">
              <div className="border-b border-[#F4E8EC] pb-2.5">
                <h2 className="font-serif text-lg sm:text-xl text-[#4F1229] font-bold">Order Summary</h2>
                <p className="text-[11px] text-[#6B5860]">Complimentary Pan-India express shipping included</p>
              </div>

              <div className="space-y-2 text-xs sm:text-sm">
                <div className="flex justify-between text-[#5C4B51]">
                  <span>Bag MRP</span>
                  <span>{inr(totalMrp)}</span>
                </div>
                {savings > 0 && (
                  <div className="flex justify-between text-emerald-700 font-semibold">
                    <span>Boutique Savings</span>
                    <span>- {inr(savings)}</span>
                  </div>
                )}
                <div className="flex justify-between text-[#5C4B51]">
                  <span>Shipping Charges</span>
                  <span className="text-emerald-700 font-bold uppercase">FREE</span>
                </div>
              </div>

              <div className="flex justify-between items-baseline font-bold text-[#23181C] text-base sm:text-lg border-t border-[#EAD7DD] pt-3">
                <span>Total Payable</span>
                <span className="text-[#6D1D3A] font-serif text-xl sm:text-2xl">{inr(subtotal)}</span>
              </div>

              <div className="bg-[#FDF2F4] border border-[#E8CAD4] rounded-xl p-2.5 text-[11px] text-[#6D1D3A] flex items-center gap-2">
                <Gift size={14} className="text-[#C9A24D] shrink-0" />
                <span>Free Gift Wrapping &amp; 7-Day Easy Returns included with every order.</span>
              </div>

              <button
                onClick={() => setView("checkout")}
                className="w-full bg-[#6D1D3A] hover:bg-[#55142C] text-white font-bold text-xs uppercase tracking-[0.15em] py-3.5 rounded-full shadow-lg shadow-[#6D1D3A]/20 transition-all flex items-center justify-center gap-2"
              >
                Proceed to Checkout <ArrowRight size={15} />
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------- Checkout view --------------------------------- */

function CheckoutView({ cart, subtotal, currentUser, onOpenAuth, placeOrder, setView }) {
  const [form, setForm] = useState({
    name: currentUser?.name || "",
    phone: currentUser?.phone || "",
    address: currentUser?.address || "",
    city: currentUser?.city || "",
    pincode: currentUser?.pincode || "",
  });
  const [payment, setPayment] = useState("online");
  const [paymentSettings, setPaymentSettings] = useState(null);
  const [placing, setPlacing] = useState(false);

  useEffect(() => {
    if (currentUser) {
      setForm((prev) => ({
        name: prev.name || currentUser.name || "",
        phone: prev.phone || currentUser.phone || "",
        address: prev.address || currentUser.address || "",
        city: prev.city || currentUser.city || "",
        pincode: prev.pincode || currentUser.pincode || "",
      }));
    }
  }, [currentUser]);

  const total = subtotal;
  const valid = form.name && form.phone && form.address && form.city && form.pincode;

  useEffect(() => {
    fetch(`${API_BASE}/settings/payment-methods`)
      .then((res) => res.json())
      .then((data) => {
        if (data.paymentMethods) {
          setPaymentSettings(data.paymentMethods);
          const onlineEnabled = (data.paymentMethods.online || data.paymentMethods.card)?.enabled !== false;
          const codEnabled = data.paymentMethods.cod?.enabled !== false;
          if (!onlineEnabled && codEnabled) setPayment("cod");
        }
      })
      .catch((e) => console.error(e));
  }, []);

  if (!currentUser) {
    return (
      <div className="boutique-floral-bg min-h-[65vh] py-20 px-6 flex items-center justify-center">
        <div className="bg-white border border-[#EAD7DD] rounded-3xl p-8 max-w-md w-full text-center shadow-lg space-y-4">
          <div className="w-14 h-14 rounded-full bg-[#FDF2F4] text-[#6D1D3A] flex items-center justify-center mx-auto border border-[#E8CAD4]">
            <Lock size={24} />
          </div>
          <h2 className="font-serif text-2xl text-[#4F1229] font-bold">Sign In to Checkout</h2>
          <p className="text-[#6B5860] text-xs sm:text-sm">
            Please log in or create an account to confirm your shipping address, pay securely, and track your order.
          </p>
          <button
            onClick={onOpenAuth}
            className="w-full bg-[#6D1D3A] hover:bg-[#55142C] text-white font-bold text-xs uppercase tracking-wider px-7 py-3.5 rounded-full shadow-md transition-colors"
          >
            Login / Register
          </button>
        </div>
      </div>
    );
  }

  const renderPaymentOption = (key, defaultLabel, desc, valueKey) => {
    const setting = paymentSettings ? (paymentSettings[key] || (key === "online" ? paymentSettings["card"] : null)) : null;
    const isEnabled = setting ? setting.enabled !== false : true;
    const statusLabel = isEnabled ? "Available" : "Unavailable";

    return (
      <label
        className={`flex items-start sm:items-center justify-between gap-3 p-4 border-2 rounded-2xl cursor-pointer transition-all ${
          payment === valueKey ? "border-[#6D1D3A] bg-[#FDF2F4] shadow-xs" : "border-[#EAD7DD] bg-white hover:border-[#C9A24D]"
        } ${!isEnabled ? "opacity-60 bg-stone-100 cursor-not-allowed" : ""}`}
      >
        <div className="flex items-start gap-3">
          <input
            type="radio"
            name="paymentMethod"
            disabled={!isEnabled}
            checked={payment === valueKey}
            onChange={() => setPayment(valueKey)}
            className="accent-[#6D1D3A] mt-1"
          />
          <div>
            <div className="text-[#4F1229] text-sm font-bold">{defaultLabel}</div>
            <div className="text-[11px] text-[#6B5860] mt-0.5">{setting?.customMessage || desc}</div>
          </div>
        </div>
        <span className={`text-[10px] font-bold uppercase px-2.5 py-1 rounded-full shrink-0 ${isEnabled ? "bg-emerald-600 text-white" : "bg-rose-700 text-white"}`}>
          {statusLabel}
        </span>
      </label>
    );
  };

  const handlePlace = async () => {
    if (!valid || cart.length === 0 || placing) return;
    setPlacing(true);
    try {
      await placeOrder(form, payment, total);
    } finally {
      setPlacing(false);
    }
  };

  return (
    <div className="boutique-floral-bg min-h-[75vh] pt-6 pb-24 sm:py-10 px-3 sm:px-6 lg:px-8">
      <div className="max-w-5xl mx-auto">
        <div className="flex items-center justify-between gap-2 mb-6 bg-white border border-[#EAD7DD] rounded-2xl px-4 sm:px-5 py-3.5 sm:py-4 shadow-2xs">
          <button onClick={() => setView("cart")} className="text-xs uppercase tracking-wider text-[#6D1D3A] hover:underline font-bold shrink-0">
            ← Back to Cart
          </button>
          <div className="text-[11px] sm:text-xs uppercase tracking-[0.18em] font-bold text-[#4F1229] truncate">Secure Boutique Checkout</div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-8 items-start">
          <div className="lg:col-span-7 min-w-0 w-full flex flex-col gap-6">
            {/* Shipping Form */}
            <div className="bg-white border border-[#EAD7DD] rounded-3xl p-6 shadow-xs space-y-4">
              <div className="border-b border-[#F4E8EC] pb-3">
                <h2 className="font-serif text-xl text-[#4F1229] font-bold">1. Delivery Address</h2>
                <p className="text-xs text-[#6B5860]">Enter recipient contact and doorstep address details.</p>
              </div>
              <div className="grid sm:grid-cols-2 gap-4 text-xs">
                <div className="sm:col-span-2">
                  <label className="block font-bold uppercase tracking-wider text-[#6B5860] mb-1">Full Name *</label>
                  <input
                    placeholder="Priya Sharma"
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] bg-[#FFFBF7]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold uppercase tracking-wider text-[#6B5860] mb-1">Phone Number *</label>
                  <input
                    placeholder="+91 98765 43210"
                    value={form.phone}
                    onChange={(e) => setForm({ ...form, phone: e.target.value })}
                    className="w-full border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] bg-[#FFFBF7]"
                  />
                </div>
                <div className="sm:col-span-2">
                  <label className="block font-bold uppercase tracking-wider text-[#6B5860] mb-1">Street Address *</label>
                  <input
                    placeholder="Door No, Street, Area, Landmark"
                    value={form.address}
                    onChange={(e) => setForm({ ...form, address: e.target.value })}
                    className="w-full border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] bg-[#FFFBF7]"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase tracking-wider text-[#6B5860] mb-1">City *</label>
                  <input
                    placeholder="Chennai / Theni"
                    value={form.city}
                    onChange={(e) => setForm({ ...form, city: e.target.value })}
                    className="w-full border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] bg-[#FFFBF7]"
                  />
                </div>
                <div>
                  <label className="block font-bold uppercase tracking-wider text-[#6B5860] mb-1">Pincode *</label>
                  <input
                    placeholder="625531"
                    value={form.pincode}
                    onChange={(e) => setForm({ ...form, pincode: e.target.value })}
                    className="w-full border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] bg-[#FFFBF7]"
                  />
                </div>
              </div>
            </div>

            {/* Free Shipping Banner */}
            <div className="bg-emerald-50 border border-emerald-200 rounded-2xl p-4 sm:p-5 flex items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                  <Truck size={18} />
                </div>
                <div>
                  <div className="text-xs uppercase tracking-wider font-bold text-emerald-900">Free Pan-India Express Shipping</div>
                  <div className="text-xs text-emerald-800">Estimated delivery within 3–5 business days with live tracking.</div>
                </div>
              </div>
              <span className="text-xs font-extrabold text-emerald-800 bg-white px-3 py-1 rounded-full border border-emerald-200 shrink-0">
                ₹0.00
              </span>
            </div>

            {/* Payment Selection */}
            <div className="bg-white border border-[#EAD7DD] rounded-3xl p-6 shadow-xs space-y-4">
              <div className="border-b border-[#F4E8EC] pb-3">
                <h2 className="font-serif text-xl text-[#4F1229] font-bold">2. Select Payment Method</h2>
                <p className="text-xs text-[#6B5860]">100% encrypted Razorpay gateway &amp; Cash on Delivery options.</p>
              </div>
              <div className="flex flex-col gap-3">
                {renderPaymentOption(
                  "online",
                  "Razorpay Online Payment (UPI / Cards / NetBanking)",
                  "Instant UPI (GPay, PhonePe, Paytm), Visa/MasterCard/RuPay & NetBanking",
                  "online"
                )}
                {renderPaymentOption(
                  "cod",
                  "Cash on Delivery (COD)",
                  "Pay comfortably in cash or UPI at the time of doorstep delivery",
                  "cod"
                )}
              </div>
            </div>
          </div>

          {/* Right Order Summary */}
          <div className="lg:col-span-5 min-w-0 w-full bg-white border border-[#EAD7DD] rounded-2xl sm:rounded-3xl p-4 sm:p-6 shadow-sm space-y-4">
            <h2 className="font-serif text-xl text-[#4F1229] font-bold border-b border-[#F4E8EC] pb-3">Order Summary</h2>
            <div className="space-y-2.5 max-h-60 overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item.cartItemId} className="flex justify-between items-start gap-2 text-xs text-[#5C4B51]">
                  <div>
                    <div className="font-semibold text-[#23181C]">{item.name}</div>
                    <div className="text-[11px] text-[#8A5A6B]">Size: {item.size} • Qty: {item.quantity}</div>
                  </div>
                  <span className="font-bold text-[#6D1D3A] shrink-0">{inr(item.price * item.quantity)}</span>
                </div>
              ))}
            </div>

            <div className="border-t border-[#F4E8EC] pt-3 space-y-2 text-sm">
              <div className="flex justify-between text-[#5C4B51]">
                <span>Subtotal</span>
                <span>{inr(subtotal)}</span>
              </div>
              <div className="flex justify-between text-[#5C4B51]">
                <span>Shipping Fee</span>
                <span className="font-bold text-emerald-700 uppercase">FREE</span>
              </div>
              <div className="flex justify-between items-baseline font-bold text-[#23181C] text-lg border-t border-[#EAD7DD] pt-3">
                <span>Grand Total</span>
                <span className="text-[#6D1D3A] font-serif text-2xl">{inr(total)}</span>
              </div>
            </div>

            <button
              disabled={!valid || cart.length === 0 || placing}
              onClick={handlePlace}
              className="w-full bg-[#6D1D3A] hover:bg-[#55142C] disabled:opacity-40 disabled:cursor-not-allowed text-white font-bold text-xs uppercase tracking-[0.15em] py-4 rounded-full shadow-lg shadow-[#6D1D3A]/20 transition-all"
            >
              {placing ? "Processing Order..." : payment === "online" ? `Pay & Place Order (${inr(total)})` : `Place COD Order (${inr(total)})`}
            </button>

            <div className="flex items-center justify-center gap-2 text-[11px] text-[#6B5860]">
              <ShieldCheck size={14} className="text-[#6D1D3A]" />
              <span>100% Authentic &amp; Secure Boutique Checkout</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- E-Bill Printable Invoice --------------------------------- */

async function downloadSingleInvoice(order) {
  if (!order) return;

  try {
    const [{ jsPDF }, { default: autoTable }] = await Promise.all([
      import("jspdf"),
      import("jspdf-autotable"),
    ]);
    const doc = new jsPDF({
      orientation: "portrait",
      unit: "mm",
      format: "a4",
    });

    const isPaid = isOrderPaid(order);

    const formattedDate = order.createdAt
      ? new Date(order.createdAt).toLocaleDateString("en-IN", {
        year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit"
      })
      : new Date().toLocaleDateString("en-IN", { year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit" });

    // Customer Detail Extractions
    const customerName = String(order.shipping?.name || order.shipName || order.user?.name || order.customerName || "Valued Customer");
    const customerAddr = String(order.shipping?.address || order.shipAddress || order.address || "Address on file");
    const cityStatePin = [
      order.shipping?.city || order.shipCity || order.city,
      order.shipping?.state || order.shipState || order.state,
      order.shipping?.pincode || order.shipPincode || order.pincode || order.zip
    ].filter(Boolean).join(" - ");
    const customerPhone = String(order.shipping?.phone || order.shipPhone || order.phone || order.user?.phone || "N/A");
    const customerEmail = String(order.shipping?.email || order.userEmail || order.shipEmail || order.email || order.user?.email || "N/A");

    // Header Background Bar (Deep Boutique Burgundy)
    doc.setFillColor(79, 18, 41); // #4F1229
    doc.rect(0, 0, 210, 34, "F");

    // Brand Name
    doc.setFont("helvetica", "bold");
    doc.setFontSize(18);
    doc.setTextColor(231, 207, 147); // #E7CF93 gold
    doc.text("Uma's Fashion & Boutique", 14, 14);

    // Brand Subtitle
    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(243, 230, 235);
    doc.text("Official Boutique E-Bill & Tax Invoice", 14, 21);
    doc.text("Support: umasfashion@gmail.com  |  +91 8489943146", 14, 27);

    // E-Bill Tag & Invoice #
    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(255, 255, 255);
    doc.text("OFFICIAL E-BILL (PDF)", 196, 13, { align: "right" });

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8.5);
    doc.setTextColor(231, 207, 147);
    doc.text(`Invoice #${order.orderNumber || order.id?.slice(-8) || "1001"}`, 196, 19, { align: "right" });
    doc.setTextColor(243, 230, 235);
    doc.setFontSize(8);
    doc.text(`Date: ${formattedDate}`, 196, 25, { align: "right" });

    // Customer & Payment Details Card
    doc.setFillColor(253, 242, 244); // #FDF2F4
    doc.roundedRect(14, 38, 182, 38, 3, 3, "F");
    doc.setDrawColor(234, 215, 221);
    doc.roundedRect(14, 38, 182, 38, 3, 3, "S");

    // Customer Left Column
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(120, 113, 108); // #78716c
    doc.text("BILLED & SHIPPED TO:", 18, 44);

    doc.setFont("helvetica", "bold");
    doc.setFontSize(9.5);
    doc.setTextColor(28, 25, 23);
    doc.text(customerName, 18, 50);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(68, 64, 60);
    doc.text(customerAddr.length > 55 ? customerAddr.substring(0, 53) + "..." : customerAddr, 18, 55);
    doc.text(cityStatePin || "India", 18, 60);
    doc.text(`Phone: ${customerPhone}  |  Email: ${customerEmail}`, 18, 65);

    // Payment Right Column
    doc.setFont("helvetica", "bold");
    doc.setFontSize(7.5);
    doc.setTextColor(120, 113, 108);
    doc.text("PAYMENT & ORDER DETAILS:", 115, 44);

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(28, 25, 23);
    doc.text(`Payment Method: ${(order.paymentMethod || "ONLINE").toUpperCase()}`, 115, 50);

    doc.setFont("helvetica", "bold");
    if (isPaid) {
      doc.setTextColor(21, 128, 61); // emerald green
      doc.text("Payment Status: PAID / CONFIRMED", 115, 55);
    } else {
      doc.setTextColor(180, 83, 9); // amber/orange
      doc.text("Payment Status: PENDING / COD", 115, 55);
    }

    doc.setFont("helvetica", "normal");
    doc.setTextColor(68, 64, 60);
    doc.text(`Order Status: ${(order.status || "Confirmed").toUpperCase()}`, 115, 60);
    doc.text(`Order ID: ${order.id || "N/A"}`, 115, 65);

    // Items Table
    const tableRows = (order.items || []).map((item, idx) => [
      idx + 1,
      item.name || "Boutique Item",
      item.category || "Apparel",
      item.size || "Standard",
      item.quantity || 1,
      `INR ${Number(item.price || 0).toLocaleString("en-IN")}`,
      `INR ${Number((item.price || 0) * (item.quantity || 1)).toLocaleString("en-IN")}`,
    ]);

    autoTable(doc, {
      startY: 80,
      head: [["#", "Item Description", "Category", "Size", "Qty", "Unit Price", "Total Amount"]],
      body: tableRows,
      theme: "striped",
      headStyles: {
        fillColor: [109, 29, 58], // #6D1D3A burgundy
        textColor: [255, 251, 247],
        fontStyle: "bold",
        fontSize: 8,
        halign: "center",
      },
      columnStyles: {
        0: { halign: "center", cellWidth: 10 },
        1: { halign: "left", cellWidth: 58 },
        2: { halign: "center", cellWidth: 25 },
        3: { halign: "center", cellWidth: 18 },
        4: { halign: "center", cellWidth: 14 },
        5: { halign: "right", cellWidth: 28 },
        6: { halign: "right", cellWidth: 29 },
      },
      bodyStyles: {
        fontSize: 8,
        textColor: [41, 37, 36],
      },
      alternateRowStyles: {
        fillColor: [250, 250, 249],
      },
      margin: { left: 14, right: 14 },
    });

    const finalY = (doc.lastAutoTable ? doc.lastAutoTable.finalY : 125) + 8;

    // Totals Box
    doc.setFillColor(245, 245, 244);
    doc.roundedRect(120, finalY, 76, 26, 2, 2, "F");
    doc.setDrawColor(217, 119, 6);
    doc.roundedRect(120, finalY, 76, 26, 2, 2, "S");

    doc.setFont("helvetica", "normal");
    doc.setFontSize(8);
    doc.setTextColor(87, 83, 78);
    doc.text("Subtotal:", 124, finalY + 6);
    doc.text(`INR ${Number(order.subtotal || order.total).toLocaleString("en-IN")}`, 192, finalY + 6, { align: "right" });

    doc.text("Shipping Fee:", 124, finalY + 12);
    doc.text(order.shippingFee ? `INR ${Number(order.shippingFee).toLocaleString("en-IN")}` : "FREE", 192, finalY + 12, { align: "right" });

    doc.setFont("helvetica", "bold");
    doc.setFontSize(10);
    doc.setTextColor(180, 83, 9); // #b45309
    doc.text(isPaid ? "Grand Total Paid:" : "Grand Total Due:", 124, finalY + 20);
    doc.text(`INR ${Number(order.total).toLocaleString("en-IN")}`, 192, finalY + 20, { align: "right" });

    // Official Stamp
    doc.setFont("helvetica", "bold");
    doc.setFontSize(8);
    if (isPaid) {
      doc.setTextColor(21, 128, 61);
      doc.text("✓ VERIFIED DIGITAL INVOICE", 14, finalY + 8);
    } else {
      doc.setTextColor(180, 83, 9);
      doc.text("• OFFICIAL STORE E-BILL (PENDING PAYMENT)", 14, finalY + 8);
    }
    doc.setFont("helvetica", "normal");
    doc.setFontSize(7.5);
    doc.setTextColor(120, 113, 108);
    doc.text("Authenticated electronic invoice issued by Uma's Boutique.", 14, finalY + 14);

    // Footer
    doc.setDrawColor(231, 229, 228);
    doc.line(14, 280, 196, 280);
    doc.setFontSize(7.5);
    doc.setTextColor(168, 162, 158);
    doc.text("Uma's Fashion & Boutique  •  care@umasboutique.com  •  Thank you for shopping!", 105, 286, { align: "center" });

    // Save as actual PDF
    doc.save(`Invoice_${order.orderNumber || order.id?.slice(-8) || "order"}.pdf`);
  } catch (err) {
    console.error("PDF generation error:", err);
    alert("Error generating PDF invoice. Please try again.");
  }
}

function EBillInvoiceComponent({ order }) {
  if (!order) return null;
  if (!isOrderPaid(order)) {
    return (
      <div className="bg-[#FDF2F4] border border-[#E5C1CB] rounded-2xl p-6 text-center max-w-xl mx-auto my-6 shadow-xs">
        <AlertCircle size={36} className="text-[#6D1D3A] mx-auto mb-2" />
        <h3 className="font-serif text-lg font-bold text-[#23181C] mb-1">E-Bill Available After Payment Confirmation</h3>
        <p className="text-xs text-[#6B5A60] mb-2">
          {order.paymentStatus === "verification_requested"
            ? `Your payment reference (${order.paymentReference || "Submitted"}) is currently under admin review. Official PDF E-Bill will be generated once payment is approved.`
            : order.paymentMethod === "cod"
              ? "For Cash on Delivery orders, physical invoice is provided upon delivery."
              : "Official PDF E-Bill invoices are only generated after payment completion."}
        </p>
      </div>
    );
  }

  const printBill = () => {
    window.print();
  };

  const formattedDate = order.createdAt ? new Date(order.createdAt).toLocaleDateString("en-IN", {
    year: "numeric", month: "long", day: "numeric", hour: "2-digit", minute: "2-digit"
  }) : new Date().toLocaleDateString("en-IN");

  return (
    <div className="bg-white border border-[#EAD7DD] rounded-2xl p-6 sm:p-8 text-left shadow-lg max-w-2xl mx-auto my-6 print:border-none print:shadow-none print:m-0 print:p-0">
      <div className="flex flex-wrap justify-between items-start gap-4 border-b border-[#EAD7DD] pb-6 mb-6">
        <div>
          <h2 className="font-serif text-2xl text-[#4F1229] font-bold">Uma's Fashion &amp; Boutique</h2>
          <p className="text-xs text-[#6B5A60] mt-1">123 Luxury Avenue, Fashion District, India</p>
          <p className="text-xs text-[#6B5A60]">Support: care@umasboutique.com</p>
        </div>
        <div className="text-left sm:text-right">
          <span className="inline-block bg-[#C9A24D] text-[#23181C] font-extrabold text-[11px] uppercase tracking-wider px-3 py-1 rounded-full">OFFICIAL E-BILL</span>
          <p className="text-sm font-bold text-[#23181C] mt-2">Invoice #{order.orderNumber || order.id?.slice(-8)}</p>
          <p className="text-xs text-[#6B5A60]">Date: {formattedDate}</p>
        </div>
      </div>

      {/* Customer & Shipping Details */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs text-[#5C4B51] mb-6 bg-[#FFFBF7] border border-[#EAD7DD] p-4 rounded-xl">
        <div>
          <p className="font-bold uppercase text-[#6D1D3A] tracking-wider mb-1">Billed &amp; Shipped To:</p>
          <p className="font-bold text-[#23181C]">{order.shipName || order.user?.name || "Valued Customer"}</p>
          <p>{order.shipAddress || "Address provided during checkout"}</p>
          <p>{order.shipCity ? `${order.shipCity} - ${order.shipPincode}` : ""}</p>
          <p>Phone: {order.shipPhone || "N/A"}</p>
        </div>
        <div>
          <p className="font-bold uppercase text-[#6D1D3A] tracking-wider mb-1">Payment Breakdown:</p>
          <p>Method: <b className="uppercase text-[#23181C]">{order.paymentMethod || "ONLINE"}</b></p>
          <p>Payment Status: <b className="uppercase text-emerald-700">PAID / CONFIRMED</b></p>
        </div>
      </div>

      {/* Item Table */}
      <div className="overflow-x-auto mb-6">
        <table className="w-full text-left text-xs min-w-[420px]">
          <thead>
            <tr className="border-b border-[#EAD7DD] text-[#6D1D3A] uppercase tracking-wider">
              <th className="py-2">Item Description</th>
              <th className="py-2 text-center">Qty</th>
              <th className="py-2 text-right">Price</th>
              <th className="py-2 text-right">Total</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#F3E6EB]">
            {order.items?.map((item, idx) => (
              <tr key={idx}>
                <td className="py-2.5">
                  <span className="font-semibold text-[#23181C]">{item.name}</span>
                  <span className="block text-[11px] text-[#6B5A60]">Size: {item.size || "Standard"} • Category: {item.category || "Boutique"}</span>
                </td>
                <td className="py-2.5 text-center font-semibold">{item.quantity}</td>
                <td className="py-2.5 text-right">{inr(item.price)}</td>
                <td className="py-2.5 text-right font-bold text-[#23181C]">{inr(item.price * item.quantity)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Summary */}
      <div className="border-t border-[#EAD7DD] pt-4 flex flex-col items-end text-xs space-y-1">
        <div className="flex justify-between w-48 text-[#5C4B51]"><span>Subtotal:</span><span>{inr(order.subtotal || order.total)}</span></div>
        <div className="flex justify-between w-48 text-[#5C4B51]"><span>Shipping:</span><span>{order.shippingFee ? inr(order.shippingFee) : "FREE"}</span></div>
        <div className="flex justify-between w-48 text-[#23181C] font-bold text-sm border-t border-[#EAD7DD] pt-2 mt-1">
          <span>Grand Total:</span><span className="text-[#6D1D3A]">{inr(order.total)}</span>
        </div>
      </div>

      {/* Print / Download Controls */}
      <div className="mt-8 pt-4 border-t border-[#EAD7DD] flex flex-wrap justify-between items-center gap-3 print:hidden">
        <span className="text-xs text-[#6B5A60]">Verified official boutique PDF invoice.</span>
        <div className="flex items-center gap-2">
          <button
            onClick={() => downloadSingleInvoice(order)}
            className="bg-[#C9A24D] hover:bg-[#E7CF93] text-[#23181C] px-4 py-2.5 rounded-full text-xs font-extrabold flex items-center gap-1.5 shadow-md transition-all"
          >
            <Download size={15} /> Download PDF E-Bill
          </button>
          <button
            onClick={printBill}
            className="bg-[#6D1D3A] hover:bg-[#4F1229] text-white px-4 py-2.5 rounded-full text-xs font-semibold flex items-center gap-1.5 shadow-md transition-all"
          >
            <Printer size={15} /> Print / Save PDF
          </button>
        </div>
      </div>
    </div>
  );
}

/* -------------------- Admin Customer Purchase Bill (Shipping Slip) -------------------- */

function AdminPurchaseBillModal({ order, onClose }) {
  if (!order) return null;

  const handlePrint = () => {
    window.print();
  };

  const customerName = String(order.shipping?.name || order.shipName || order.user?.name || order.customerName || "Customer");
  const customerAddr = String(order.shipping?.address || order.shipAddress || order.address || "Address on file");
  const cityStatePin = [
    order.shipping?.city || order.shipCity || order.city,
    order.shipping?.state || order.shipState || order.state,
    order.shipping?.pincode || order.shipPincode || order.pincode
  ].filter(Boolean).join(" - ");
  const customerPhone = String(order.shipping?.phone || order.shipPhone || order.phone || "N/A");
  const customerEmail = String(order.shipping?.email || order.userEmail || order.shipEmail || order.email || "N/A");

  const formattedDate = order.createdAt
    ? new Date(order.createdAt).toLocaleDateString("en-IN", {
      year: "numeric", month: "short", day: "numeric", hour: "2-digit", minute: "2-digit"
    })
    : new Date().toLocaleDateString("en-IN");

  const isCod = (order.paymentMethod || "").toLowerCase() === "cod";
  const isPaid = isOrderPaid(order);

  return (
    <div className="fixed inset-0 z-[120] bg-[#23181C]/80 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 overflow-y-auto print:p-0 print:bg-white print:static print:z-auto">
      <div className="bg-white border border-[#EAD7DD] text-[#23181C] rounded-2xl max-w-3xl w-full p-6 sm:p-8 relative shadow-2xl my-4 print:shadow-none print:border-none print:p-0 print:m-0 print:w-full print:max-w-full printable-area">
        {/* Top bar controls (hidden in print) */}
        <div className="flex flex-wrap items-center justify-between gap-2 pb-4 mb-4 border-b border-[#EAD7DD] print:hidden">
          <div className="flex items-center gap-2">
            <span className="bg-[#FDF2F4] text-[#6D1D3A] border border-[#E5C1CB] text-[11px] font-bold uppercase tracking-wider px-3 py-1 rounded-full">
              Admin Dispatch Bill / E-Bill
            </span>
            <span className="text-xs text-[#6B5860] font-mono">Order #{order.orderNumber || order.id?.slice(-8)}</span>
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={handlePrint}
              className="bg-[#6D1D3A] hover:bg-[#4F1229] text-white font-bold text-xs px-4 py-2 rounded-full flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Printer size={14} /> Print Bill
            </button>
            <button
              type="button"
              onClick={() => downloadSingleInvoice(order)}
              className="bg-[#C9A24D] hover:bg-[#E7CF93] text-[#23181C] font-extrabold text-xs px-4 py-2 rounded-full flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Download size={14} /> Save PDF
            </button>
            <button
              type="button"
              onClick={onClose}
              className="text-[#6B5860] hover:text-[#6D1D3A] p-2 rounded-lg transition-colors ml-1"
              title="Close"
            >
              <X size={20} />
            </button>
          </div>
        </div>

        {/* Invoice Header */}
        <div className="border-b-2 border-[#6D1D3A] pb-5 mb-5 flex flex-col sm:flex-row sm:justify-between sm:items-start gap-4">
          <div className="flex items-center gap-3.5">
            <img src="/logo.png" alt="Uma's Fashion & Boutique Logo" className="w-14 h-14 object-contain rounded-full border border-[#C9A24D] shadow-sm shrink-0 bg-[#FFFBF7]" />
            <div>
              <h1 className="font-serif text-2xl sm:text-3xl text-[#4F1229] font-bold tracking-tight">Uma's Fashion &amp; Boutique</h1>
              <p className="text-xs text-[#5C4B51] mt-1">Luxury Indian Handlooms, Designer Sarees, Lehengas &amp; Kurtis</p>
              <p className="text-[11px] text-[#6B5860]">Support: umasfashion@gmail.com • +91 8489943146 • Theni, TN</p>
            </div>
          </div>
          <div className="sm:text-right bg-[#FFFBF7] sm:bg-transparent p-3 sm:p-0 rounded-xl border sm:border-none border-[#EAD7DD]">
            <div className="inline-block bg-[#6D1D3A] text-[#E7CF93] text-[11px] font-bold uppercase tracking-widest px-3 py-1 rounded-full mb-1">
              CUSTOMER PURCHASE BILL
            </div>
            <div className="text-sm font-bold text-[#23181C]">Invoice #{order.orderNumber || order.id?.slice(-8)}</div>
            <div className="text-xs text-[#6B5860]">Date: {formattedDate}</div>
            <div className="text-[11px] font-semibold text-[#6D1D3A] mt-0.5">Verified Boutique Copy</div>
          </div>
        </div>

        {/* Customer Shipping & Payment Cards */}
        <div className="grid sm:grid-cols-2 gap-4 text-xs mb-5">
          <div className="bg-[#FFFBF7] border border-[#EAD7DD] rounded-2xl p-4">
            <div className="font-bold text-[#6D1D3A] uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
              <Truck size={14} /> Deliver &amp; Ship To:
            </div>
            <div className="font-bold text-[#23181C] text-sm">{customerName}</div>
            <div className="text-[#4A383F] mt-1 leading-relaxed">{customerAddr}</div>
            {cityStatePin && <div className="text-[#23181C] font-medium mt-0.5">{cityStatePin}</div>}
            <div className="mt-2 text-[#4A383F] flex flex-col gap-0.5">
              <span><b>Phone:</b> {customerPhone}</span>
              {customerEmail && customerEmail !== "N/A" && <span><b>Email:</b> {customerEmail}</span>}
            </div>
          </div>

          <div className="bg-[#FFFBF7] border border-[#EAD7DD] rounded-2xl p-4 flex flex-col justify-between">
            <div>
              <div className="font-bold text-[#6D1D3A] uppercase tracking-wider text-[11px] mb-2 flex items-center gap-1.5">
                <CreditCard size={14} /> Order &amp; Payment Details:
              </div>
              <div className="space-y-1 text-[#4A383F]">
                <div className="flex justify-between">
                  <span>Payment Mode:</span>
                  <strong className="uppercase text-[#23181C]">{order.paymentMethod || "ONLINE"}</strong>
                </div>
                <div className="flex justify-between">
                  <span>Payment Status:</span>
                  <span className={`font-bold uppercase px-2 py-0.5 rounded-full text-[10px] ${isPaid ? "bg-emerald-100 text-emerald-800" : "bg-[#FDF2F4] text-[#6D1D3A]"
                    }`}>
                    {isPaid ? "PAID / CONFIRMED" : isCod ? "COD (CASH ON DELIVERY)" : order.paymentStatus || "PENDING"}
                  </span>
                </div>
                {order.paymentReference && (
                  <div className="flex justify-between">
                    <span>Reference / Txn ID:</span>
                    <span className="font-mono text-[#23181C] font-semibold">{order.paymentReference}</span>
                  </div>
                )}
                <div className="flex justify-between">
                  <span>Dispatch Priority:</span>
                  <span className="text-[#23181C] font-medium">Express (3-5 Days)</span>
                </div>
              </div>
            </div>

            {isCod && (
              <div className="mt-3 bg-[#FDF2F4] border border-[#E5C1CB] text-[#4F1229] p-2.5 rounded-xl text-[11px] font-bold flex items-center justify-between">
                <span>COD COLLECTIBLE:</span>
                <span className="text-sm font-extrabold text-[#6D1D3A]">{inr(order.total)}</span>
              </div>
            )}
          </div>
        </div>

        {/* Itemized Table */}
        <div className="overflow-x-auto border border-[#EAD7DD] rounded-2xl mb-5">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#4F1229] text-[#E7CF93] uppercase tracking-wider text-[10px]">
              <tr>
                <th className="py-2.5 px-3">#</th>
                <th className="py-2.5 px-3">Item Name</th>
                <th className="py-2.5 px-3 text-center">Category</th>
                <th className="py-2.5 px-3 text-center">Size</th>
                <th className="py-2.5 px-3 text-center">Qty</th>
                <th className="py-2.5 px-3 text-right">Unit Price</th>
                <th className="py-2.5 px-3 text-right">Amount</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#F3E6EB] bg-white">
              {(order.items || []).map((item, idx) => (
                <tr key={idx} className={idx % 2 === 1 ? "bg-[#FFFBF7]" : ""}>
                  <td className="py-2.5 px-3 text-[#6B5860] font-mono">{idx + 1}</td>
                  <td className="py-2.5 px-3 font-semibold text-[#23181C]">
                    <div>{item.name}</div>
                  </td>
                  <td className="py-2.5 px-3 text-center text-[#5C4B51]">{item.category || "Apparel"}</td>
                  <td className="py-2.5 px-3 text-center">
                    <span className="bg-[#FDF2F4] text-[#6D1D3A] px-2 py-0.5 rounded text-[11px] font-bold">
                      {item.size || "Free Size"}
                    </span>
                  </td>
                  <td className="py-2.5 px-3 text-center font-bold text-[#23181C]">{item.quantity || 1}</td>
                  <td className="py-2.5 px-3 text-right text-[#4A383F]">{inr(item.price)}</td>
                  <td className="py-2.5 px-3 text-right font-bold text-[#4F1229]">{inr((item.price || 0) * (item.quantity || 1))}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Totals & Signoff */}
        <div className="grid sm:grid-cols-2 gap-4 items-end mb-6">
          <div className="bg-[#FFFBF7] border border-[#EAD7DD] rounded-2xl p-3.5 text-[11px] text-[#5C4B51] space-y-1.5">
            <div className="font-bold text-[#6D1D3A] uppercase tracking-wider text-[10px]">Quality Inspection Signoff:</div>
            <div className="flex items-center gap-4 text-[#23181C]">
              <span>✓ Quality Verified</span>
              <span>✓ Tags Intact</span>
              <span>✓ Boutique Packed</span>
            </div>
            <div className="text-[10px] text-[#6B5860] pt-1">
              Authorized Dispatch: Uma's Fashion &amp; Boutique
            </div>
          </div>

          <div className="bg-[#FFFBF7] border border-[#EAD7DD] rounded-2xl p-4 text-xs space-y-1.5">
            <div className="flex justify-between text-[#5C4B51]">
              <span>Subtotal:</span>
              <span className="font-semibold text-[#23181C]">{inr(order.subtotal || order.total)}</span>
            </div>
            <div className="flex justify-between text-[#5C4B51]">
              <span>Shipping Charge:</span>
              <span className="font-bold text-emerald-700">
                {order.shippingFee && order.shippingFee > 0 ? inr(order.shippingFee) : "FREE"}
              </span>
            </div>
            <div className="border-t border-[#EAD7DD] pt-2 flex justify-between items-baseline text-sm font-bold text-[#23181C]">
              <span>Grand Total:</span>
              <span className="text-base text-[#6D1D3A] font-extrabold">{inr(order.total)}</span>
            </div>
          </div>
        </div>

        {/* Footer info & WhatsApp Action (hidden in print) */}
        <div className="border-t border-[#EAD7DD] pt-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-[#6B5860]">
          <div className="text-[11px]">
            Thank you for choosing Uma's Fashion &amp; Boutique. Help: +91 8489943146
          </div>
          <div className="flex items-center gap-2 print:hidden">
            {customerPhone && customerPhone !== "N/A" && (
              <button
                type="button"
                onClick={() => {
                  let digits = customerPhone.replace(/\D/g, "");
                  if (digits.startsWith("0")) digits = digits.replace(/^0+/, "");
                  const targetPhone = digits.length === 10 ? `91${digits}` : digits;
                  const text = `Hello ${customerName}, here is your purchase bill & shipping dispatch details for Order #${order.orderNumber || order.id?.slice(-8)} (Total: ${inr(order.total)}) from Uma's Fashion Boutique. Your parcel is ready for courier shipping!`;
                  window.open(`https://wa.me/${targetPhone}?text=${encodeURIComponent(text)}`, "_blank", "noopener,noreferrer");
                }}
                className="bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs px-3.5 py-2 rounded-full flex items-center gap-1.5 shadow-sm transition-colors"
              >
                <MessageSquare size={14} /> Send WhatsApp Bill
              </button>
            )}
            <button
              type="button"
              onClick={handlePrint}
              className="bg-[#6D1D3A] hover:bg-[#4F1229] text-white font-bold text-xs px-4 py-2 rounded-full flex items-center gap-1.5 shadow-sm transition-colors"
            >
              <Printer size={14} /> Print Bill / Slip
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}

function EBillLookupSection({ orders = [] }) {
  const [query, setQuery] = useState("");
  const [matchedOrder, setMatchedOrder] = useState(null);
  const [error, setError] = useState("");

  const handleSearch = (e) => {
    e.preventDefault();
    if (!query.trim()) return;
    const clean = query.trim().toLowerCase();
    const found = orders.find(
      (o) =>
        String(o.orderNumber).toLowerCase() === clean ||
        String(o.id).toLowerCase() === clean ||
        (o.paymentReference && String(o.paymentReference).toLowerCase() === clean)
    );
    if (found) {
      if (!isOrderPaid(found)) {
        setMatchedOrder(null);
        setError(`Order #${found.orderNumber} found, but payment is still ${found.paymentStatus === "verification_requested" ? "under admin review" : "pending"}. Official E-Bill will be accessible once payment is confirmed.`);
      } else {
        setMatchedOrder(found);
        setError("");
      }
    } else {
      setMatchedOrder(null);
      setError("No matching order or transaction ID found. Please check your Reference ID or Order Number.");
    }
  };

  return (
    <div className="bg-[#FFFBF7] border border-[#EAD7DD] rounded-2xl p-6 my-6 shadow-xs text-left max-w-2xl mx-auto">
      <h3 className="font-serif text-lg font-bold text-[#23181C] mb-1 flex items-center gap-2">
        <FileText size={20} className="text-[#6D1D3A]" /> Instant E-Bill &amp; Transaction Lookup
      </h3>
      <p className="text-xs text-[#6B5A60] mb-4">Paste your Order Number or Payment Reference / Transaction ID below to render &amp; print your official boutique invoice.</p>
      <form onSubmit={handleSearch} className="flex flex-col sm:flex-row gap-2 mb-2">
        <input
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          placeholder="Enter Order # or Reference / Txn ID (e.g. 1001 or pay_...)"
          className="flex-1 bg-white border border-[#E5C1CB] rounded-xl px-4 py-2.5 text-xs focus:outline-none focus:border-[#6D1D3A]"
        />
        <button type="submit" className="bg-[#6D1D3A] hover:bg-[#4F1229] text-white px-5 py-2.5 rounded-xl font-bold text-xs transition-colors">
          View E-Bill
        </button>
      </form>
      {error && <div className="text-xs text-rose-700 bg-rose-50 p-3 rounded-xl border border-rose-200 mb-2">{error}</div>}
      {matchedOrder && (
        <div className="mt-4">
          <div className="text-xs font-bold text-emerald-700 bg-emerald-50 p-2.5 rounded-xl mb-2 border border-emerald-200">Order verified &amp; paid! Displaying printable E-Bill below:</div>
          <EBillInvoiceComponent order={matchedOrder} />
        </div>
      )}
    </div>
  );
}

function ConfirmationView({ order, setView, orders = [] }) {
  const [bankRRNInput, setBankRRNInput] = useState(order?.paymentReference || "");
  const [submittingRef, setSubmittingRef] = useState(false);
  const [refMessage, setRefMessage] = useState("");

  if (!order) return null;
  const paid = isOrderPaid(order);

  const handleBankRRNSubmit = async (e) => {
    e.preventDefault();
    if (!bankRRNInput.trim()) return alert("Please enter your Bank RRN no or Transaction ID.");
    setSubmittingRef(true);
    try {
      const token = localStorage.getItem("umas:token");
      const res = await fetch(`${API_BASE}/orders/${order.id}/payment-reference`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ paymentReference: bankRRNInput.trim() }),
      });
      const data = await res.json();
      if (res.ok) {
        order.paymentReference = bankRRNInput.trim();
        order.paymentStatus = "verification_requested";
        setRefMessage("Bank RRN / Transaction ID submitted successfully! Admin will verify and activate your E-Bill.");
      } else {
        alert(data.error || "Failed to submit transaction reference.");
      }
    } catch (e) {
      alert("Error submitting Bank RRN / Transaction ID.");
    } finally {
      setSubmittingRef(false);
    }
  };

  return (
    <div className="bg-[#FFFBF7] min-h-[70vh] py-14 px-4 sm:px-6 text-center">
      <div className="max-w-2xl mx-auto bg-white border border-[#EAD7DD] rounded-3xl p-6 sm:p-10 shadow-lg">
        <div className="w-16 h-16 rounded-full bg-emerald-50 border border-emerald-200 flex items-center justify-center mx-auto mb-4">
          <CheckCircle size={36} className="text-emerald-600" />
        </div>
        <h1 className="font-serif text-3xl text-[#23181C] font-bold mb-2">Order Confirmed!</h1>
        <p className="text-[#6B5A60] text-sm mb-4">Thank you for shopping with Uma's Fashion &amp; Boutique. Your order number is <strong className="text-[#6D1D3A] font-extrabold">#{order.orderNumber}</strong>.</p>

        {/* User Request Notice: Admin verification & Profile page for E-Bill */}
        <div className="my-6 p-5 bg-[#FDF2F4] border border-[#E5C1CB] rounded-2xl text-left shadow-xs">
          <div className="flex items-center gap-2 text-[#4F1229] font-bold text-sm mb-2">
            <ShieldCheck size={20} className="text-[#6D1D3A] shrink-0" />
            <span>Important Note on Admin Verification &amp; E-Bill Invoice:</span>
          </div>
          <p className="text-[#5C4B51] text-sm leading-relaxed mb-3">
            Submit your Bank RRN no / Transaction ID below for verification. <strong>After admin verification, your official E-Bill invoice will be issued.</strong> You can see and get your <strong>E-Bill</strong> anytime from your <strong>Profile page</strong>.
          </p>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={() => setView("account")}
              className="inline-flex items-center gap-1.5 bg-[#C9A24D] hover:bg-[#E7CF93] text-[#23181C] text-xs font-extrabold px-4 py-2 rounded-full transition-colors shadow-xs"
            >
              <FileText size={14} /> Go to Profile Page for E-Bill
            </button>
            <span className="text-xs text-[#6B5A60]">Invoice will be downloadable once verified.</span>
          </div>
        </div>

        {paid ? (
          <>
            <div className="text-emerald-800 bg-emerald-50 border border-emerald-200 text-sm p-3 rounded-xl mb-4 font-medium">
              ✓ Payment verified and confirmed! Your official printable E-Bill Invoice is displayed below:
            </div>
            {/* Render E-Bill Invoice Component right below payment confirmation */}
            <div className="my-6">
              <EBillInvoiceComponent order={order} />
            </div>
          </>
        ) : (
          <div className="my-6 p-5 bg-[#FFFBF7] border border-[#EAD7DD] rounded-2xl text-left text-xs text-[#5C4B51] space-y-3">
            <div className="font-bold text-[#23181C] text-sm flex items-center gap-2">
              <Clock size={16} className="text-[#A67C2E]" />
              <span>Payment Status: {order.paymentStatus === "verification_requested" ? "Verification In Progress" : order.paymentStatus?.toUpperCase()}</span>
            </div>

            {/* Interactive Bank RRN / Transaction ID Submission Input */}
            <form onSubmit={handleBankRRNSubmit} className="pt-3 space-y-2 border-t border-[#EAD7DD]">
              <label className="block text-xs font-bold text-[#6D1D3A] uppercase tracking-wider">
                Submit Bank RRN no / Transaction ID:
              </label>
              <div className="flex flex-col sm:flex-row gap-2">
                <input
                  type="text"
                  value={bankRRNInput}
                  onChange={(e) => setBankRRNInput(e.target.value)}
                  placeholder="Enter Bank RRN (e.g. 423456789012) or Transaction ID..."
                  className="flex-1 bg-white border border-[#E5C1CB] rounded-xl px-3.5 py-2.5 text-xs font-mono text-[#23181C] focus:outline-none focus:border-[#6D1D3A] shadow-2xs"
                  required
                />
                <button
                  type="submit"
                  disabled={submittingRef}
                  className="bg-[#6D1D3A] hover:bg-[#4F1229] text-white font-bold text-xs px-5 py-2.5 rounded-xl whitespace-nowrap transition-colors shadow-xs"
                >
                  {submittingRef ? "Submitting..." : "Submit to Admin"}
                </button>
              </div>
            </form>

            {refMessage && (
              <div className="text-xs text-emerald-800 bg-emerald-50 border border-emerald-200 p-2.5 rounded-xl font-medium flex items-center gap-2">
                <CheckCircle size={15} className="text-emerald-600 shrink-0" />
                <span>{refMessage}</span>
              </div>
            )}

            {order.paymentReference && !refMessage && (
              <div className="text-[#4F1229] bg-[#FDF2F4] border border-[#E5C1CB] p-2.5 rounded-xl font-medium">
                Submitted Bank RRN / Transaction ID: <strong className="text-[#23181C] font-mono">{order.paymentReference}</strong> (Admin review in progress)
              </div>
            )}

            <p className="text-[#6B5A60] text-[11px] pt-1">
              Admin will review your transaction reference shortly. Upon verification, status will update to &quot;Paid&quot; and your E-bill will be activated.
            </p>
          </div>
        )}

        <EBillLookupSection orders={orders.length > 0 ? orders : [order]} />

        <div className="flex flex-col sm:flex-row justify-center gap-3 mt-6">
          <button onClick={() => setView("account")} className="bg-[#6D1D3A] hover:bg-[#4F1229] text-white px-6 py-3 rounded-full text-sm font-bold transition-colors shadow-md">
            View My Orders &amp; Profile E-Bill
          </button>
          <button onClick={() => setView("shop")} className="border border-[#E5C1CB] text-[#6D1D3A] hover:bg-[#FDF2F4] px-6 py-3 rounded-full text-sm font-semibold transition-colors">
            Continue Shopping
          </button>
        </div>
      </div>
    </div>
  );
}

/* ------------------------------- Customer Profile View ------------------------------- */

function CustomerProfileView({ currentUser, orders = [], setView, onProfileUpdated, onRefreshProfile, showToast, onOpenAuth }) {
  const [activeTab, setActiveTab] = useState("orders");
  const [selectedEBillOrder, setSelectedEBillOrder] = useState(null);
  const [profileForm, setProfileForm] = useState({
    name: currentUser?.name || "",
    phone: currentUser?.phone || "",
    address: currentUser?.address || "",
    city: currentUser?.city || "",
    pincode: currentUser?.pincode || "",
    avatarUrl: currentUser?.avatarUrl || "",
  });
  const [passForm, setPassForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [transactions, setTransactions] = useState([]);
  const [returns, setReturns] = useState([]);
  const [trackingModalOrder, setTrackingModalOrder] = useState(null);
  const [returnModalOrder, setReturnModalOrder] = useState(null);
  const [customerOrderSearch, setCustomerOrderSearch] = useState("");

  useEffect(() => {
    if (currentUser) {
      fetchTransactions();
      fetchReturns();
    }
  }, [currentUser]);

  const fetchTransactions = async () => {
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/orders/my-transactions`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok) setTransactions(data.transactions || []);
    } catch (e) {
      console.error(e);
    }
  };

  const fetchReturns = async () => {
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/returns/my-returns`, { headers: { Authorization: `Bearer ${token}` } });
      const data = await res.json();
      if (res.ok) setReturns(data.returns || []);
    } catch (e) {
      console.error(e);
    }
  };

  const handleUpdateProfile = async (e) => {
    e.preventDefault();
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/auth/profile`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(profileForm),
      });
      const data = await res.json();
      if (res.ok) {
        alert("Profile updated successfully!");
        onProfileUpdated(data.user);
      } else {
        alert(data.error || "Failed to update profile.");
      }
    } catch (err) {
      alert("Error updating profile.");
    }
  };

  const handleChangePassword = async (e) => {
    e.preventDefault();
    if (passForm.newPassword !== passForm.confirmPassword) {
      return alert("New passwords do not match.");
    }
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/auth/change-password`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify(passForm),
      });
      const data = await res.json();
      if (res.ok) {
        alert("Password updated successfully!");
        setPassForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
      } else {
        alert(data.error || "Failed to change password.");
      }
    } catch (err) {
      alert("Error changing password.");
    }
  };

  const sortedOrders = useMemo(() => {
    return [...(orders || [])]
      .filter((ord) => {
        if (!customerOrderSearch.trim()) return true;
        const q = customerOrderSearch.trim().toLowerCase();
        return (
          String(ord.orderNumber || "").toLowerCase().includes(q) ||
          String(ord.id || "").toLowerCase().includes(q) ||
          (ord.paymentReference && String(ord.paymentReference).toLowerCase().includes(q)) ||
          (ord.items && ord.items.some((it) => it.name && it.name.toLowerCase().includes(q))) ||
          (ord.status && ord.status.toLowerCase().includes(q))
        );
      })
      .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0));
  }, [orders, customerOrderSearch]);

  if (!currentUser) {
    return (
      <div className="boutique-floral-bg min-h-[70vh] py-16 px-6 text-center flex items-center justify-center">
        <div className="max-w-md w-full bg-white border border-[#EAD7DD] rounded-3xl p-8 shadow-xl space-y-4">
          <div className="w-16 h-16 rounded-full bg-[#FDF2F4] text-[#6D1D3A] border border-[#C9A24D]/40 flex items-center justify-center mx-auto">
            <User size={30} />
          </div>
          <h2 className="font-serif text-2xl text-[#4F1229] font-bold">My Boutique Account</h2>
          <p className="text-[#6B5860] text-sm">
            Sign in to view your profile details, order history, live courier tracking, returns, and official E-Bill invoices.
          </p>
          <button
            onClick={onOpenAuth}
            className="w-full bg-[#6D1D3A] hover:bg-[#55142C] text-white font-bold py-3.5 rounded-full text-xs uppercase tracking-wider shadow-lg shadow-[#6D1D3A]/20 transition-all"
          >
            Login / Create Account
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="boutique-floral-bg min-h-[75vh] py-10 px-4 sm:px-6">
      <div className="max-w-5xl mx-auto space-y-7">
        {/* Customer Profile Header Banner Card */}
        <div className="bg-gradient-to-r from-[#4F1229] via-[#6D1D3A] to-[#56132C] text-[#FFFBF7] border border-[#C9A24D]/40 rounded-3xl p-6 sm:p-8 flex flex-col md:flex-row items-center justify-between gap-6 shadow-xl text-center md:text-left">
          <div className="flex flex-col sm:flex-row items-center gap-5">
            <div className="w-20 h-20 rounded-full bg-[#FFFBF7] text-[#6D1D3A] flex items-center justify-center font-serif text-3xl font-bold border-2 border-[#C9A24D] overflow-hidden shrink-0 shadow-md">
              {currentUser?.avatarUrl ? (
                <img src={currentUser.avatarUrl} alt={currentUser.name} className="w-full h-full object-cover" />
              ) : (
                currentUser?.name?.[0]?.toUpperCase() || "U"
              )}
            </div>
            <div>
              <div className="text-[10px] uppercase tracking-[0.25em] text-[#E7CF93] font-bold">Valued Boutique Patron</div>
              <h1 className="font-serif text-2xl sm:text-3xl text-white font-bold mt-0.5">{currentUser?.name}</h1>
              <p className="text-[#F3E6EB] text-xs sm:text-sm mt-1">
                {currentUser?.email} {currentUser?.phone ? `• ${currentUser.phone}` : ""}
              </p>
              <div className="flex flex-wrap items-center justify-center md:justify-start gap-2 mt-2.5 text-[11px]">
                <span className="bg-white/10 border border-[#C9A24D]/40 px-3 py-0.5 rounded-full text-[#E7CF93] font-semibold">
                  {orders.length} {orders.length === 1 ? "Order" : "Orders"}
                </span>
                <span className="bg-white/10 border border-white/20 px-3 py-0.5 rounded-full text-[#F3E6EB]">
                  Member since {formatDateTime(currentUser?.createdAt)}
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={async () => {
              if (onRefreshProfile) await onRefreshProfile();
              await fetchTransactions();
              await fetchReturns();
              if (showToast) showToast("Profile & order history refreshed successfully!");
            }}
            className="bg-[#C9A24D] hover:bg-[#E7CF93] text-[#23181C] text-xs font-extrabold uppercase tracking-wider px-5 py-2.5 rounded-full flex items-center gap-2 transition-all shadow-md shrink-0"
          >
            <RefreshCw size={14} /> Refresh Account
          </button>
        </div>

        {/* Profile Navigation Tabs Bar */}
        <div className="bg-white border border-[#EAD7DD] rounded-2xl p-1.5 shadow-2xs overflow-x-auto scrollbar-hide">
          <div className="flex items-center gap-1.5 min-w-max">
            {[
              ["orders", "Orders & Invoices", ShoppingBag],
              ["returns", "Return / Refunds", RotateCcw],
              ["transactions", "Payment History", CreditCard],
              ["details", "Personal Details", User],
              ["password", "Change Password", Lock],
            ].map(([tabKey, label, Icon]) => (
              <button
                key={tabKey}
                onClick={() => setActiveTab(tabKey)}
                className={`flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs tracking-wider uppercase font-bold transition-all shrink-0 ${
                  activeTab === tabKey
                    ? "bg-[#6D1D3A] text-white shadow-sm"
                    : "text-[#5C4B51] hover:text-[#6D1D3A] hover:bg-[#FDF2F4]"
                }`}
              >
                <Icon size={15} /> {label}
              </button>
            ))}
          </div>
        </div>

        {/* Tab 1: Orders */}
        {activeTab === "orders" && (
          <div className="space-y-6">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
              <div>
                <h2 className="font-serif text-xl sm:text-2xl text-[#23181C] font-bold">Order &amp; Invoice History</h2>
                <p className="text-xs text-[#6B5A60]">Track shipments in real time and download official boutique invoices.</p>
              </div>
              <span className="text-xs text-[#6D1D3A] bg-[#FDF2F4] border border-[#E5C1CB] px-3.5 py-1 rounded-full font-bold self-start sm:self-auto shadow-2xs">
                {sortedOrders.length} {sortedOrders.length === 1 ? "Invoice" : "Invoices"} Recorded
              </span>
            </div>

            {/* Customer Order Search Bar */}
            <div className="relative">
              <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6B5A60] pointer-events-none" />
              <input
                type="text"
                value={customerOrderSearch}
                onChange={(e) => setCustomerOrderSearch(e.target.value)}
                placeholder="Search orders by Order ID (e.g. 1001), item name..."
                className="w-full bg-white border border-[#EAD7DD] rounded-xl pl-10 pr-8 py-2.5 text-xs text-[#23181C] placeholder-[#8A757D] focus:outline-none focus:border-[#6D1D3A] shadow-2xs"
              />
              {customerOrderSearch && (
                <button
                  onClick={() => setCustomerOrderSearch("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#6B5A60] hover:text-[#6D1D3A]"
                >
                  <X size={14} />
                </button>
              )}
            </div>
            {sortedOrders.length === 0 ? (
              <div className="bg-white border border-[#EAD7DD] rounded-2xl p-12 text-center text-[#6B5A60] font-medium">
                You haven't placed any orders yet.
              </div>
            ) : (
              sortedOrders.map((ord) => (
                <div key={ord.id} className="bg-white border border-[#EAD7DD] rounded-2xl p-5 sm:p-6 shadow-xs space-y-4">
                  <div className="flex flex-wrap items-center justify-between gap-4 border-b border-[#F3E6EB] pb-4">
                    <div>
                      <div className="font-serif text-lg text-[#23181C] font-bold">Order #{ord.orderNumber}</div>
                      <div className="text-xs text-[#6B5A60] mt-0.5">{formatDateTime(ord.createdAt)}</div>
                    </div>
                    <div className="flex items-center gap-2.5 flex-wrap">
                      <span className={`text-xs uppercase px-3 py-1 rounded-full font-extrabold tracking-wider ${ord.status === "Delivered" ? "bg-emerald-100 text-emerald-800" :
                        ord.status === "Cancelled" ? "bg-rose-100 text-rose-800" : "bg-[#FDF2F4] text-[#6D1D3A] border border-[#E5C1CB]"
                        }`}>
                        {ord.status}
                      </span>
                      <button
                        onClick={() => setTrackingModalOrder(ord)}
                        className="bg-[#6D1D3A] text-white text-xs px-3.5 py-1.5 rounded-full hover:bg-[#4F1229] flex items-center gap-1 font-bold shadow-xs transition-colors"
                      >
                        <Truck size={14} /> Track
                      </button>
                      {isOrderPaid(ord) ? (
                        <>
                          <button
                            onClick={() => downloadSingleInvoice(ord)}
                            className="bg-emerald-600 hover:bg-emerald-500 text-white text-xs px-3.5 py-1.5 rounded-full flex items-center gap-1 font-bold shadow-xs transition-colors"
                          >
                            <Download size={14} /> Download Bill
                          </button>
                          <button
                            onClick={() => setSelectedEBillOrder(ord)}
                            className="bg-[#C9A24D] hover:bg-[#E7CF93] text-[#23181C] text-xs px-3.5 py-1.5 rounded-full flex items-center gap-1 font-extrabold shadow-xs transition-colors"
                          >
                            <FileText size={14} /> View Invoice
                          </button>
                        </>
                      ) : (
                        <span className="text-[11px] font-semibold text-[#5C4B51] bg-[#FFFBF7] border border-[#EAD7DD] px-3 py-1 rounded-full">
                          {ord.paymentStatus === "verification_requested"
                            ? "Verification Pending"
                            : ord.paymentMethod === "cod"
                              ? "COD (Bill on Delivery)"
                              : "Payment Pending"}
                        </span>
                      )}
                    </div>
                  </div>

                  <div className="divide-y divide-[#F3E6EB]">
                    {ord.items.map((item, idx) => (
                      <div key={idx} className="py-2.5 flex justify-between items-center text-sm">
                        <div>
                          <span className="font-bold text-[#23181C]">{item.name}</span>
                          <span className="text-xs text-[#6B5A60] ml-2">({item.category} • Size: {item.size} • Qty: {item.quantity})</span>
                        </div>
                        <span className="text-[#23181C] font-bold">{inr(item.price * item.quantity)}</span>
                      </div>
                    ))}
                  </div>

                  <div className="border-t border-[#F3E6EB] pt-3 flex flex-wrap items-center justify-between gap-4 text-xs text-[#5C4B51]">
                    <div>Payment: <b className="uppercase text-[#23181C]">{ord.paymentMethod}</b> ({ord.paymentStatus})</div>
                    <div className="flex items-center gap-4">
                      {ord.status === "Delivered" && (
                        <button
                          onClick={() => setReturnModalOrder(ord)}
                          className="text-[#6D1D3A] hover:underline font-bold flex items-center gap-1"
                        >
                          <RotateCcw size={13} /> Return / Refund Item
                        </button>
                      )}
                      <span className="text-sm font-extrabold text-[#6D1D3A]">Total: {inr(ord.total)}</span>
                    </div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 2: Return Requests */}
        {activeTab === "returns" && (
          <div className="space-y-6">
            <h2 className="font-serif text-xl sm:text-2xl text-[#23181C] font-bold">Return &amp; Refund Claims</h2>
            {returns.length === 0 ? (
              <div className="bg-white border border-[#EAD7DD] rounded-2xl p-12 text-center text-[#6B5A60] font-medium">
                No active or past return requests.
              </div>
            ) : (
              returns.map((ret) => (
                <div key={ret._id} className="bg-white border border-[#EAD7DD] rounded-2xl p-6 shadow-xs">
                  <div className="flex justify-between items-center border-b border-[#F3E6EB] pb-3 mb-3">
                    <div>
                      <div className="font-bold text-[#23181C]">Order #{ret.order_number}</div>
                      <div className="text-xs text-[#6B5A60] mt-0.5">Product: <b>{ret.product_name}</b></div>
                    </div>
                    <span className={`text-xs uppercase font-extrabold px-3 py-1 rounded-full ${ret.status === "Approved" ? "bg-emerald-100 text-emerald-800" :
                      ret.status === "Refund Completed" ? "bg-blue-100 text-blue-800" :
                        ret.status === "Rejected" ? "bg-rose-100 text-rose-800" : "bg-[#FDF2F4] text-[#6D1D3A]"
                      }`}>
                      {ret.status}
                    </span>
                  </div>
                  <div className="text-xs text-[#5C4B51] space-y-1.5">
                    <div><b>Reason:</b> {ret.reason} {ret.custom_reason ? `(${ret.custom_reason})` : ""}</div>
                    {ret.comments && <div><b>Comments:</b> {ret.comments}</div>}
                    <div><b>Requested Date:</b> {formatDateTime(ret.requested_at)}</div>
                  </div>
                </div>
              ))
            )}
          </div>
        )}

        {/* Tab 3: Transactions */}
        {activeTab === "transactions" && (
          <div className="space-y-6">
            <h2 className="font-serif text-xl sm:text-2xl text-[#23181C] font-bold">Payment &amp; Transaction Logs</h2>
            {transactions.length === 0 ? (
              <div className="bg-white border border-[#EAD7DD] rounded-2xl p-12 text-center text-[#6B5A60] font-medium">
                No payment transactions recorded.
              </div>
            ) : (
              <div className="bg-white border border-[#EAD7DD] rounded-2xl overflow-hidden shadow-xs">
                <div className="overflow-x-auto" style={{ WebkitOverflowScrolling: "touch" }}>
                  <table className="w-full text-left text-xs text-[#5C4B51] min-w-[540px]">
                    <thead className="bg-[#4F1229] text-[#E7CF93] uppercase tracking-wider font-extrabold">
                      <tr>
                        <th className="p-3.5">Txn ID</th>
                        <th className="p-3.5">Method</th>
                        <th className="p-3.5">Type</th>
                        <th className="p-3.5">Amount</th>
                        <th className="p-3.5">Status</th>
                        <th className="p-3.5">Date</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#F3E6EB]">
                      {transactions.map((t) => (
                        <tr key={t._id} className="hover:bg-[#FDF2F4]/60">
                          <td className="p-3.5 font-mono font-bold text-[#23181C]">{t.transaction_id}</td>
                          <td className="p-3.5 uppercase">{t.payment_method}</td>
                          <td className="p-3.5 font-semibold">{t.type}</td>
                          <td className="p-3.5 font-bold text-[#6D1D3A]">{inr(t.amount)}</td>
                          <td className="p-3.5">
                            <span className={`px-2.5 py-0.5 rounded-full text-[10px] uppercase font-bold ${t.status === "Success" ? "bg-emerald-100 text-emerald-800" : "bg-[#FDF2F4] text-[#6D1D3A]"}`}>
                              {t.status}
                            </span>
                          </td>
                          <td className="p-3.5 text-[#6B5A60]">{formatDateTime(t.created_at)}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </div>
        )}

        {/* Tab 4: Personal Details Form (Perfectly Centered & Aligned) */}
        {activeTab === "details" && (
          <div className="max-w-2xl mx-auto bg-white border border-[#EAD7DD] rounded-2xl p-6 sm:p-8 shadow-xs">
            <form onSubmit={handleUpdateProfile} className="space-y-5">
              <div className="border-b border-[#F3E6EB] pb-4 mb-2">
                <h2 className="font-serif text-xl sm:text-2xl text-[#23181C] font-bold">Edit Personal Information</h2>
                <p className="text-xs text-[#6B5A60] mt-1">Keep your delivery address and contact information updated.</p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6D1D3A] mb-1.5">Full Name</label>
                <input value={profileForm.name} onChange={(e) => setProfileForm({ ...profileForm, name: e.target.value })} className="w-full border border-[#EAD7DD] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] focus:ring-1 focus:ring-[#6D1D3A]" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6D1D3A] mb-1.5">Phone Number</label>
                <input value={profileForm.phone} onChange={(e) => setProfileForm({ ...profileForm, phone: e.target.value })} className="w-full border border-[#EAD7DD] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] focus:ring-1 focus:ring-[#6D1D3A]" />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6D1D3A] mb-1.5">Delivery Address</label>
                <input value={profileForm.address} onChange={(e) => setProfileForm({ ...profileForm, address: e.target.value })} className="w-full border border-[#EAD7DD] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] focus:ring-1 focus:ring-[#6D1D3A]" />
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6D1D3A] mb-1.5">City</label>
                  <input value={profileForm.city} onChange={(e) => setProfileForm({ ...profileForm, city: e.target.value })} className="w-full border border-[#EAD7DD] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] focus:ring-1 focus:ring-[#6D1D3A]" />
                </div>
                <div>
                  <label className="block text-xs font-bold uppercase tracking-wider text-[#6D1D3A] mb-1.5">Pincode</label>
                  <input value={profileForm.pincode} onChange={(e) => setProfileForm({ ...profileForm, pincode: e.target.value })} className="w-full border border-[#EAD7DD] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] focus:ring-1 focus:ring-[#6D1D3A]" />
                </div>
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6D1D3A] mb-1.5">Profile Photo URL (Optional)</label>
                <input value={profileForm.avatarUrl} onChange={(e) => setProfileForm({ ...profileForm, avatarUrl: e.target.value })} placeholder="https://example.com/photo.jpg" className="w-full border border-[#EAD7DD] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] focus:ring-1 focus:ring-[#6D1D3A]" />
              </div>
              <div className="pt-2 flex justify-end">
                <button type="submit" className="bg-[#6D1D3A] hover:bg-[#55142C] text-white font-bold px-7 py-3 rounded-full text-xs uppercase tracking-wider shadow-md transition-all">
                  Save Profile Changes
                </button>
              </div>
            </form>
          </div>
        )}

        {/* Tab 5: Password Form (Perfectly Centered & Aligned) */}
        {activeTab === "password" && (
          <div className="max-w-xl mx-auto bg-white border border-[#EAD7DD] rounded-2xl p-6 sm:p-8 shadow-xs">
            <form onSubmit={handleChangePassword} className="space-y-5">
              <div className="border-b border-[#F3E6EB] pb-4 mb-2">
                <h2 className="font-serif text-xl sm:text-2xl text-[#23181C] font-bold">Change Account Password</h2>
                <p className="text-xs text-[#6B5A60] mt-1">Ensure your account security with a strong new password.</p>
              </div>

              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6D1D3A] mb-1.5">Current Password</label>
                <input type="password" value={passForm.currentPassword} onChange={(e) => setPassForm({ ...passForm, currentPassword: e.target.value })} className="w-full border border-[#EAD7DD] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] focus:ring-1 focus:ring-[#6D1D3A]" required />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6D1D3A] mb-1.5">New Password</label>
                <input type="password" value={passForm.newPassword} onChange={(e) => setPassForm({ ...passForm, newPassword: e.target.value })} className="w-full border border-[#EAD7DD] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] focus:ring-1 focus:ring-[#6D1D3A]" required />
              </div>
              <div>
                <label className="block text-xs font-bold uppercase tracking-wider text-[#6D1D3A] mb-1.5">Confirm New Password</label>
                <input type="password" value={passForm.confirmPassword} onChange={(e) => setPassForm({ ...passForm, confirmPassword: e.target.value })} className="w-full border border-[#EAD7DD] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] focus:ring-1 focus:ring-[#6D1D3A]" required />
              </div>
              <div className="pt-2 flex justify-end">
                <button type="submit" className="bg-[#4F1229] hover:bg-[#6D1D3A] text-[#E7CF93] font-bold px-7 py-3 rounded-full text-xs uppercase tracking-wider shadow-md transition-all">
                  Update Password
                </button>
              </div>
            </form>
          </div>
        )}
      </div>

      {trackingModalOrder && <OrderTrackingModal order={trackingModalOrder} onClose={() => setTrackingModalOrder(null)} />}
      {returnModalOrder && <ReturnRequestModal order={returnModalOrder} onClose={() => setReturnModalOrder(null)} onSubmitted={fetchReturns} />}

      {selectedEBillOrder && (
        <div className="fixed inset-0 z-50 bg-stone-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white rounded-lg max-w-3xl w-full max-h-[90vh] overflow-y-auto relative border border-stone-300 shadow-2xl p-6">
            <button
              onClick={() => setSelectedEBillOrder(null)}
              className="absolute top-4 right-4 text-stone-400 hover:text-stone-700 p-1 font-bold z-10"
            >
              <X size={20} />
            </button>
            <EBillInvoiceComponent order={selectedEBillOrder} />
          </div>
        </div>
      )}
    </div>
  );
}

/* -------------------------- Order Tracking Modal -------------------------- */

function OrderTrackingModal({ order, onClose }) {
  const [tracking, setTracking] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!order) return;
    const token = localStorage.getItem("umas:token");
    const orderIdentifier = order._id || order.id || order.orderNumber;
    fetch(`${API_BASE}/orders/${orderIdentifier}/tracking`, {
      headers: token ? { Authorization: `Bearer ${token}` } : {},
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.tracking) setTracking(data.tracking);
        setLoading(false);
      })
      .catch((e) => setLoading(false));
  }, [order]);

  const steps = ["Order Placed", "Payment Confirmed", "Processing", "Packed", "Shipped", "Out for Delivery", "Delivered"];
  const currentStepIdx = tracking ? steps.indexOf(tracking.current_status) : steps.indexOf(order.status);

  return (
    <div className="fixed inset-0 z-50 bg-[#23181C]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-xl w-full p-6 relative border border-[#EAD7DD] shadow-2xl max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-[#6B5A60] hover:text-[#6D1D3A]"><X size={18} /></button>
        <h2 className="font-serif text-2xl text-[#23181C] font-bold mb-1">Order Progress Timeline</h2>
        <p className="text-[#6B5A60] text-xs mb-6">Tracking Order <b className="text-[#6D1D3A]">#{order.orderNumber}</b></p>

        {loading ? (
          <div className="py-8 text-center text-[#6B5A60]">Loading tracking data…</div>
        ) : (
          <div>
            {/* Horizontal Timeline Progress */}
            <div className="space-y-4 mb-8">
              <div className="text-xs uppercase tracking-wider text-[#6D1D3A] font-bold mb-2">Delivery Status Steps</div>
              <div className="flex flex-col gap-3">
                {steps.map((step, idx) => {
                  const isDone = idx <= currentStepIdx;
                  const isCurrent = idx === currentStepIdx;
                  return (
                    <div key={step} className="flex items-center gap-3">
                      <div className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold ${isCurrent ? "bg-[#6D1D3A] text-white ring-4 ring-[#FDF2F4]" :
                        isDone ? "bg-emerald-600 text-white" : "bg-[#F3E6EB] text-[#6B5A60]"
                        }`}>
                        {isDone ? <Check size={14} /> : idx + 1}
                      </div>
                      <span className={`text-sm ${isCurrent ? "font-bold text-[#6D1D3A]" : isDone ? "font-medium text-[#23181C]" : "text-[#8A757D]"}`}>
                        {step}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Timeline updates list */}
            {tracking?.timeline && tracking.timeline.length > 0 && (
              <div className="border-t border-[#EAD7DD] pt-4">
                <div className="text-xs uppercase tracking-wider text-[#6D1D3A] font-bold mb-3">Activity Updates</div>
                <div className="space-y-3">
                  {tracking.timeline.map((event, i) => (
                    <div key={i} className="bg-[#FFFBF7] p-3 rounded-xl border border-[#EAD7DD] text-xs">
                      <div className="flex justify-between font-medium text-[#23181C]">
                        <span>{event.status}</span>
                        <span className="text-[#6B5A60]">{formatDateTime(event.timestamp)}</span>
                      </div>
                      {event.description && <div className="text-[#5C4B51] mt-0.5">{event.description}</div>}
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

/* -------------------------- Return Request Modal -------------------------- */

function ReturnRequestModal({ order, onClose, onSubmitted }) {
  const [eligibility, setEligibility] = useState(null);
  const [productName, setProductName] = useState(order.items[0]?.name || "");
  const [customerPhone, setCustomerPhone] = useState(order.shipping?.phone || "");
  const [reason, setReason] = useState("Defective item");
  const [customReason, setCustomReason] = useState("");
  const [comments, setComments] = useState("");
  const [imageUrl, setImageUrl] = useState("");
  const [imageFile, setImageFile] = useState(null);
  const [imagePreview, setImagePreview] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem("umas:token");
    fetch(`${API_BASE}/returns/eligibility/${order.id}`, { headers: { Authorization: `Bearer ${token}` } })
      .then((res) => res.json())
      .then((data) => {
        setEligibility(data);
        setLoading(false);
      })
      .catch((e) => setLoading(false));
  }, [order.id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!eligibility || !eligibility.eligible) {
      return alert("This order is not eligible for return.");
    }
    const token = localStorage.getItem("umas:token");
    let proofUrl = imageUrl;

    if (imageFile && !proofUrl) {
      proofUrl = await uploadProofImage(imageFile);
      if (!proofUrl) {
        return;
      }
    }

    try {
      const res = await fetch(`${API_BASE}/returns`, {
        method: "POST",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({
          orderId: order.id,
          customerPhone,
          productName,
          reason,
          customReason,
          comments,
          imageUrls: proofUrl ? [proofUrl] : [],
        }),
      });
      const data = await res.json();
      if (res.ok) {
        alert("Return request submitted successfully!");
        onSubmitted();
        onClose();
      } else {
        alert(data.error || "Failed to submit return request.");
      }
    } catch (err) {
      alert("Error submitting return request.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-[#23181C]/75 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-md w-full p-6 relative border border-[#EAD7DD] shadow-2xl max-h-[90vh] overflow-y-auto">
        <button onClick={onClose} className="absolute top-4 right-4 text-[#6B5A60] hover:text-[#6D1D3A]"><X size={18} /></button>
        <h2 className="font-serif text-xl text-[#23181C] font-bold mb-1">Return / Refund Request</h2>
        <p className="text-[#6B5A60] text-xs mb-4">Order #{order.orderNumber}</p>

        {loading ? (
          <div className="py-6 text-center text-[#6B5A60]">Checking eligibility window…</div>
        ) : eligibility && !eligibility.eligible ? (
          <div className="bg-rose-50 text-rose-800 p-4 rounded-xl border border-rose-200 text-center text-sm font-semibold">
            {eligibility.reason || "Return Period Expired"}
          </div>
        ) : (
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="bg-[#FDF2F4] border border-[#E5C1CB] p-3 rounded-xl text-xs text-[#6D1D3A] font-semibold">
              {eligibility?.message || "Return available for 7 days after delivery"}
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6D1D3A] font-bold mb-1">Product Name</label>
              <select value={productName} onChange={(e) => setProductName(e.target.value)} className="w-full border border-[#EAD7DD] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#6D1D3A]">
                {order.items.map((it, idx) => (
                  <option key={idx} value={it.name}>{it.name} ({it.size})</option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6D1D3A] font-bold mb-1">Customer Phone Number</label>
              <input value={customerPhone} onChange={(e) => setCustomerPhone(e.target.value)} className="w-full border border-[#EAD7DD] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#6D1D3A]" required />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6D1D3A] font-bold mb-1">Return Reason</label>
              <select value={reason} onChange={(e) => setReason(e.target.value)} className="w-full border border-[#EAD7DD] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#6D1D3A]">
                <option value="Defective item">Defective item</option>
                <option value="Wrong size">Wrong size</option>
                <option value="Item damaged">Item damaged</option>
                <option value="Not as described">Not as described</option>
                <option value="Other">Other</option>
              </select>
            </div>

            {reason === "Other" && (
              <div>
                <label className="block text-xs uppercase tracking-wider text-[#6D1D3A] font-bold mb-1">Custom Reason</label>
                <input value={customReason} onChange={(e) => setCustomReason(e.target.value)} placeholder="Specify reason..." className="w-full border border-[#EAD7DD] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#6D1D3A]" required />
              </div>
            )}

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6D1D3A] font-bold mb-1">Additional Comments</label>
              <textarea rows={2} value={comments} onChange={(e) => setComments(e.target.value)} className="w-full border border-[#EAD7DD] rounded-xl p-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]" />
            </div>

            <div>
              <label className="block text-xs uppercase tracking-wider text-[#6D1D3A] font-bold mb-1">Damage / Proof Image</label>
              <input
                type="file"
                accept="image/*"
                onChange={(e) => {
                  const file = e.target.files?.[0];
                  if (file) {
                    setImageFile(file);
                    setImagePreview(URL.createObjectURL(file));
                    setImageUrl("");
                  }
                }}
                className="w-full text-xs text-[#5C4B51]"
              />
              <p className="text-xs text-[#6B5A60] mt-2">Upload a photo of the damage or issue. This helps admin verify your return faster.</p>
              {imagePreview && (
                <div className="mt-3">
                  <img src={imagePreview} alt="Damage preview" className="w-full h-40 object-cover rounded-xl border border-[#EAD7DD]" />
                </div>
              )}
              <div className="mt-3">
                <label className="block text-xs uppercase tracking-wider text-[#6D1D3A] font-bold mb-1">Or provide existing image URL</label>
                <input value={imageUrl} onChange={(e) => { setImageUrl(e.target.value); setImagePreview(""); setImageFile(null); }} placeholder="https://example.com/photo.jpg" className="w-full border border-[#EAD7DD] rounded-xl px-3 py-2 text-sm focus:outline-none focus:border-[#6D1D3A]" />
              </div>
            </div>

            <button type="submit" className="w-full bg-[#6D1D3A] hover:bg-[#4F1229] text-white font-bold py-2.5 rounded-full text-sm transition-colors">
              Submit Return Request
            </button>
          </form>
        )}
      </div>
    </div>
  );
}

/* ----------------------- New Product Launches Modal ----------------------- */

function NewLaunchesModal({ products = [], onClose, onSelectProduct }) {
  const newProducts = useMemo(() => {
    // Show top 5 latest added or updated products regardless of tag type
    return (products || []).slice(0, 5);
  }, [products]);

  return (
    <div className="fixed inset-0 z-50 bg-[#23181C]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-white rounded-2xl max-w-4xl w-full max-h-[90vh] flex flex-col relative border border-[#E5C1CB] shadow-2xl overflow-hidden animate-in fade-in zoom-in-95 duration-200">
        <div className="bg-gradient-to-r from-[#4F1229] via-[#6D1D3A] to-[#4F1229] text-white p-5 flex items-center justify-between border-b border-[#C9A24D]/30">
          <div>
            <span className="text-[#E7CF93] text-[10px] tracking-[0.3em] uppercase block font-semibold mb-0.5">Latest Boutique Updates</span>
            <h2 className="font-serif text-xl sm:text-2xl text-white flex items-center gap-2 font-bold">
              <Sparkles size={20} className="text-[#E7CF93]" /> New Product Launches &amp; Updates
            </h2>
          </div>
          <button onClick={onClose} className="p-2 text-white/75 hover:text-[#E7CF93] transition-colors">
            <X size={22} />
          </button>
        </div>

        <div className="p-6 overflow-y-auto flex-1 bg-[#FFFBF7]">
          <p className="text-[#5C4B51] text-sm mb-6 font-medium">
            Explore our 5 latest arrivals and newly updated boutique creations — full view of fresh weaves and couture:
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {newProducts.map((product) => {
              const pct = discountPct(product.price, product.mrp);
              const imgUrl = getImageUrl(product.imageUrl || product.image_url);
              return (
                <div
                  key={product.id || product._id}
                  onClick={() => { onSelectProduct(product); onClose(); }}
                  className="bg-white border border-[#EAD7DD] rounded-2xl p-4 flex flex-col justify-between hover:border-[#C9A24D] hover:shadow-xl transition-all cursor-pointer group"
                >
                  <div>
                    {/* Full Product Image Card Container */}
                    <div className="relative h-64 sm:h-72 w-full rounded-xl overflow-hidden bg-[#FDF2F4] border border-[#EAD7DD] flex items-center justify-center shadow-inner">
                      {imgUrl ? (
                        <img
                          src={imgUrl}
                          alt={product.name}
                          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                        />
                      ) : (
                        <ProductArt category={product.category} tag={product.tag} size="h-full" />
                      )}
                      {product.tag && (
                        <span className="absolute top-2.5 left-2.5 bg-[#C9A24D] text-[#23181C] text-[10px] font-extrabold px-2.5 py-0.5 rounded-full uppercase shadow-md tracking-wider">
                          {product.tag}
                        </span>
                      )}
                    </div>
                    <div className="text-[10px] uppercase tracking-widest text-[#A67C2E] font-bold mt-3">{product.category}</div>
                    <div className="font-serif text-base text-[#23181C] group-hover:text-[#6D1D3A] font-bold leading-snug line-clamp-1 mt-0.5">
                      {product.name}
                    </div>
                  </div>
                  <div className="mt-4 pt-3 border-t border-[#F3E6EB] flex items-center justify-between">
                    <div>
                      <span className="text-[#6D1D3A] font-extrabold text-base">{inr(product.price)}</span>
                      {pct > 0 && <span className="text-[#8A757D] text-xs line-through ml-1.5">{inr(product.mrp)}</span>}
                    </div>
                    <span className="text-[#6D1D3A] text-xs font-extrabold flex items-center gap-1 group-hover:translate-x-1 transition-transform">
                      View <ArrowRight size={14} />
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        <div className="bg-white p-4 border-t border-[#EAD7DD] text-right">
          <button
            onClick={onClose}
            className="bg-[#6D1D3A] hover:bg-[#4F1229] text-white text-xs font-bold uppercase tracking-widest px-7 py-2.5 rounded-full transition-colors shadow-md"
          >
            Close Window
          </button>
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- Auth Modal & CAPTCHA --------------------------------- */

function AuthModal({ onClose, onLogin, onSignup, error }) {
  const [tab, setTab] = useState("login");
  const [form, setForm] = useState({ name: "", email: "", password: "", phone: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [captcha, setCaptcha] = useState({ text: "", token: "" });
  const [captchaAnswer, setCaptchaAnswer] = useState("");

  useEffect(() => {
    fetchCaptcha();
  }, []);

  const fetchCaptcha = async () => {
    try {
      const res = await fetch(`${API_BASE}/auth/captcha`);
      const data = await res.json();
      setCaptcha(data);
      setCaptchaAnswer("");
    } catch (e) {
      console.error("Error fetching CAPTCHA:", e);
    }
  };
  const [forgotMode, setForgotMode] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotNewPassword, setForgotNewPassword] = useState("");
  const [forgotConfirm, setForgotConfirm] = useState("");
  const [forgotLoading, setForgotLoading] = useState(false);

  const startForgot = () => {
    setForgotMode(true);
    setForgotEmail(form.email || "");
    setForgotNewPassword("");
    setForgotConfirm("");
  };

  const submitDirectReset = async () => {
    if (!forgotEmail || !forgotNewPassword) return alert("Email and new password are required.");
    if (forgotNewPassword.length < 6) return alert("Password must be at least 6 characters.");
    if (forgotNewPassword !== forgotConfirm) return alert("Passwords do not match.");
    setForgotLoading(true);
    try {
      const res = await fetch(`${API_BASE}/auth/reset-password-direct`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail, newPassword: forgotNewPassword }),
      });
      const data = await res.json();
      if (res.ok) {
        alert(data.message || "Password updated. Please login.");
        setForgotMode(false);
        setTab("login");
        setForm((f) => ({ ...f, email: forgotEmail, password: "" }));
      } else {
        alert(data.error || "Failed to update password.");
      }
    } catch (e) {
      alert("Error updating password.");
    } finally {
      setForgotLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!captchaAnswer) return alert("Please solve the CAPTCHA question.");
    setSubmitting(true);
    try {
      if (tab === "login") {
        await onLogin(form.email, form.password, captcha.token, captchaAnswer);
      } else {
        await onSignup({
          name: form.name,
          email: form.email,
          password: form.password,
          phone: form.phone,
          captchaToken: captcha.token,
          captchaAnswer,
        });
      }
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] bg-[#23181C]/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-4 animate-in fade-in duration-200 overflow-y-auto">
      <div className="bg-[#FFFBF7] rounded-3xl max-w-md w-full overflow-hidden relative border border-[#C9A24D]/50 shadow-2xl my-auto max-h-[94vh] flex flex-col">
        {/* Top Burgundy Header Banner */}
        <div className="bg-gradient-to-r from-[#4F1229] via-[#6D1D3A] to-[#56132C] text-white px-6 py-5 text-center relative shrink-0">
          <button
            onClick={onClose}
            className="absolute top-4 right-4 text-white/75 hover:text-white bg-white/10 hover:bg-white/20 p-1.5 rounded-full transition-colors"
            aria-label="Close authentication modal"
          >
            <X size={18} />
          </button>
          <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-[#C9A24D] bg-[#FFFBF7] mx-auto mb-2.5 shadow-md">
            <img src="/logo.png" alt="Uma's Fashion & Boutique" className="w-full h-full object-contain" />
          </div>
          <span className="text-[#E7CF93] text-[10px] tracking-[0.26em] font-bold uppercase block">
            Uma's Fashion &amp; Boutique
          </span>
          <h2 className="font-serif text-2xl text-white font-bold mt-0.5">
            {tab === "login" ? "Welcome Back" : "Join Our Boutique"}
          </h2>
          <p className="text-[11px] text-[#F3E6EB] mt-0.5">
            {tab === "login"
              ? "Sign in to manage orders, wishlist & official E-Bills"
              : "Quick registration — unlock exclusive boutique privileges"}
          </p>
        </div>

        {/* Scrollable Body */}
        <div className="p-6 overflow-y-auto flex-1">
          {/* Tab Switcher */}
          <div className="grid grid-cols-2 bg-[#FDF2F4] p-1 rounded-full border border-[#EAD7DD] mb-5">
            <button
              type="button"
              onClick={() => {
                setTab("login");
                setForgotMode(false);
              }}
              className={`py-2 text-center text-xs tracking-wider uppercase font-bold rounded-full transition-all ${
                tab === "login" ? "bg-[#6D1D3A] text-white shadow-sm" : "text-[#6B5860] hover:text-[#6D1D3A]"
              }`}
            >
              Login
            </button>
            <button
              type="button"
              onClick={() => {
                setTab("signup");
                setForgotMode(false);
              }}
              className={`py-2 text-center text-xs tracking-wider uppercase font-bold rounded-full transition-all ${
                tab === "signup" ? "bg-[#6D1D3A] text-white shadow-sm" : "text-[#6B5860] hover:text-[#6D1D3A]"
              }`}
            >
              Register
            </button>
          </div>

          {error && (
            <div className="bg-rose-50 text-rose-800 p-3 rounded-xl text-xs mb-4 border border-rose-200 font-semibold flex items-center gap-2">
              <AlertCircle size={15} className="shrink-0" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-3.5">
            {tab === "signup" && (
              <div>
                <label className="block text-[11px] font-bold text-[#4F1229] uppercase tracking-wider mb-1">Full Name *</label>
                <input
                  placeholder="Enter your full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  className="w-full bg-white border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] transition-all"
                  required
                />
              </div>
            )}

            <div>
              <label className="block text-[11px] font-bold text-[#4F1229] uppercase tracking-wider mb-1">Email Address *</label>
              <input
                type="email"
                placeholder="name@example.com"
                value={form.email}
                onChange={(e) => setForm({ ...form, email: e.target.value })}
                className="w-full bg-white border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] transition-all"
                required
              />
            </div>

            <div>
              <label className="block text-[11px] font-bold text-[#4F1229] uppercase tracking-wider mb-1">Password *</label>
              <div className="relative">
                <input
                  type={showPassword ? "text" : "password"}
                  placeholder="At least 6 characters"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  className="w-full bg-white border border-[#E5D5DA] rounded-xl pl-4 pr-10 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] transition-all"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A5A6B] hover:text-[#6D1D3A]"
                  aria-label={showPassword ? "Hide password" : "Show password"}
                >
                  {showPassword ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>

            {tab === "login" && !forgotMode && (
              <div className="text-right">
                <button type="button" onClick={startForgot} className="text-xs text-[#6D1D3A] hover:underline font-semibold">
                  Forgot password?
                </button>
              </div>
            )}

            {forgotMode && (
              <div className="bg-[#FDF2F4] p-4 rounded-2xl border border-[#E8CAD4] space-y-2.5 mt-2">
                <div className="text-xs text-[#4F1229] font-bold">Reset Account Password</div>
                <input
                  type="email"
                  placeholder="Email address"
                  value={forgotEmail}
                  onChange={(e) => setForgotEmail(e.target.value)}
                  className="w-full bg-white border border-[#E5D5DA] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#6D1D3A]"
                />
                <input
                  type="password"
                  placeholder="New password (min 6 chars)"
                  value={forgotNewPassword}
                  onChange={(e) => setForgotNewPassword(e.target.value)}
                  className="w-full bg-white border border-[#E5D5DA] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#6D1D3A]"
                />
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={forgotConfirm}
                  onChange={(e) => setForgotConfirm(e.target.value)}
                  className="w-full bg-white border border-[#E5D5DA] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#6D1D3A]"
                />
                <div className="flex gap-2 justify-end pt-1">
                  <button type="button" onClick={() => setForgotMode(false)} className="px-3.5 py-1.5 rounded-full text-xs border border-[#EAD7DD] bg-white font-semibold">
                    Cancel
                  </button>
                  <button
                    type="button"
                    onClick={submitDirectReset}
                    disabled={forgotLoading}
                    className="px-4 py-1.5 rounded-full text-xs bg-[#6D1D3A] text-white font-bold"
                  >
                    {forgotLoading ? "Updating…" : "Update Password"}
                  </button>
                </div>
              </div>
            )}

            {tab === "signup" && (
              <div>
                <label className="block text-[11px] font-bold text-[#4F1229] uppercase tracking-wider mb-1">Phone Number (Optional)</label>
                <input
                  placeholder="+91 9876543210"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  className="w-full bg-white border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A] transition-all"
                />
                <p className="text-[10px] text-[#6B5860] mt-1">Delivery address can be entered or saved during checkout.</p>
              </div>
            )}

            {/* CAPTCHA Protection Section */}
            <div className="bg-[#FDF2F4]/80 p-3.5 rounded-2xl border border-[#EAD7DD] mt-2">
              <div className="flex items-center justify-between mb-2">
                <span className="text-[10px] uppercase tracking-widest text-[#6D1D3A] font-extrabold">Security Verification</span>
                <button type="button" onClick={fetchCaptcha} className="text-[#6D1D3A] hover:underline text-xs flex items-center gap-1 font-bold">
                  <RefreshCw size={11} /> Refresh
                </button>
              </div>
              <div className="flex items-center gap-2.5">
                <div className="bg-[#4F1229] text-[#E7CF93] px-3.5 py-2 rounded-xl font-mono font-bold text-sm tracking-widest shrink-0 shadow-inner border border-[#C9A24D]/40">
                  {captcha.text || "..."}
                </div>
                <input
                  type="text"
                  placeholder="Answer"
                  value={captchaAnswer}
                  onChange={(e) => setCaptchaAnswer(e.target.value)}
                  className="w-full bg-white border border-[#E5D5DA] rounded-xl px-3 py-2 text-xs focus:outline-none focus:border-[#6D1D3A]"
                  required
                />
              </div>
            </div>

            <button
              type="submit"
              disabled={submitting}
              className="w-full bg-[#6D1D3A] hover:bg-[#55142C] disabled:opacity-50 text-white font-bold uppercase tracking-wider py-3.5 rounded-full text-xs mt-3 shadow-lg shadow-[#6D1D3A]/20 transition-all"
            >
              {submitting ? "Please wait..." : tab === "login" ? "Login to Account" : "Create Boutique Account"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}


class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error };
  }

  componentDidCatch(error, errorInfo) {
    console.error("React Error Boundary Caught Error:", error, errorInfo);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-stone-950 text-stone-100 flex flex-col items-center justify-center p-6 text-center">
          <div className="bg-stone-900 border border-amber-500/30 p-8 rounded-2xl max-w-lg shadow-2xl space-y-4">
            <h1 className="font-serif text-3xl text-amber-300 font-bold">Uma's Fashion & Boutique</h1>
            <p className="text-stone-300 text-sm">
              We encountered a minor display issue. Click below to refresh and restore your store session.
            </p>
            <div className="bg-stone-950 p-3 rounded-lg border border-stone-800 font-mono text-xs text-rose-400 text-left overflow-x-auto max-h-32">
              {String(this.state.error?.message || this.state.error)}
            </div>
            <button
              onClick={() => { window.location.hash = "home"; window.location.reload(); }}
              className="bg-amber-500 hover:bg-amber-400 text-stone-950 font-bold px-6 py-2.5 rounded-full transition-all shadow-lg shadow-amber-500/20"
            >
              Reload Website
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}

function ResetPasswordTokenModal({ token, onClose, showToast }) {
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    if (newPassword.length < 6) return setError("Password must be at least 6 characters.");
    if (newPassword !== confirmPassword) return setError("Passwords do not match.");
    setSaving(true);
    try {
      const res = await fetch(`${API_BASE}/auth/reset-password`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, newPassword }),
      });
      const data = await res.json();
      if (!res.ok) return setError(data.error || "Invalid or expired reset link.");
      showToast?.("Password updated cleanly! Please login.");
      onClose();
    } catch {
      setError("Network error while resetting password.");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="fixed inset-0 z-[90] bg-[#23181C]/75 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#FFFBF7] rounded-3xl max-w-md w-full border border-[#EAD7DD] shadow-2xl overflow-hidden">
        <div className="bg-gradient-to-r from-[#4F1229] via-[#6D1D3A] to-[#4F1229] px-6 py-5 text-white flex items-center justify-between">
          <div>
            <div className="text-[10px] uppercase tracking-[0.22em] text-[#E7CF93] font-bold">Uma's Boutique Security</div>
            <h2 className="font-serif text-xl font-bold mt-0.5">Set New Password</h2>
          </div>
          <button onClick={onClose} className="text-white/80 hover:text-white p-1"><X size={18} /></button>
        </div>
        <form onSubmit={handleSubmit} className="p-6 space-y-4">
          {error && <div className="bg-rose-50 border border-rose-200 text-rose-700 text-xs rounded-xl p-3">{error}</div>}
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4F1229] mb-1">New Password</label>
            <input type="password" value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={6} className="w-full bg-white border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]" />
          </div>
          <div>
            <label className="block text-[11px] font-bold uppercase tracking-wider text-[#4F1229] mb-1">Confirm Password</label>
            <input type="password" value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={6} className="w-full bg-white border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]" />
          </div>
          <button type="submit" disabled={saving} className="w-full bg-[#6D1D3A] hover:bg-[#55142C] text-white font-bold text-xs uppercase tracking-wider py-3 rounded-full shadow-md">
            {saving ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}

/* -------------------------------- Main App --------------------------------- */

// Views that should NOT be restored on page refresh (transient/payment states)
const TRANSIENT_VIEWS = new Set(["upi", "checkout", "confirmation"]);

export default function App() {
  return (
    <ErrorBoundary>
      <AppContent />
    </ErrorBoundary>
  );
}

function AppContent() {
  // ── State declarations ────────────────────────────────────────────────────
  const [view, setViewRaw] = useState(() => {
    if (typeof window !== "undefined") {
      localStorage.removeItem("umas:upiOrderId");
      if (sessionStorage.getItem("umas:view") === "upi") {
        sessionStorage.removeItem("umas:view");
      }
      if (window.location.hash === "#upi") {
        window.location.hash = "";
      }
      const isNewSession = !sessionStorage.getItem("umas:session_active");
      if (isNewSession) {
        sessionStorage.setItem("umas:session_active", "true");
        localStorage.removeItem("umas:view");
        window.location.hash = "";
        return "home";
      }
    }
    const hash = window.location.hash.replace("#", "");
    if (["home", "shop", "search", "wishlist", "cart", "checkout", "account", "tracking", "about", "contact", "admin", "product"].includes(hash)) return hash;
    const saved = sessionStorage.getItem("umas:view");
    if (saved && !TRANSIENT_VIEWS.has(saved) && saved !== "upi") return saved;
    return "home";
  });
  const [fullZoomImage, setFullZoomImage] = useState(null);
  const [resetToken, setResetToken] = useState(() => {
    if (typeof window === "undefined") return null;
    const t = new URLSearchParams(window.location.search).get("resetToken");
    return t || null;
  });
  const [quickViewProduct, setQuickViewProduct] = useState(null);
  const [promoSettings, setPromoSettings] = useState(null);
  const [products, setProducts] = useState([]);
  const [cart, setCart] = useState([]);
  const [wishlistIds, setWishlistIds] = useState(() => {
    try {
      const saved = typeof window !== "undefined" ? localStorage.getItem("umas:wishlist") : null;
      return saved ? JSON.parse(saved) : [];
    } catch {
      return [];
    }
  });
  const [orders, setOrders] = useState([]);
  const [adminOrders, setAdminOrders] = useState([]);
  const [adminStats, setAdminStats] = useState(null);
  const [currentUser, setCurrentUser] = useState(null);
  const [categoryFilter, setCategoryFilter] = useState(null);
  const [search, setSearch] = useState("");
  const [activeProduct, setActiveProduct] = useState(null);
  const [lastOrder, setLastOrder] = useState(null);
  const [upiOrder, setUpiOrder] = useState(null);
  const [hasRestoredOrder, setHasRestoredOrder] = useState(false);
  const [adminStatsFilter, setAdminStatsFilter] = useState("This Month");
  const [authOpen, setAuthOpen] = useState(false);
  const [authError, setAuthError] = useState("");
  const [pendingAction, setPendingAction] = useState(null);
  const [toast, setToast] = useState("");
  const [loaded, setLoaded] = useState(false);
  const [showNewLaunchesModal, setShowNewLaunchesModal] = useState(false);
  const [seasonalTheme, setSeasonalTheme] = useState(() => {
    const cached = typeof window !== "undefined" ? localStorage.getItem("umas:activeTheme") : null;
    if (!cached || cached === "diwali") {
      if (typeof window !== "undefined") localStorage.setItem("umas:activeTheme", "boutique");
      return "boutique";
    }
    return cached;
  });

  const [categories, setCategories] = useState(DEFAULT_CATEGORIES);

  const persistCategoriesToDB = async (updatedList) => {
    const token = localStorage.getItem("umas:token");
    try {
      await fetch(`${API_BASE}/settings/admin/categories`, {
        method: "PUT",
        headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
        body: JSON.stringify({ categories: updatedList }),
      });
    } catch (e) {
      console.error("Failed to persist categories:", e);
    }
  };

  const handleAddCategory = (newCat) => {
    if (!newCat || !newCat.trim()) return;
    const trimmed = newCat.trim();
    if (categories.some((c) => c.toLowerCase() === trimmed.toLowerCase())) {
      alert("Category already exists!");
      return;
    }
    const updated = [...categories, trimmed];
    setCategories(updated);
    persistCategoriesToDB(updated);
    showToast(`Category "${trimmed}" added! All customers will now see it in the shop.`);
  };

  const handleDeleteCategory = (catToDelete) => {
    if (categories.length <= 1) {
      alert("Must keep at least one category.");
      return;
    }
    if (!confirm(`Are you sure you want to remove the "${catToDelete}" category? Customers will no longer see it in the shop.`)) return;
    const updated = categories.filter((c) => c !== catToDelete);
    setCategories(updated);
    persistCategoriesToDB(updated);
    showToast(`Category "${catToDelete}" removed. Customers will no longer see it.`);
  };

  // ── setView: guest sees Home only; other pages prompt login and resume ────
  const applyView = (nextView) => {
    setViewRaw(nextView);
    if (!TRANSIENT_VIEWS.has(nextView)) {
      sessionStorage.setItem("umas:view", nextView);
      window.location.hash = nextView;
    }
  };

  const setView = (nextView) => {
    if (nextView !== "home" && !currentUser) {
      setPendingAction(() => () => applyView(nextView));
      setAuthOpen(true);
      showToast("Please login to explore & shop.");
      return;
    }
    applyView(nextView);
  };

  // Scroll to top whenever view changes
  useEffect(() => { window.scrollTo({ top: 0, behavior: "instant" }); }, [view, activeProduct]);

  // Sync hash changes from back/forward buttons
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace("#", "");
      if (["home", "shop", "search", "wishlist", "cart", "checkout", "account", "tracking", "about", "contact", "admin"].includes(hash)) {
        if (hash !== "home" && !localStorage.getItem("umas:token")) {
          setViewRaw("home");
          window.location.hash = "home";
          setAuthOpen(true);
          return;
        }
        setViewRaw(hash);
      }
    };
    window.addEventListener("hashchange", handleHashChange);
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  // React to Admin theme changes dispatched via localStorage storage event
  useEffect(() => {
    const handleStorageTheme = (e) => {
      if (e.key === "umas:activeTheme" && e.newValue) {
        setSeasonalTheme(e.newValue);
      }
    };
    window.addEventListener("storage", handleStorageTheme);
    return () => window.removeEventListener("storage", handleStorageTheme);
  }, []);

  // Cross-Device Cart Sync: Re-fetch cart when tab or window comes into focus
  useEffect(() => {
    const handleSyncOnFocus = () => {
      if (document.visibilityState === "visible") {
        const token = localStorage.getItem("umas:token");
        if (token) {
          fetchCart(token);
        }
      }
    };
    document.addEventListener("visibilitychange", handleSyncOnFocus);
    window.addEventListener("focus", handleSyncOnFocus);
    return () => {
      document.removeEventListener("visibilitychange", handleSyncOnFocus);
      window.removeEventListener("focus", handleSyncOnFocus);
    };
  }, []);

  useEffect(() => { initApp(); }, []);

  useEffect(() => {
    if (currentUser?.isAdmin) fetchAdminData();
  }, [adminStatsFilter]);

  const fetchActiveTheme = async () => {
    try {
      const res = await fetch(`${API_BASE}/settings/active-theme`);
      const data = await res.json();
      if (res.ok && data.activeTheme) {
        const theme = data.activeTheme === "diwali" ? "boutique" : data.activeTheme;
        setSeasonalTheme(theme);
        localStorage.setItem("umas:activeTheme", theme);
      }
    } catch (e) {
      console.error("Error fetching active theme:", e);
    }
  };

  const fetchPromoSettings = async () => {
    try {
      const res = await fetch(`${API_BASE}/settings/promo`);
      const data = await res.json();
      if (res.ok && data.promoSettings) setPromoSettings(data.promoSettings);
    } catch (e) {
      console.error("Error fetching promo settings:", e);
    }
  };

  const fetchCategories = async () => {
    try {
      const res = await fetch(`${API_BASE}/settings/categories`);
      const data = await res.json();
      if (res.ok && Array.isArray(data.categories) && data.categories.length > 0) {
        setCategories(data.categories);
      }
    } catch (e) {
      console.error("Error fetching categories:", e);
    }
  };

  const showToast = (msg) => {
    setToast(msg);
    setTimeout(() => setToast(""), 4000);
  };

  const initApp = async () => {
    await fetchActiveTheme();
    await fetchCategories();
    await fetchProducts();
    await fetchPromoSettings();

    if (typeof window !== "undefined") {
      const sharedId = new URLSearchParams(window.location.search).get("product");
      if (sharedId) {
        try {
          const pRes = await fetch(`${API_BASE}/products/${encodeURIComponent(sharedId)}`);
          const pData = await pRes.json();
          if (pRes.ok && pData.product) {
            if (localStorage.getItem("umas:token")) {
              setActiveProduct(pData.product);
              setViewRaw("product");
            } else {
              setPendingAction(() => () => {
                setActiveProduct(pData.product);
                setViewRaw("product");
                sessionStorage.setItem("umas:view", "product");
              });
              setAuthOpen(true);
            }
          }
        } catch {}
      }
    }

    const token = localStorage.getItem("umas:token");
    if (token) {
      await fetchMe(token);
    } else {
      // Guest sees frontend homepage only until signed in
      setViewRaw("home");
      sessionStorage.setItem("umas:view", "home");
      if (window.location.hash && window.location.hash !== "#home") {
        window.location.hash = "";
      }
    }
    setLoaded(true);
  };

  const persistUpiOrder = (order) => {
    if (!order?.id) return;
    localStorage.setItem("umas:upiOrderId", order.id);
    localStorage.removeItem("umas:lastOrderId");
  };

  const persistLastOrder = (order) => {
    if (!order?.id) return;
    localStorage.setItem("umas:lastOrderId", order.id);
    localStorage.removeItem("umas:upiOrderId");
  };

  const clearStoredOrderState = () => {
    localStorage.removeItem("umas:upiOrderId");
    localStorage.removeItem("umas:lastOrderId");
  };

  const cancelPendingUpiOrder = () => {
    clearStoredOrderState();
    setUpiOrder(null);
    showToast("Payment cancelled. Your products are safely saved in your cart.");
    setView("cart");
  };

  const goToShop = () => {
    if (upiOrder) {
      cancelPendingUpiOrder();
      return;
    }
    setView("shop");
  };

  const handleSetView = (nextView) => {
    if (upiOrder && nextView !== "upi" && nextView !== "checkout") {
      cancelPendingUpiOrder();
      return;
    }
    setView(nextView);
  };

  const restoreStoredOrderState = async (token) => {
    if (!token) return;
    const upiOrderId = localStorage.getItem("umas:upiOrderId");
    const lastOrderId = localStorage.getItem("umas:lastOrderId");

    let idToRestore = upiOrderId || lastOrderId;
    if (!idToRestore) {
      setHasRestoredOrder(true);
      return;
    }

    try {
      const res = await fetch(`${API_BASE}/orders/${idToRestore}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (!res.ok || !data.order) {
        clearStoredOrderState();
        setHasRestoredOrder(true);
        return;
      }

      const order = data.order;
      setLastOrder(order);
    } catch (e) {
      console.error("Failed to restore pending order state:", e);
    } finally {
      setHasRestoredOrder(true);
    }
  };

  useEffect(() => {
    if (currentUser && !hasRestoredOrder) {
      restoreStoredOrderState(localStorage.getItem("umas:token"));
    }
  }, [currentUser, hasRestoredOrder]);

  const fetchProducts = async () => {
    try {
      const res = await fetch(`${API_BASE}/products`);
      const data = await res.json();
      if (res.ok) setProducts(data.products || []);
    } catch (e) {
      console.error("Error fetching products:", e);
    }
  };

  const syncWishlistOnLogin = async (token) => {
    try {
      const localList = (() => {
        try {
          const saved = localStorage.getItem("umas:wishlist");
          return saved ? JSON.parse(saved) : [];
        } catch {
          return [];
        }
      })();
      if (localList.length > 0) {
        const res = await fetch(`${API_BASE}/wishlist/sync`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ productIds: localList }),
        });
        const data = await res.json();
        if (res.ok && Array.isArray(data.productIds)) {
          setWishlistIds(data.productIds);
          localStorage.setItem("umas:wishlist", JSON.stringify(data.productIds));
          return;
        }
      }
      const res = await fetch(`${API_BASE}/wishlist`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && Array.isArray(data.productIds)) {
        setWishlistIds(data.productIds);
        localStorage.setItem("umas:wishlist", JSON.stringify(data.productIds));
      }
    } catch (e) {
      console.error("Error syncing wishlist:", e);
    }
  };

  const toggleWishlist = async (product) => {
    if (!currentUser) {
      setPendingAction(() => () => toggleWishlist(product));
      setAuthOpen(true);
      showToast("Please login to save items to your wishlist.");
      return;
    }
    const pid = String(product.id || product._id);
    const exists = wishlistIds.includes(pid);
    const optimistic = exists ? wishlistIds.filter((id) => id !== pid) : [...wishlistIds, pid];
    setWishlistIds(optimistic);
    localStorage.setItem("umas:wishlist", JSON.stringify(optimistic));
    showToast(exists ? `Removed ${product.name} from Wishlist` : `Saved ${product.name} to Wishlist`);

    const token = localStorage.getItem("umas:token");
    if (token) {
      try {
        const res = await fetch(`${API_BASE}/wishlist/toggle`, {
          method: "POST",
          headers: { "Content-Type": "application/json", Authorization: `Bearer ${token}` },
          body: JSON.stringify({ productId: pid }),
        });
        const data = await res.json();
        if (res.ok && Array.isArray(data.productIds)) {
          setWishlistIds(data.productIds);
          localStorage.setItem("umas:wishlist", JSON.stringify(data.productIds));
        }
      } catch (e) {
        console.error("Error toggling server wishlist:", e);
      }
    }
  };

  const fetchMe = async (token) => {
    try {
      const res = await fetch(`${API_BASE}/auth/me`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok && data.user) {
        setCurrentUser(data.user);
        await fetchCart(token);
        await fetchMyOrders(token);
        await syncWishlistOnLogin(token);
        if (data.user.isAdmin) {
          await fetchAdminData();
        }
      } else {
        localStorage.removeItem("umas:token");
      }
    } catch (e) {
      console.error("Error fetching auth state:", e);
    }
  };

  const fetchMyOrders = async (token) => {
    try {
      const res = await fetch(`${API_BASE}/orders/my-orders`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) setOrders(data.orders || []);
    } catch (e) {
      console.error("Error fetching orders:", e);
    }
  };

  const fetchAdminData = async () => {
    const token = localStorage.getItem("umas:token");
    if (!token) return;
    try {
      const statsQuery = adminStatsFilter ? `?filter=${encodeURIComponent(adminStatsFilter)}` : "";
      const sRes = await fetch(`${API_BASE}/admin/stats${statsQuery}`, { headers: { Authorization: `Bearer ${token}` } });
      const sData = await sRes.json();
      if (sRes.ok) setAdminStats(sData);

      const oRes = await fetch(`${API_BASE}/admin/orders`, { headers: { Authorization: `Bearer ${token}` } });
      const oData = await oRes.json();
      if (oRes.ok) setAdminOrders(oData.orders || []);
    } catch (e) {
      console.error("Error fetching admin stats:", e);
    }
  };

  const fetchCart = async (token) => {
    const t = token || localStorage.getItem('umas:token');
    try {
      const res = await fetch(`${API_BASE}/cart`, { headers: t ? { Authorization: `Bearer ${t}` } : {} });
      const data = await res.json();
      if (res.ok) setCart(data.items || []);
    } catch (e) {
      console.error('Error fetching cart:', e);
    }
  };

  const handleLogin = async (email, password, captchaToken, captchaAnswer) => {
    setAuthError("");
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password, captchaToken, captchaAnswer }),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("umas:token", data.token);
        setCurrentUser(data.user);
        setAuthOpen(false);
        await fetchCart(data.token);
        await fetchMyOrders(data.token);
        await syncWishlistOnLogin(data.token);
        if (data.user.isAdmin) {
          await fetchAdminData();
        }
        showToast("Logged in successfully!");
        if (pendingAction) {
          const act = pendingAction;
          setPendingAction(null);
          act();
        }
      } else {
        setAuthError(data.error || "Login failed.");
      }
    } catch (e) {
      setAuthError("Network error.");
    }
  };

  const handleSignup = async (payload) => {
    setAuthError("");
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      const data = await res.json();
      if (res.ok) {
        localStorage.setItem("umas:token", data.token);
        setCurrentUser(data.user);
        setAuthOpen(false);
        await fetchCart(data.token);
        await syncWishlistOnLogin(data.token);
        showToast("Account created successfully!");
        if (pendingAction) {
          const act = pendingAction;
          setPendingAction(null);
          act();
        }
      } else {
        setAuthError(data.error || "Registration failed.");
      }
    } catch (e) {
      setAuthError("Network error.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("umas:token");
    setCurrentUser(null);
    setCart([]);
    setOrders([]);
    setView("home");
    clearStoredOrderState();
    showToast("Logged out successfully.");
  };

  const uploadProofImage = async (file) => {
    const token = localStorage.getItem("umas:token");
    if (!file || !token) return null;
    const formData = new FormData();
    formData.append("image", file);
    try {
      const res = await fetch(`${API_BASE}/upload`, {
        method: "POST",
        headers: { Authorization: `Bearer ${token}` },
        body: formData,
      });
      const data = await res.json();
      if (res.ok) return data.imageUrl;
      alert(data.error || "Failed to upload proof image.");
    } catch (e) {
      alert("Error uploading proof image.");
    }
    return null;
  };

  const addToCart = async (product, size, quantity, overrideToken = null) => {
    const token = overrideToken || localStorage.getItem("umas:token");
    if (!currentUser && !overrideToken) {
      setPendingAction(() => async () => {
        const freshToken = localStorage.getItem("umas:token");
        if (freshToken) await addToCart(product, size, quantity, freshToken);
      });
      setAuthOpen(true);
      showToast("Please login to add items to your bag.");
      return;
    }
    try {
      const res = await fetch(`${API_BASE}/cart`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: product.id, size, quantity }),
      });
      const data = await res.json();
      if (res.ok) {
        await fetchCart();
        showToast(`Added ${quantity} × ${product.name} to cart.`);
      } else {
        alert(data.error || "Failed to add to cart.");
      }
    } catch (e) {
      alert("Error adding item to cart.");
    }
  };

  const updateQty = async (cartItemId, quantity) => {
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/cart/${cartItemId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ quantity }),
      });
      const data = await res.json();
      if (res.ok) await fetchCart();
    } catch (e) {
      console.error(e);
    }
  };

  const removeItem = async (cartItemId) => {
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/cart/${cartItemId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      const data = await res.json();
      if (res.ok) await fetchCart();
    } catch (e) {
      console.error(e);
    }
  };

  const placeOrder = async (address, paymentMethod, total) => {
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/orders`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ paymentMethod, shipping: address }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to place order.");
        return;
      }

      const order = data.order;
      if (paymentMethod === "cod") {
        setLastOrder(order);
        setCart([]);
        setView("confirmation");
        persistLastOrder(order);
        await fetchMyOrders(token);
        showToast("Order placed successfully!");
        return;
      }

      if (paymentMethod === "online") {
        try {
          const rpRes = await fetch(`${API_BASE}/payments/razorpay/create-order`, {
            method: "POST",
            headers: {
              "Content-Type": "application/json",
              Authorization: `Bearer ${token}`,
            },
            body: JSON.stringify({ orderId: order.id }),
          });
          const rpData = await rpRes.json();
          if (rpRes.ok && rpData.razorpayOrderId && window.Razorpay) {
            const options = {
              key: rpData.keyId,
              amount: rpData.amount,
              currency: rpData.currency,
              name: "Uma's Fashion & Boutique",
              description: `Order #${order.orderNumber}`,
              order_id: rpData.razorpayOrderId,
              handler: async function (response) {
                const paymentRef = response.razorpay_payment_id || "";
                try {
                  await fetch(`${API_BASE}/payments/razorpay/verify-payment`, {
                    method: "POST",
                    headers: {
                      "Content-Type": "application/json",
                      Authorization: `Bearer ${token}`,
                    },
                    body: JSON.stringify({
                      orderId: order.id,
                      razorpay_order_id: response.razorpay_order_id || rpData.razorpayOrderId,
                      razorpay_payment_id: paymentRef,
                      razorpay_signature: response.razorpay_signature || "",
                    }),
                  });
                } catch (e) {
                  console.error("Payment verification API call error:", e);
                }
                const paidOrder = { ...order, paymentReference: paymentRef, paymentStatus: "paid", status: "Processing" };
                setLastOrder(paidOrder);
                clearStoredOrderState();
                setCart([]);
                setView("confirmation");
                await fetchMyOrders(token);
                showToast("Payment successful! Your order has been placed.");
              },
              prefill: {
                name: address.name,
                phone: address.phone,
              },
              theme: {
                color: "#f59e0b",
              },
              modal: {
                ondismiss: function () {
                  showToast("Payment was not completed. Your products remain saved in your cart.");
                },
              },
            };
            const rzp = new window.Razorpay(options);
            rzp.open();
            return;
          }
        } catch (e) {
          console.error("Razorpay trigger error:", e);
        }
      }

      setLastOrder(order);
      clearStoredOrderState();
      setCart([]);
      setView("confirmation");
      await fetchMyOrders(token);
      showToast("Order placed successfully!");
    } catch (e) {
      alert("Error placing order. Your cart items are preserved.");
    }
  };

  const confirmUpiPayment = async ({ orderId, paymentReference, paymentProofUrl, paymentProofFile }) => {
    const token = localStorage.getItem("umas:token");
    let proofUrl = paymentProofUrl;

    if (paymentProofFile) {
      proofUrl = await uploadProofImage(paymentProofFile);
      if (!proofUrl) {
        return null;
      }
    }

    try {
      const res = await fetch(`${API_BASE}/payments/upi/confirm`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ orderId, paymentReference, paymentProofUrl: proofUrl, paymentChannel: "UPI" }),
      });
      const data = await res.json();
      if (!res.ok) {
        alert(data.error || "Failed to confirm payment.");
        return null;
      }
      if (data.order) {
        setUpiOrder(data.order);
        persistUpiOrder(data.order);
        setLastOrder(data.order);
        clearStoredOrderState();
        setCart([]); // Payment completed and verified -> remove ordered products from cart!
        await fetchCart(token); // refresh server cart
        await fetchMyOrders(token);
        setView("confirmation");
        showToast("Bank RRN no / Payment ID submitted! Order placed under admin verification.");
        return data.order;
      }
      return null;
    } catch (e) {
      alert("Error confirming payment.");
      return null;
    }
  };

  const saveProduct = async (product) => {
    const token = localStorage.getItem("umas:token");
    const isEdit = !!product.id;
    const url = isEdit ? `${API_BASE}/products/${product.id}` : `${API_BASE}/products`;
    const method = isEdit ? "PUT" : "POST";

    try {
      const res = await fetch(url, {
        method,
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(product),
      });

      if (res.ok) {
        await fetchProducts();
        await fetchAdminData();
        showToast(isEdit ? "Product updated" : "Product added");
      } else {
        const err = await res.json();
        alert(err.error || "Failed to save product.");
      }
    } catch (e) {
      alert("Error saving product.");
    }
  };

  const deleteProduct = async (id) => {
    if (!window.confirm("Are you sure you want to delete this product?")) return;
    const token = localStorage.getItem("umas:token");
    try {
      const res = await fetch(`${API_BASE}/products/${id}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${token}` },
      });
      if (res.ok) {
        await fetchProducts();
        await fetchAdminData();
        showToast("Product deleted.");
      }
    } catch (e) {
      alert("Error deleting product.");
    }
  };

  const openProduct = (product) => {
    if (!currentUser) {
      setPendingAction(() => () => {
        setActiveProduct(product);
        applyView("product");
      });
      setAuthOpen(true);
      showToast("Please login to view product details.");
      return;
    }
    setActiveProduct(product);
    applyView("product");
  };

  const openQuickView = (product) => {
    if (!currentUser) {
      setPendingAction(() => () => setQuickViewProduct(product));
      setAuthOpen(true);
      showToast("Please login to quick-view items.");
      return;
    }
    setQuickViewProduct(product);
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = cart.reduce((sum, item) => sum + item.price * item.quantity, 0);

  if (!loaded) {
    return (
      <div className="min-h-screen bg-[#FFFBF7] flex flex-col items-center justify-center gap-3 text-[#6D1D3A] font-serif text-xl">
        <div className="w-14 h-14 rounded-full overflow-hidden border-2 border-[#C9A24D] shadow-md animate-pulse bg-[#FDF2F4]">
          <img src="/logo.png" alt="Uma's Logo" className="w-full h-full object-contain" />
        </div>
        <span>Loading Uma's Fashion &amp; Boutique…</span>
      </div>
    );
  }

  const activeThemeObj = SEASONAL_THEMES[seasonalTheme] || SEASONAL_THEMES.boutique;

  return (
    <div
      data-theme={seasonalTheme}
      style={{
        ...(activeThemeObj.vars || {}),
        backgroundColor: "var(--theme-page-bg, #FFFBF7)",
        color: "var(--theme-text, #23181C)",
      }}
      className="min-h-screen font-sans flex flex-col justify-between overflow-x-hidden transition-colors duration-300"
    >
      <div>
        {view !== "admin" && (
          <Nav
            view={view}
            setView={setView}
            cartCount={cartCount}
            wishlistCount={wishlistIds.length}
            currentUser={currentUser}
            onOpenAuth={() => setAuthOpen(true)}
            onLogout={handleLogout}
            newLaunchesCount={Math.min(products.length, 5)}
            onOpenNewLaunches={() => {
              if (!currentUser) {
                setPendingAction(() => () => setShowNewLaunchesModal(true));
                setAuthOpen(true);
                showToast("Please login to view new launches.");
                return;
              }
              setShowNewLaunchesModal(true);
            }}
            seasonalTheme={seasonalTheme}
            promoSettings={promoSettings}
            search={search}
            setSearch={setSearch}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            onSubmitSearch={() => setView("search")}
          />
        )}

        {view === "home" && (
          <HomeView
            products={products}
            promoSettings={promoSettings}
            setView={setView}
            setCategoryFilter={setCategoryFilter}
            openProduct={openProduct}
            onQuickView={openQuickView}
            onAddToCart={addToCart}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
            seasonalTheme={seasonalTheme}
            categories={categories}
            showToast={showToast}
          />
        )}
        {view === "shop" && (
          <ShopView
            products={products}
            categoryFilter={categoryFilter}
            setCategoryFilter={setCategoryFilter}
            search={search}
            setSearch={setSearch}
            openProduct={openProduct}
            onQuickView={(p) => setQuickViewProduct(p)}
            onAddToCart={addToCart}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
            categories={categories}
          />
        )}
        {view === "search" && (
          <SearchResultsView
            products={products}
            search={search}
            setSearch={setSearch}
            openProduct={openProduct}
            onQuickView={(p) => setQuickViewProduct(p)}
            onAddToCart={addToCart}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
            setView={setView}
            setCategoryFilter={setCategoryFilter}
          />
        )}
        {view === "wishlist" && (
          <WishlistView
            products={products}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
            onAddToCart={addToCart}
            openProduct={openProduct}
            onQuickView={(p) => setQuickViewProduct(p)}
            setView={setView}
            setCategoryFilter={setCategoryFilter}
          />
        )}
        {view === "product" && activeProduct && (
          <ProductDetailView
            key={activeProduct.id || activeProduct._id}
            product={activeProduct}
            allProducts={products}
            addToCart={addToCart}
            setView={setView}
            openProduct={openProduct}
            onQuickView={(p) => setQuickViewProduct(p)}
            currentUser={currentUser}
            isWishlisted={wishlistIds.includes(String(activeProduct.id || activeProduct._id))}
            wishlistIds={wishlistIds}
            onToggleWishlist={toggleWishlist}
            onZoomImage={(img) => setFullZoomImage(img)}
            showToast={showToast}
          />
        )}
        {view === "cart" && <CartView cart={cart} updateQty={updateQty} removeItem={removeItem} setView={setView} subtotal={subtotal} />}
        {view === "checkout" && <CheckoutView cart={cart} subtotal={subtotal} currentUser={currentUser} onOpenAuth={() => setAuthOpen(true)} placeOrder={placeOrder} setView={setView} />}
        {view === "confirmation" && <ConfirmationView order={lastOrder} setView={handleSetView} orders={orders} />}
        {view === "account" && <CustomerProfileView currentUser={currentUser} orders={orders} setView={handleSetView} onProfileUpdated={(u) => setCurrentUser(u)} onRefreshProfile={() => fetchMe(localStorage.getItem("umas:token"))} showToast={showToast} onOpenAuth={() => setAuthOpen(true)} />}
        {view === "tracking" && <OrderTrackingPage orders={orders} setView={handleSetView} currentUser={currentUser} onOpenAuth={() => setAuthOpen(true)} />}
        {view === "about" && <AboutView setView={setView} setCategoryFilter={setCategoryFilter} />}
        {view === "contact" && <ContactView showToast={showToast} />}

        {/* Quick View Product Modal */}
        {quickViewProduct && (
          <QuickViewModal
            product={quickViewProduct}
            onClose={() => setQuickViewProduct(null)}
            onAddToCart={addToCart}
            onOpenFullDetails={openProduct}
            isWishlisted={wishlistIds.includes(String(quickViewProduct.id || quickViewProduct._id))}
            onToggleWishlist={toggleWishlist}
          />
        )}

        {/* New Product Launch Notification Modal */}
        {showNewLaunchesModal && (
          <NewLaunchesModal
            products={products}
            onClose={() => setShowNewLaunchesModal(false)}
            onSelectProduct={(p) => { setActiveProduct(p); setView("product"); }}
          />
        )}

        {/* Global Image Full Zoom Lightbox Modal */}
        {fullZoomImage && (
          <div
            className="fixed inset-0 z-[100] bg-stone-950/90 backdrop-blur-md flex items-center justify-center p-4 cursor-zoom-out animate-in fade-in duration-200"
            onClick={() => setFullZoomImage(null)}
          >
            <div className="relative max-w-4xl max-h-[90vh] overflow-hidden rounded-2xl border border-[#C9A24D]/50 shadow-2xl bg-black">
              <button
                onClick={() => setFullZoomImage(null)}
                className="absolute top-4 right-4 bg-stone-900/80 text-white p-2 rounded-full hover:bg-stone-800 transition-colors z-10"
              >
                ✕
              </button>
              <img
                src={getImageUrl(fullZoomImage)}
                alt="Full View"
                className="w-full h-full object-contain max-h-[85vh] select-none"
              />
            </div>
          </div>
        )}

        {view === "admin" && (
          currentUser?.isAdmin ? (
            <Suspense fallback={<div className="min-h-[60vh] flex items-center justify-center text-[#6D1D3A] font-serif text-lg">Loading Admin Control Center...</div>}>
              <AdminDashboard
                promoSettings={promoSettings}
                onPromoUpdated={fetchPromoSettings}
                products={products}
                orders={adminOrders}
                stats={adminStats}
                saveProduct={saveProduct}
                deleteProduct={deleteProduct}
                setView={setView}
                analyticsFilter={adminStatsFilter}
                setAnalyticsFilter={setAdminStatsFilter}
                showToast={showToast}
                activeTheme={seasonalTheme}
                onThemeUpdated={(t) => setSeasonalTheme(t)}
                categories={categories}
                onAddCategory={handleAddCategory}
                onDeleteCategory={handleDeleteCategory}
                ProductFormModal={ProductFormModal}
                WriteReviewModal={WriteReviewModal}
                AdminPurchaseBillModal={AdminPurchaseBillModal}
                downloadSingleInvoice={downloadSingleInvoice}
              />
            </Suspense>
          ) : (
            <div className="min-h-[70vh] flex items-center justify-center flex-col gap-4 bg-[#FFFBF7]">
              <p className="text-[#6B5860]">Admin access only.</p>
              <button onClick={() => setAuthOpen(true)} className="bg-[#6D1D3A] text-white px-6 py-2.5 rounded-full text-sm font-bold">Login as Admin</button>
            </div>
          )
        )}
      </div>

      {view !== "admin" && view !== "cart" && view !== "checkout" && <WhatsAppSupportWidget products={products} categories={categories} openProduct={openProduct} setView={setView} setCategoryFilter={setCategoryFilter} />}
      {view !== "admin" && <Footer setView={setView} setCategoryFilter={setCategoryFilter} showToast={showToast} seasonalTheme={seasonalTheme} />}
      {view !== "admin" && <MobileBottomNav view={view} setView={setView} cartCount={cartCount} wishlistCount={wishlistIds.length} setCategoryFilter={setCategoryFilter} seasonalTheme={seasonalTheme} />}
      {authOpen && <AuthModal onClose={() => { setAuthOpen(false); setAuthError(""); }} onLogin={handleLogin} onSignup={handleSignup} error={authError} />}
      {resetToken && (
        <ResetPasswordTokenModal
          token={resetToken}
          showToast={showToast}
          onClose={() => {
            setResetToken(null);
            window.history.replaceState({}, "", window.location.pathname);
          }}
        />
      )}
      <Toast message={toast} />
    </div>
  );
}
