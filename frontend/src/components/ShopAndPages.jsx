import React, { useMemo, useState } from "react";
import {
  Search, X, SlidersHorizontal, Heart, ShoppingBag, ArrowRight, Truck, Check,
  Sparkles, MapPin, Phone, Mail, Clock, Send, AlertCircle, ShieldCheck, Crown
} from "lucide-react";
import { ProductCard } from "./ProductComponents";
import { API_BASE, DEFAULT_CATEGORIES, discountPct, formatDateTime, inr, WHATSAPP_NUMBER } from "../utils/boutique";

/* ---------------------------------- Shop View ---------------------------------- */

export function ShopView({
  products = [],
  categoryFilter,
  setCategoryFilter,
  search = "",
  setSearch,
  openProduct,
  onQuickView,
  onAddToCart,
  wishlistIds = [],
  onToggleWishlist,
  categories = DEFAULT_CATEGORIES,
}) {
  const [sort, setSort] = useState("featured");
  const [priceRange, setPriceRange] = useState("all");
  const [tagFilter, setTagFilter] = useState("all");
  const [inStockOnly, setInStockOnly] = useState(false);

  const filtered = useMemo(() => {
    let list = (products || []).filter((p) => (categoryFilter ? p.category === categoryFilter : true));

    if (search && search.trim()) {
      const q = search.toLowerCase().trim();
      list = list.filter(
        (p) =>
          (p.name || "").toLowerCase().includes(q) ||
          (p.category || "").toLowerCase().includes(q) ||
          (p.description || "").toLowerCase().includes(q) ||
          (p.fabric || "").toLowerCase().includes(q) ||
          (p.color || "").toLowerCase().includes(q)
      );
    }

    if (priceRange === "under-2000") list = list.filter((p) => Number(p.price) < 2000);
    if (priceRange === "2000-5000") list = list.filter((p) => Number(p.price) >= 2000 && Number(p.price) <= 5000);
    if (priceRange === "5000-15000") list = list.filter((p) => Number(p.price) > 5000 && Number(p.price) <= 15000);
    if (priceRange === "15000-plus") list = list.filter((p) => Number(p.price) > 15000);

    if (tagFilter !== "all") {
      list = list.filter((p) => (p.tag || "").toLowerCase() === tagFilter.toLowerCase());
    }

    if (inStockOnly) {
      list = list.filter((p) => p.status !== "Out of Stock" && p.status !== "Unavailable" && Number(p.stock) > 0);
    }

    if (sort === "low") list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "high") list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    if (sort === "bestseller") list = [...list].sort((a, b) => (b.tag === "Bestseller") - (a.tag === "Bestseller"));
    if (sort === "discount") list = [...list].sort((a, b) => discountPct(b.price, b.mrp) - discountPct(a.price, a.mrp));
    if (sort === "rating") list = [...list].sort((a, b) => Number(b.avgRating || 0) - Number(a.avgRating || 0));

    return list;
  }, [products, categoryFilter, search, sort, priceRange, tagFilter, inStockOnly]);

  const catList = categories && categories.length > 0 ? categories : DEFAULT_CATEGORIES;

  return (
    <div className="bg-[#FFFBF7] min-h-[75vh] py-8 sm:py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header Bar */}
        <div className="bg-white border border-[#EAD7DD] rounded-3xl p-5 sm:p-6 shadow-xs">
          <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.24em] font-bold text-[#8A5A6B]">
                Uma's Pure Women's Boutique
              </span>
              <h1 className="font-serif text-2xl sm:text-4xl text-[#4F1229] font-bold mt-0.5">
                {categoryFilter || "All Boutique Collections"}
              </h1>
              <p className="text-xs text-[#6B5860] mt-1">
                Showing <strong>{filtered.length}</strong> curated {filtered.length === 1 ? "design" : "designs"}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 flex-1 max-w-2xl">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A5A6B] pointer-events-none" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch && setSearch(e.target.value)}
                  placeholder="Filter by name, silk, chikankari, kurti..."
                  className="w-full bg-[#FDF2F4]/60 border border-[#E5CCD5] text-[#23181C] placeholder-[#8C7880] text-xs sm:text-sm rounded-full pl-10 pr-9 py-2.5 focus:outline-none focus:border-[#6D1D3A]"
                />
                {search && (
                  <button
                    onClick={() => setSearch && setSearch("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A5A6B] hover:text-[#6D1D3A] p-0.5"
                    title="Clear search"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>

              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="border border-[#E5CCD5] rounded-full px-4 py-2.5 text-xs sm:text-sm text-[#23181C] bg-white focus:outline-none focus:border-[#6D1D3A] font-medium shrink-0"
              >
                <option value="featured">Sort: Featured</option>
                <option value="bestseller">Bestsellers First</option>
                <option value="rating">Top Rated</option>
                <option value="discount">Highest Discount</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
              </select>
            </div>
          </div>

          {/* Category Chips */}
          <div className="flex gap-2 flex-wrap mt-5 pt-4 border-t border-[#F4E8EC]">
            <button
              onClick={() => setCategoryFilter(null)}
              className={`px-4 py-1.5 rounded-full text-xs tracking-wider uppercase font-bold border transition-all ${
                !categoryFilter
                  ? "bg-[#6D1D3A] text-white border-[#6D1D3A] shadow-xs"
                  : "bg-white border-[#E5D5DA] text-[#5C4B51] hover:border-[#6D1D3A] hover:text-[#6D1D3A]"
              }`}
            >
              All
            </button>
            {catList.map((c) => (
              <button
                key={c}
                onClick={() => setCategoryFilter(c)}
                className={`px-4 py-1.5 rounded-full text-xs tracking-wider uppercase font-bold border transition-all ${
                  categoryFilter === c
                    ? "bg-[#6D1D3A] text-white border-[#6D1D3A] shadow-xs"
                    : "bg-white border-[#E5D5DA] text-[#5C4B51] hover:border-[#6D1D3A] hover:text-[#6D1D3A]"
                }`}
              >
                {c}
              </button>
            ))}
          </div>

          {/* Secondary Filter Bar: Price, Tag & Stock */}
          <div className="flex flex-wrap items-center gap-3 mt-4 pt-3 border-t border-[#F4E8EC] text-xs">
            <span className="inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider text-[#8A5A6B]">
              <SlidersHorizontal size={13} /> Filters:
            </span>
            <select
              value={priceRange}
              onChange={(e) => setPriceRange(e.target.value)}
              className="border border-[#E5D5DA] rounded-full px-3.5 py-1.5 text-xs bg-[#FFFBF7] text-[#23181C] focus:outline-none focus:border-[#6D1D3A]"
            >
              <option value="all">All Prices</option>
              <option value="under-2000">Under ₹2,000</option>
              <option value="2000-5000">₹2,000 – ₹5,000</option>
              <option value="5000-15000">₹5,000 – ₹15,000</option>
              <option value="15000-plus">₹15,000+</option>
            </select>

            <select
              value={tagFilter}
              onChange={(e) => setTagFilter(e.target.value)}
              className="border border-[#E5D5DA] rounded-full px-3.5 py-1.5 text-xs bg-[#FFFBF7] text-[#23181C] focus:outline-none focus:border-[#6D1D3A]"
            >
              <option value="all">All Collections</option>
              <option value="Bestseller">Bestsellers</option>
              <option value="New">New Arrivals</option>
              <option value="Sale">Special Offers</option>
            </select>

            <label className="inline-flex items-center gap-2 cursor-pointer text-[#5C4B51] font-medium px-3 py-1.5 rounded-full border border-[#E5D5DA] bg-[#FFFBF7]">
              <input
                type="checkbox"
                checked={inStockOnly}
                onChange={(e) => setInStockOnly(e.target.checked)}
                className="accent-[#6D1D3A]"
              />
              In Stock Only
            </label>

            {(categoryFilter || search || priceRange !== "all" || tagFilter !== "all" || inStockOnly) && (
              <button
                onClick={() => {
                  setCategoryFilter(null);
                  setSearch?.("");
                  setPriceRange("all");
                  setTagFilter("all");
                  setInStockOnly(false);
                }}
                className="text-xs font-bold text-[#6D1D3A] hover:underline ml-auto"
              >
                Reset All Filters
              </button>
            )}
          </div>
        </div>

        {/* Product Grid */}
        {filtered.length === 0 ? (
          <div className="bg-white border border-[#EAD7DD] rounded-3xl py-20 px-6 text-center text-[#6B5860]">
            <AlertCircle className="mx-auto mb-3 text-[#6D1D3A]" size={32} />
            <div className="font-serif text-xl text-[#4F1229] font-bold">No matching pieces found</div>
            <p className="text-xs sm:text-sm mt-1">Try adjusting your price range, category filter, or search term.</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {filtered.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onOpen={openProduct}
                onQuickView={onQuickView}
                onAddToCart={onAddToCart}
                isWishlisted={wishlistIds.includes(String(p.id || p._id))}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ Search Results Page ------------------------------ */

export function SearchResultsView({
  products = [],
  search = "",
  setSearch,
  openProduct,
  onQuickView,
  onAddToCart,
  wishlistIds = [],
  onToggleWishlist,
  setView,
  setCategoryFilter,
}) {
  const [sort, setSort] = useState("relevance");

  const results = useMemo(() => {
    const q = (search || "").trim().toLowerCase();
    let list = !q
      ? [...products]
      : products.filter(
          (p) =>
            (p.name || "").toLowerCase().includes(q) ||
            (p.category || "").toLowerCase().includes(q) ||
            (p.description || "").toLowerCase().includes(q) ||
            (p.fabric || "").toLowerCase().includes(q) ||
            (p.color || "").toLowerCase().includes(q) ||
            (p.occasion || "").toLowerCase().includes(q)
        );

    if (sort === "low") list = [...list].sort((a, b) => Number(a.price) - Number(b.price));
    if (sort === "high") list = [...list].sort((a, b) => Number(b.price) - Number(a.price));
    if (sort === "rating") list = [...list].sort((a, b) => Number(b.avgRating || 0) - Number(a.avgRating || 0));
    return list;
  }, [products, search, sort]);

  const popularQueries = ["Kanjivaram", "Kurti", "Chikankari", "Western", "Lehenga", "Silk", "Choker"];

  return (
    <div className="bg-[#FFFBF7] min-h-[75vh] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-6">
        <div className="bg-white border border-[#EAD7DD] rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <span className="text-[10px] uppercase tracking-[0.24em] font-bold text-[#8A5A6B]">Boutique Search</span>
              <h1 className="font-serif text-2xl sm:text-3xl text-[#4F1229] font-bold mt-0.5">
                {search ? `Search Results for "${search}"` : "Search Our Collection"}
              </h1>
              <p className="text-xs text-[#6B5860] mt-1">
                Found <strong>{results.length}</strong> {results.length === 1 ? "item" : "items"}
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3 flex-1 max-w-xl">
              <div className="relative flex-1">
                <Search size={16} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[#8A5A6B]" />
                <input
                  type="text"
                  value={search}
                  onChange={(e) => setSearch?.(e.target.value)}
                  placeholder="Search sarees, kurtis, western dresses..."
                  className="w-full bg-[#FDF2F4] border border-[#E5CCD5] rounded-full pl-10 pr-9 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                />
                {search && (
                  <button
                    onClick={() => setSearch?.("")}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-[#8A5A6B]"
                  >
                    <X size={14} />
                  </button>
                )}
              </div>
              <select
                value={sort}
                onChange={(e) => setSort(e.target.value)}
                className="border border-[#E5D5DA] rounded-full px-4 py-2.5 text-xs bg-white text-[#23181C]"
              >
                <option value="relevance">Sort: Relevance</option>
                <option value="low">Price: Low to High</option>
                <option value="high">Price: High to Low</option>
                <option value="rating">Customer Rating</option>
              </select>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2 pt-2 border-t border-[#F4E8EC]">
            <span className="text-[11px] font-bold uppercase tracking-wider text-[#8A5A6B]">Trending Searches:</span>
            {popularQueries.map((term) => (
              <button
                key={term}
                onClick={() => setSearch?.(term)}
                className="px-3 py-1 rounded-full bg-[#FDF2F4] hover:bg-[#6D1D3A] text-[#6D1D3A] hover:text-white border border-[#E8CAD4] text-xs font-medium transition-colors"
              >
                {term}
              </button>
            ))}
          </div>
        </div>

        {results.length === 0 ? (
          <div className="bg-white border border-[#EAD7DD] rounded-3xl p-12 text-center space-y-4">
            <Search size={36} className="mx-auto text-[#8A5A6B]" />
            <h2 className="font-serif text-2xl text-[#4F1229] font-bold">No items matched "{search}"</h2>
            <p className="text-sm text-[#6B5860] max-w-md mx-auto">
              Try searching for Kurtis, Kanjivaram, Banarasi, Lehenga, or browse all boutique collections.
            </p>
            <button
              onClick={() => {
                setSearch?.("");
                setCategoryFilter?.(null);
                setView("shop");
              }}
              className="bg-[#6D1D3A] hover:bg-[#55142C] text-white font-bold text-xs uppercase tracking-wider px-7 py-3 rounded-full"
            >
              Browse All Products
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {results.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onOpen={openProduct}
                onQuickView={onQuickView}
                onAddToCart={onAddToCart}
                isWishlisted={wishlistIds.includes(String(p.id || p._id))}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* --------------------------------- Wishlist Page --------------------------------- */

export function WishlistView({
  products = [],
  wishlistIds = [],
  onToggleWishlist,
  onAddToCart,
  openProduct,
  onQuickView,
  setView,
  setCategoryFilter,
}) {
  const wishlistedProducts = useMemo(() => {
    const idSet = new Set(wishlistIds.map((id) => String(id)));
    return (products || []).filter((p) => idSet.has(String(p.id || p._id)));
  }, [products, wishlistIds]);

  return (
    <div className="bg-[#FFFBF7] min-h-[75vh] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-7xl mx-auto space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-white border border-[#EAD7DD] rounded-3xl p-6 shadow-xs">
          <div>
            <span className="text-[10px] uppercase tracking-[0.24em] font-bold text-[#8A5A6B] flex items-center gap-1.5">
              <Heart size={13} className="fill-[#6D1D3A] text-[#6D1D3A]" /> Saved Favorites
            </span>
            <h1 className="font-serif text-3xl text-[#4F1229] font-bold mt-1">
              My Boutique Wishlist ({wishlistedProducts.length})
            </h1>
          </div>
          <button
            onClick={() => {
              setCategoryFilter?.(null);
              setView("shop");
            }}
            className="bg-[#6D1D3A] hover:bg-[#55142C] text-white font-bold text-xs uppercase tracking-wider px-6 py-3 rounded-full shadow-sm self-start sm:self-auto"
          >
            Continue Shopping
          </button>
        </div>

        {wishlistedProducts.length === 0 ? (
          <div className="bg-white border border-[#EAD7DD] rounded-3xl py-20 px-6 text-center space-y-4">
            <div className="w-16 h-16 rounded-full bg-[#FDF2F4] text-[#6D1D3A] flex items-center justify-center mx-auto border border-[#E8CAD4]">
              <Heart size={28} />
            </div>
            <h2 className="font-serif text-2xl text-[#4F1229] font-bold">Your Wishlist Is Empty</h2>
            <p className="text-sm text-[#6B5860] max-w-md mx-auto">
              Tap the heart icon on any Kurti, Kanjivaram Saree, or Western Dress to save your favorites here.
            </p>
            <button
              onClick={() => {
                setCategoryFilter?.(null);
                setView("shop");
              }}
              className="bg-[#6D1D3A] hover:bg-[#55142C] text-white font-bold text-xs uppercase tracking-wider px-7 py-3.5 rounded-full inline-flex items-center gap-2"
            >
              Explore Collections <ArrowRight size={15} />
            </button>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5 sm:gap-6">
            {wishlistedProducts.map((p) => (
              <ProductCard
                key={p.id}
                product={p}
                onOpen={openProduct}
                onQuickView={onQuickView}
                onAddToCart={onAddToCart}
                isWishlisted={true}
                onToggleWishlist={onToggleWishlist}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

/* ------------------------------ Order Tracking Page ------------------------------ */

export function OrderTrackingPage({ orders = [], setView, currentUser, onOpenAuth }) {
  const [orderInput, setOrderInput] = useState("");
  const [trackingResult, setTrackingResult] = useState(null);
  const [trackedOrder, setTrackedOrder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const lookupOrder = async (identifier) => {
    const cleanId = String(identifier || orderInput).trim();
    if (!cleanId) return;
    setLoading(true);
    setError("");
    try {
      const token = localStorage.getItem("umas:token");
      const res = await fetch(`${API_BASE}/orders/${encodeURIComponent(cleanId)}/tracking`, {
        headers: token ? { Authorization: `Bearer ${token}` } : {},
      });
      const data = await res.json();
      if (res.ok && data.tracking) {
        setTrackingResult(data.tracking);
        setTrackedOrder(data.order || null);
      } else {
        setTrackingResult(null);
        setTrackedOrder(null);
        setError(data.error || "Order not found. Please check your Order Number.");
      }
    } catch {
      setError("Network error while tracking order.");
    } finally {
      setLoading(false);
    }
  };

  const steps = ["Order Placed", "Payment Confirmed", "Processing", "Packed", "Shipped", "Out for Delivery", "Delivered"];
  const currentStepIdx = trackingResult
    ? Math.max(0, steps.indexOf(trackingResult.current_status))
    : 0;

  return (
    <div className="bg-[#FFFBF7] min-h-[75vh] py-10 px-4 sm:px-6 lg:px-8">
      <div className="max-w-4xl mx-auto space-y-8">
        <div className="bg-white border border-[#EAD7DD] rounded-3xl p-6 sm:p-8 shadow-xs space-y-4">
          <div className="text-center space-y-2">
            <span className="text-[10px] uppercase tracking-[0.24em] font-bold text-[#8A5A6B]">Live Courier Updates</span>
            <h1 className="font-serif text-3xl sm:text-4xl text-[#4F1229] font-bold">Track Your Order</h1>
            <p className="text-xs sm:text-sm text-[#6B5860]">
              Enter your Order Number (e.g. UMA-1001) or select one of your recent orders below.
            </p>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              lookupOrder();
            }}
            className="flex flex-col sm:flex-row gap-3 max-w-xl mx-auto pt-2"
          >
            <input
              type="text"
              value={orderInput}
              onChange={(e) => setOrderInput(e.target.value)}
              placeholder="Enter Order Number or ID..."
              className="flex-1 bg-[#FDF2F4] border border-[#E5CCD5] rounded-full px-5 py-3 text-sm focus:outline-none focus:border-[#6D1D3A]"
            />
            <button
              type="submit"
              disabled={loading}
              className="bg-[#6D1D3A] hover:bg-[#55142C] text-white font-bold text-xs uppercase tracking-wider px-7 py-3 rounded-full flex items-center justify-center gap-2 transition-colors"
            >
              <Truck size={15} /> {loading ? "Tracking..." : "Track Order"}
            </button>
          </form>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-800 text-xs font-semibold rounded-2xl p-3.5 text-center max-w-xl mx-auto">
              {error}
            </div>
          )}
        </div>

        {/* Tracking Result Timeline */}
        {trackingResult && (
          <div className="bg-white border border-[#EAD7DD] rounded-3xl p-6 sm:p-8 shadow-sm space-y-6">
            <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[#F4E8EC] pb-4">
              <div>
                <div className="text-xs uppercase tracking-wider text-[#8A5A6B] font-bold">Order Reference</div>
                <h2 className="font-serif text-2xl text-[#4F1229] font-bold">
                  #{trackedOrder?.orderNumber || trackingResult.order_number}
                </h2>
              </div>
              <div className="text-right">
                <span className="inline-block bg-[#FDF2F4] text-[#6D1D3A] border border-[#E8CAD4] text-xs font-bold uppercase px-4 py-1.5 rounded-full">
                  {trackingResult.current_status}
                </span>
                {trackedOrder && (
                  <div className="text-xs text-[#6B5860] mt-1 font-semibold">Total: {inr(trackedOrder.total)}</div>
                )}
              </div>
            </div>

            <div className="grid sm:grid-cols-2 md:grid-cols-4 gap-3">
              {steps.map((step, idx) => {
                const isDone = idx <= currentStepIdx;
                const isCurrent = idx === currentStepIdx;
                return (
                  <div
                    key={step}
                    className={`rounded-2xl p-3.5 border text-xs flex items-center gap-2.5 ${
                      isCurrent
                        ? "bg-[#6D1D3A] text-white border-[#6D1D3A] shadow-md"
                        : isDone
                          ? "bg-emerald-50 text-emerald-900 border-emerald-200"
                          : "bg-[#FFFBF7] text-[#9E8B92] border-[#EAD7DD]"
                    }`}
                  >
                    <div
                      className={`w-6 h-6 rounded-full flex items-center justify-center text-[10px] font-bold shrink-0 ${
                        isCurrent ? "bg-[#C9A24D] text-[#23181C]" : isDone ? "bg-emerald-600 text-white" : "bg-[#EAD7DD] text-[#6B5860]"
                      }`}
                    >
                      {isDone ? <Check size={12} /> : idx + 1}
                    </div>
                    <span className="font-bold">{step}</span>
                  </div>
                );
              })}
            </div>

            {trackingResult.timeline && trackingResult.timeline.length > 0 && (
              <div className="space-y-3 pt-2">
                <div className="text-xs uppercase tracking-wider font-bold text-[#8A5A6B]">Shipment Activity Log</div>
                {trackingResult.timeline.map((ev, i) => (
                  <div key={i} className="bg-[#FFFBF7] border border-[#EAD7DD] rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs">
                    <div>
                      <div className="font-bold text-[#4F1229]">{ev.status}</div>
                      {ev.description && <div className="text-[#5C4B51] mt-0.5">{ev.description}</div>}
                    </div>
                    <div className="text-[#8A5A6B] font-medium shrink-0">{formatDateTime(ev.timestamp)}</div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* User's Recent Orders for Quick Track */}
        <div className="bg-white border border-[#EAD7DD] rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-serif text-xl text-[#4F1229] font-bold">Your Recent Orders</h3>
            {currentUser ? (
              <button onClick={() => setView("account")} className="text-xs font-bold text-[#6D1D3A] hover:underline">
                Full Order History →
              </button>
            ) : (
              <button onClick={onOpenAuth} className="text-xs font-bold text-[#6D1D3A] hover:underline">
                Login to View Your Orders →
              </button>
            )}
          </div>

          {!currentUser ? (
            <p className="text-xs text-[#6B5860]">Sign in to see your saved boutique orders with one-click tracking.</p>
          ) : orders.length === 0 ? (
            <p className="text-xs text-[#6B5860]">No orders placed yet.</p>
          ) : (
            <div className="grid sm:grid-cols-2 gap-3">
              {orders.slice(0, 6).map((ord) => (
                <div key={ord.id} className="border border-[#EAD7DD] bg-[#FFFBF7] rounded-2xl p-4 flex items-center justify-between gap-3">
                  <div>
                    <div className="font-bold text-sm text-[#4F1229]">#{ord.orderNumber}</div>
                    <div className="text-xs text-[#6B5860]">{ord.status} • {inr(ord.total)}</div>
                  </div>
                  <button
                    onClick={() => {
                      setOrderInput(ord.orderNumber);
                      lookupOrder(ord.orderNumber);
                    }}
                    className="bg-[#6D1D3A] hover:bg-[#55142C] text-white text-[11px] font-bold uppercase px-4 py-2 rounded-full"
                  >
                    Track
                  </button>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ---------------------------------- About Page ---------------------------------- */

export function AboutView({ setView, setCategoryFilter }) {
  return (
    <div className="boutique-floral-bg min-h-[75vh] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto space-y-12">
        <div className="bg-white border border-[#EAD7DD] rounded-3xl overflow-hidden shadow-lg grid lg:grid-cols-12 items-center">
          <div className="lg:col-span-6 p-8 sm:p-12 space-y-5">
            <span className="inline-flex items-center gap-1.5 bg-[#FDF2F4] text-[#6D1D3A] border border-[#E8CAD4] text-[10px] font-bold uppercase tracking-[0.22em] px-3.5 py-1 rounded-full">
              <Crown size={13} className="text-[#C9A24D]" /> Our Boutique Heritage
            </span>
            <h1 className="font-serif text-3xl sm:text-5xl text-[#4F1229] font-bold leading-tight">
              Crafting Timeless Women's Elegance
            </h1>
            <p className="text-sm sm:text-base text-[#5C4B51] leading-relaxed">
              Founded with a passion for authentic Indian textiles and contemporary silhouettes, <strong>Uma's Fashion &amp; Boutique</strong> is a dedicated pure women's fashion destination based in Theni, Tamil Nadu.
            </p>
            <p className="text-sm text-[#5C4B51] leading-relaxed">
              Every piece in our collection—from heirloom Kanjivaram silk sarees and hand-embroidered Lucknowi chikankari kurtis to refined modern western dresses—is curated for comfort, drape, and enduring grace.
            </p>
            <div className="pt-2 flex flex-wrap gap-3">
              <button
                onClick={() => {
                  setCategoryFilter?.(null);
                  setView("shop");
                }}
                className="bg-[#6D1D3A] hover:bg-[#55142C] text-white font-bold text-xs uppercase tracking-wider px-7 py-3.5 rounded-full shadow-md"
              >
                Explore Our Collection
              </button>
              <button
                onClick={() => setView("contact")}
                className="border border-[#C9A24D] text-[#6D1D3A] hover:bg-[#FDF2F4] font-bold text-xs uppercase tracking-wider px-6 py-3.5 rounded-full"
              >
                Book Styling Consultation
              </button>
            </div>
          </div>
          <div className="lg:col-span-6 h-80 lg:h-full bg-[#FDF2F4]">
            <img src="/images/cat-kurtis.jpg" alt="Uma's Fashion & Boutique Craftsmanship" className="w-full h-full object-cover object-top" />
          </div>
        </div>

        <div className="grid sm:grid-cols-3 gap-6">
          {[
            {
              icon: Sparkles,
              title: "Pure Women's Couture",
              desc: "100% focused on women's ethnic, festive, bridal, and contemporary wardrobe essentials.",
            },
            {
              icon: ShieldCheck,
              title: "Artisan Quality Checked",
              desc: "Every weave, embroidery stitch, and seam undergoes multi-point boutique inspection.",
            },
            {
              icon: Heart,
              title: "Personalized Styling",
              desc: "Need measurement advice or custom saree matching? Our stylists assist you on WhatsApp.",
            },
          ].map((item) => {
            const Icon = item.icon;
            return (
              <div key={item.title} className="bg-white border border-[#EAD7DD] rounded-3xl p-7 shadow-xs space-y-3">
                <div className="w-12 h-12 rounded-2xl bg-[#FDF2F4] text-[#6D1D3A] flex items-center justify-center border border-[#E8CAD4]">
                  <Icon size={22} />
                </div>
                <h2 className="font-serif text-xl text-[#4F1229] font-bold">{item.title}</h2>
                <p className="text-xs sm:text-sm text-[#5C4B51] leading-relaxed">{item.desc}</p>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/* --------------------------------- Contact Page --------------------------------- */

export function ContactView({ showToast }) {
  const [form, setForm] = useState({ name: "", email: "", phone: "", subject: "", message: "" });
  const [submitting, setSubmitting] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const res = await fetch(`${API_BASE}/inquiries/contact`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form),
      });
      const data = await res.json();
      if (res.ok) {
        setSubmitted(true);
        setForm({ name: "", email: "", phone: "", subject: "", message: "" });
        showToast?.(data.message || "Message sent successfully!");
      } else {
        alert(data.error || "Failed to send message.");
      }
    } catch {
      alert("Network error while sending message.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="boutique-floral-bg min-h-[75vh] py-12 px-4 sm:px-6 lg:px-8">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-5 space-y-6 bg-[#4F1229] text-[#FFFBF7] rounded-3xl p-8 border border-[#C9A24D]/40 shadow-xl">
          <div>
            <span className="text-[10px] uppercase tracking-[0.25em] text-[#E7CF93] font-bold">Get In Touch</span>
            <h1 className="font-serif text-3xl sm:text-4xl font-bold mt-1">Contact Uma's Boutique</h1>
            <p className="text-xs sm:text-sm text-[#E4CFD7] mt-2 leading-relaxed">
              Have a question about sizing, custom tailoring, bridal Kanjivaram drapes, or an order? Reach out to our boutique team.
            </p>
          </div>

          <div className="space-y-4 pt-2 text-sm">
            <div className="flex items-start gap-3">
              <MapPin size={18} className="text-[#E7CF93] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#E7CF93] text-xs uppercase tracking-wider">Boutique Studio</div>
                <div className="text-xs text-[#F3E6EB]">Theni, Tamil Nadu, India</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Phone size={18} className="text-[#E7CF93] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#E7CF93] text-xs uppercase tracking-wider">Phone &amp; WhatsApp</div>
                <div className="text-xs text-[#F3E6EB]">+91 {WHATSAPP_NUMBER}</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Mail size={18} className="text-[#E7CF93] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#E7CF93] text-xs uppercase tracking-wider">Email Support</div>
                <div className="text-xs text-[#F3E6EB]">umasfashion@gmail.com</div>
              </div>
            </div>
            <div className="flex items-start gap-3">
              <Clock size={18} className="text-[#E7CF93] shrink-0 mt-0.5" />
              <div>
                <div className="font-bold text-[#E7CF93] text-xs uppercase tracking-wider">Boutique Hours</div>
                <div className="text-xs text-[#F3E6EB]">Mon – Sun: 9:30 AM – 8:30 PM IST</div>
              </div>
            </div>
          </div>

          <a
            href={`https://wa.me/91${WHATSAPP_NUMBER}?text=${encodeURIComponent("Hello Uma's Fashion & Boutique! I have a styling/order inquiry.")}`}
            target="_blank"
            rel="noreferrer"
            className="w-full bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs uppercase tracking-wider py-3.5 rounded-full flex items-center justify-center gap-2 shadow-lg transition-colors"
          >
            Chat Directly on WhatsApp
          </a>
        </div>

        <div className="lg:col-span-7 bg-white border border-[#EAD7DD] rounded-3xl p-6 sm:p-8 shadow-sm">
          <h2 className="font-serif text-2xl text-[#4F1229] font-bold mb-1">Send Us a Message</h2>
          <p className="text-xs text-[#6B5860] mb-6">Our fashion consultants typically reply within a few hours.</p>

          {submitted && (
            <div className="mb-5 bg-emerald-50 border border-emerald-200 text-emerald-900 rounded-2xl p-4 text-xs font-semibold flex items-center gap-2">
              <Check size={16} className="text-emerald-600" />
              Thank you! Your inquiry has been received by our boutique team.
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-bold text-[#6B5860] mb-1.5">Your Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="Priya Sharma"
                  className="w-full border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-bold text-[#6B5860] mb-1.5">Email Address *</label>
                <input
                  type="email"
                  required
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="you@example.com"
                  className="w-full border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                />
              </div>
            </div>
            <div className="grid sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-bold text-[#6B5860] mb-1.5">Phone / WhatsApp</label>
                <input
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+91 98765 43210"
                  className="w-full border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                />
              </div>
              <div>
                <label className="block text-[11px] uppercase tracking-wider font-bold text-[#6B5860] mb-1.5">Subject</label>
                <input
                  value={form.subject}
                  onChange={(e) => setForm({ ...form, subject: e.target.value })}
                  placeholder="Custom Sizing / Saree Inquiry / Order Help"
                  className="w-full border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
                />
              </div>
            </div>
            <div>
              <label className="block text-[11px] uppercase tracking-wider font-bold text-[#6B5860] mb-1.5">Message *</label>
              <textarea
                required
                rows={4}
                value={form.message}
                onChange={(e) => setForm({ ...form, message: e.target.value })}
                placeholder="Tell us how we can help style you..."
                className="w-full border border-[#E5D5DA] rounded-xl px-4 py-2.5 text-sm focus:outline-none focus:border-[#6D1D3A]"
              />
            </div>
            <button
              type="submit"
              disabled={submitting}
              className="bg-[#6D1D3A] hover:bg-[#55142C] text-white font-bold text-xs uppercase tracking-wider px-8 py-3.5 rounded-full shadow-md flex items-center gap-2 transition-colors"
            >
              <Send size={14} /> {submitting ? "Sending..." : "Send Message"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
