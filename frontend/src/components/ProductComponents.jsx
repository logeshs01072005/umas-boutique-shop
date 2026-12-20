import React, { useState } from "react";
import { Heart, ShoppingBag, Eye, Star, X, Plus, Minus, ArrowRight, Check, Sparkles, ShieldCheck, Truck, Share2 } from "lucide-react";
import { discountPct, getCategoryFallbackImage, getImageUrl, inr, shareProduct } from "../utils/boutique";

export function ProductArt({ category, tag, status, imageUrl, size = "h-64", showStatusTag = true, discountPercent = 0 }) {
  const [imgFailed, setImgFailed] = useState(false);
  const displayTag = showStatusTag ? (tag || (status && status !== "Available" ? status : null)) : null;
  const resolvedUrl = !imgFailed && imageUrl ? getImageUrl(imageUrl) : getCategoryFallbackImage(category);

  return (
    <div className={`relative ${size} w-full rounded-xl overflow-hidden bg-[#FDF2F4] flex items-center justify-center border border-[#EAD7DD]`}>
      <img
        src={resolvedUrl}
        alt={category || "Uma's Boutique Apparel"}
        loading="lazy"
        decoding="async"
        onError={() => {
          if (!imgFailed) setImgFailed(true);
        }}
        className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-105"
      />
      <div className="absolute inset-0 bg-gradient-to-t from-[#23181C]/20 via-transparent to-transparent pointer-events-none" />

      <div className="absolute top-2.5 left-2.5 flex flex-col gap-1.5 z-10">
        {displayTag && (
          <span
            className={`text-[10px] tracking-widest uppercase px-2.5 py-1 rounded-full font-bold shadow-sm ${
              displayTag === "Out of Stock" || displayTag === "Unavailable"
                ? "bg-rose-900 text-rose-50"
                : displayTag === "Coming Soon"
                  ? "bg-slate-800 text-sky-100"
                  : displayTag === "Sale"
                    ? "bg-[#6D1D3A] text-[#FFFBF7]"
                    : "bg-[#23181C]/90 text-[#E7CF93] border border-[#C9A24D]/40"
            }`}
          >
            {displayTag}
          </span>
        )}
        {discountPercent > 0 && (
          <span className="text-[10px] tracking-wider uppercase px-2 py-0.5 rounded-full font-extrabold bg-[#FFFBF7]/95 text-[#6D1D3A] border border-[#C9A24D]/50 shadow-xs w-fit">
            {discountPercent}% OFF
          </span>
        )}
      </div>
    </div>
  );
}

export function RatingStars({ rating = 4.5, numReviews = 12, size = 14 }) {
  const displayRating = Number(rating) > 0 ? Number(rating) : 4.5;
  const count = Number(numReviews) >= 0 ? Number(numReviews) : 12;
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5 text-[#C9A24D]">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            size={size}
            className={star <= Math.round(displayRating) ? "fill-[#C9A24D] text-[#C9A24D]" : "text-[#E5D5DA]"}
          />
        ))}
      </div>
      <span className="text-[11px] text-[#6B5860] font-medium ml-1">
        {displayRating.toFixed(1)} {count > 0 ? `(${count})` : ""}
      </span>
    </div>
  );
}

export function ProductCard({
  product,
  onOpen,
  onQuickView,
  onAddToCart,
  isWishlisted = false,
  onToggleWishlist,
}) {
  const [sharedOk, setSharedOk] = useState(false);
  const pct = discountPct(product.price, product.mrp);
  const isOutOfStock = product.status === "Out of Stock" || product.status === "Unavailable" || Number(product.stock) <= 0;
  const defaultSize = product.sizes && product.sizes.length > 0 ? product.sizes[0] : "Free Size";
  const displayRating = Number(product.avgRating) > 0 ? Number(product.avgRating) : 4.8;

  const handleShare = async (e) => {
    e.stopPropagation();
    const ok = await shareProduct(product);
    if (ok) {
      setSharedOk(true);
      setTimeout(() => setSharedOk(false), 1800);
    }
  };

  return (
    <div
      onClick={() => onOpen(product)}
      style={{ borderColor: "var(--theme-border, #EFE2E6)" }}
      className="group relative flex flex-col h-full rounded-2xl bg-white hover:border-[var(--theme-accent)] p-2 sm:p-3 shadow-xs hover:shadow-xl transition-all duration-300 cursor-pointer hover:-translate-y-1"
    >
      {/* Image Container + Floating Heart, Share & Quick View */}
      <div className="relative">
        <ProductArt
          category={product.category}
          tag={product.tag}
          status={product.status}
          imageUrl={product.imageUrl}
          size="h-44 sm:h-64 lg:h-72"
          showStatusTag={false}
          discountPercent={pct}
        />

        {/* Top-Right Floating Action Stack: Wishlist Heart + Share */}
        <div className="absolute top-2.5 right-2.5 z-20 flex flex-col gap-1.5">
          {onToggleWishlist && (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onToggleWishlist(product);
              }}
              aria-label={isWishlisted ? "Remove from Wishlist" : "Add to Wishlist"}
              title={isWishlisted ? "Remove from Wishlist" : "Save to Wishlist"}
              style={
                isWishlisted
                  ? { backgroundColor: "var(--theme-primary, #6D1D3A)", color: "#fff" }
                  : { color: "var(--theme-primary, #6D1D3A)" }
              }
              className={`w-8 h-8 rounded-full flex items-center justify-center shadow-sm transition-all duration-200 ${
                isWishlisted ? "scale-105" : "bg-white/95 hover:scale-105"
              }`}
            >
              <Heart size={15} className={isWishlisted ? "fill-white" : ""} />
            </button>
          )}
          <button
            type="button"
            onClick={handleShare}
            aria-label="Share Product"
            title="Share Product"
            style={
              sharedOk
                ? { backgroundColor: "#059669", color: "#fff" }
                : { color: "var(--theme-primary, #6D1D3A)" }
            }
            className="w-8 h-8 rounded-full bg-white/95 hover:scale-105 flex items-center justify-center shadow-sm transition-all duration-200"
          >
            {sharedOk ? <Check size={14} /> : <Share2 size={14} />}
          </button>
        </div>

        {/* Subtle Quick View Trigger on Hover */}
        {onQuickView && (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onQuickView(product);
            }}
            style={{ color: "var(--theme-primary, #6D1D3A)", borderColor: "var(--theme-border, #EAD7DD)" }}
            className="absolute bottom-2.5 left-1/2 -translate-x-1/2 z-20 opacity-100 md:opacity-0 md:group-hover:opacity-100 transition-all duration-200 bg-white/95 border text-[10px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-md flex items-center gap-1 whitespace-nowrap"
          >
            <Eye size={12} /> Quick View
          </button>
        )}
      </div>

      {/* Centered Product Metadata matching Luxury Mockup */}
      <div className="pt-2.5 sm:pt-3.5 pb-1 flex-1 flex flex-col justify-between items-center text-center gap-1.5 sm:gap-2">
        <div className="w-full space-y-0.5 sm:space-y-1">
          <h3 className="font-serif text-xs sm:text-base text-[#23181C] group-hover:text-[var(--theme-primary)] transition-colors leading-snug font-semibold line-clamp-1">
            {product.name}
          </h3>
          <div className="flex items-baseline justify-center gap-1.5 sm:gap-2">
            <span style={{ color: "var(--theme-primary-dark, #4F1229)" }} className="font-extrabold text-sm sm:text-[17px]">
              {inr(product.price)}
            </span>
            {pct > 0 && (
              <span className="text-[#9E8B92] text-[10px] sm:text-xs line-through">
                {inr(product.mrp)}
              </span>
            )}
          </div>
          <div className="flex items-center justify-center gap-0.5 sm:gap-1 pt-0.5">
            {[1, 2, 3, 4, 5].map((star) => (
              <Star
                key={star}
                size={11}
                className={star <= Math.round(displayRating) ? "fill-[#C9A24D] text-[#C9A24D]" : "text-[#E5D5DA]"}
              />
            ))}
            <span className="text-[10px] sm:text-[11px] font-semibold text-[#5C4B51] ml-1">{displayRating.toFixed(1)}</span>
          </div>
        </div>

        {/* Pill Add to Cart Button */}
        {onAddToCart && (
          <button
            type="button"
            disabled={isOutOfStock}
            onClick={(e) => {
              e.stopPropagation();
              onAddToCart(product, defaultSize, 1);
            }}
            style={
              isOutOfStock
                ? undefined
                : { backgroundColor: "var(--theme-primary, #6D1D3A)" }
            }
            className={`mt-1 w-full max-w-[175px] py-1.5 sm:py-2 px-2.5 sm:px-4 rounded-full text-[11px] sm:text-xs font-bold flex items-center justify-center gap-1 sm:gap-1.5 transition-all ${
              isOutOfStock
                ? "bg-stone-100 text-stone-400 border border-stone-200 cursor-not-allowed"
                : "text-white hover:opacity-90 shadow-sm"
            }`}
          >
            <ShoppingBag size={12} />
            {isOutOfStock ? "Out of Stock" : "Add to Cart"}
          </button>
        )}
      </div>
    </div>
  );
}

export function QuickViewModal({
  product,
  onClose,
  onAddToCart,
  onOpenFullDetails,
  isWishlisted = false,
  onToggleWishlist,
}) {
  const availableSizes = product?.sizes && product.sizes.length > 0 ? product.sizes : ["Free Size"];
  const [selectedSize, setSelectedSize] = useState(availableSizes[0]);
  const [qty, setQty] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) return null;

  const pct = discountPct(product.price, product.mrp);
  const isOutOfStock = product.status === "Out of Stock" || product.status === "Unavailable" || Number(product.stock) <= 0;
  const sizePrice = product.sizePrices && product.sizePrices[selectedSize] ? Number(product.sizePrices[selectedSize]) : Number(product.price);

  const handleAdd = () => {
    onAddToCart(product, selectedSize, qty);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#23181C]/70 backdrop-blur-xs flex items-center justify-center p-3 sm:p-5 overflow-y-auto"
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        className="bg-[#FFFBF7] border border-[#E7CF93]/60 rounded-3xl max-w-3xl w-full overflow-hidden shadow-2xl relative my-auto animate-in fade-in zoom-in-95 duration-200"
      >
        <button
          onClick={onClose}
          className="absolute top-4 right-4 z-20 w-9 h-9 rounded-full bg-white/90 hover:bg-[#6D1D3A] text-[#23181C] hover:text-white flex items-center justify-center shadow-md border border-[#EAD7DD] transition-colors"
          aria-label="Close quick view"
        >
          <X size={18} />
        </button>

        <div className="grid md:grid-cols-2">
          {/* Left Image */}
          <div className="bg-[#FDF2F4] p-4 sm:p-6 flex items-center justify-center">
            <ProductArt
              category={product.category}
              tag={product.tag}
              status={product.status}
              imageUrl={product.imageUrl}
              size="h-72 sm:h-96"
              discountPercent={pct}
            />
          </div>

          {/* Right Info */}
          <div className="p-6 sm:p-7 flex flex-col justify-between gap-4">
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-[10px] tracking-[0.2em] uppercase font-bold text-[#6D1D3A] bg-[#FDF2F4] border border-[#F1D5DF] px-2.5 py-1 rounded-full">
                  {product.category}
                </span>
                {product.occasion && (
                  <span className="text-[10px] text-[#6B5860] truncate">{product.occasion}</span>
                )}
              </div>

              <h2 className="font-serif text-2xl sm:text-3xl text-[#23181C] font-bold leading-tight">
                {product.name}
              </h2>

              <RatingStars rating={product.avgRating || 4.5} numReviews={product.numReviews || 12} size={15} />

              <div className="flex items-baseline gap-3 pt-1">
                <span className="text-2xl font-bold text-[#6D1D3A]">{inr(sizePrice)}</span>
                {pct > 0 && <span className="text-sm text-[#9E8B92] line-through">{inr(product.mrp)}</span>}
                {pct > 0 && (
                  <span className="text-xs font-bold bg-[#FDF2F4] text-[#6D1D3A] border border-[#E7CF93] px-2.5 py-0.5 rounded-full">
                    Save {pct}%
                  </span>
                )}
              </div>

              <p className="text-xs sm:text-sm text-[#5C4B51] leading-relaxed line-clamp-3">
                {product.description || "Handpicked pure women's boutique attire crafted with exquisite drape, breathable fabric, and refined artisan finishing."}
              </p>

              {/* Size Picker */}
              <div className="pt-2">
                <div className="text-[11px] uppercase tracking-wider font-bold text-[#6B5860] mb-2">
                  Select Size: <span className="text-[#6D1D3A]">{selectedSize}</span>
                </div>
                <div className="flex flex-wrap gap-2">
                  {availableSizes.map((sz) => (
                    <button
                      key={sz}
                      type="button"
                      onClick={() => setSelectedSize(sz)}
                      className={`px-3.5 py-1.5 rounded-xl text-xs font-bold border transition-all ${
                        selectedSize === sz
                          ? "bg-[#6D1D3A] text-white border-[#6D1D3A] shadow-sm"
                          : "bg-white text-[#23181C] border-[#E5D5DA] hover:border-[#6D1D3A]"
                      }`}
                    >
                      {sz}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity */}
              <div className="flex items-center gap-4 pt-1">
                <span className="text-[11px] uppercase tracking-wider font-bold text-[#6B5860]">Qty:</span>
                <div className="inline-flex items-center border border-[#E5D5DA] bg-white rounded-xl overflow-hidden">
                  <button
                    type="button"
                    onClick={() => setQty((q) => Math.max(1, q - 1))}
                    className="px-3 py-1.5 text-[#6D1D3A] hover:bg-[#FDF2F4]"
                  >
                    <Minus size={13} />
                  </button>
                  <span className="w-8 text-center text-xs font-bold text-[#23181C]">{qty}</span>
                  <button
                    type="button"
                    onClick={() => setQty((q) => q + 1)}
                    className="px-3 py-1.5 text-[#6D1D3A] hover:bg-[#FDF2F4]"
                  >
                    <Plus size={13} />
                  </button>
                </div>
              </div>
            </div>

            <div className="space-y-2.5 pt-3 border-t border-[#F0E3E7]">
              <div className="flex gap-2.5">
                <button
                  type="button"
                  disabled={isOutOfStock}
                  onClick={handleAdd}
                  className="flex-1 bg-[#6D1D3A] hover:bg-[#55142C] disabled:opacity-40 text-white font-bold text-xs uppercase tracking-wider py-3.5 px-5 rounded-full shadow-lg shadow-[#6D1D3A]/20 flex items-center justify-center gap-2 transition-all"
                >
                  {addedFeedback ? <Check size={16} /> : <ShoppingBag size={16} />}
                  {isOutOfStock ? "Out of Stock" : addedFeedback ? "Added to Bag!" : "Add to Cart"}
                </button>
                {onToggleWishlist && (
                  <button
                    type="button"
                    onClick={() => onToggleWishlist(product)}
                    className={`px-4 rounded-full border flex items-center justify-center transition-all ${
                      isWishlisted
                        ? "bg-[#FDF2F4] border-[#6D1D3A] text-[#6D1D3A]"
                        : "bg-white border-[#E5D5DA] text-[#6D1D3A] hover:bg-[#FDF2F4]"
                    }`}
                    title={isWishlisted ? "Wishlisted" : "Add to Wishlist"}
                  >
                    <Heart size={18} className={isWishlisted ? "fill-[#6D1D3A]" : ""} />
                  </button>
                )}
              </div>

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onOpenFullDetails(product);
                }}
                className="w-full py-2.5 rounded-full border border-[#C9A24D]/60 text-[#6D1D3A] hover:bg-[#FDF2F4] text-xs font-bold uppercase tracking-wider flex items-center justify-center gap-1.5 transition-colors"
              >
                View Full Product Details <ArrowRight size={14} />
              </button>

              <div className="flex items-center justify-between text-[10px] text-[#6B5860] pt-1">
                <span className="flex items-center gap-1"><Truck size={12} className="text-[#6D1D3A]" /> Free Delivery</span>
                <span className="flex items-center gap-1"><ShieldCheck size={12} className="text-[#6D1D3A]" /> Authentic Craft</span>
                <span className="flex items-center gap-1"><Sparkles size={12} className="text-[#C9A24D]" /> 7-Day Returns</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
